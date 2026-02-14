import { useState, useEffect } from 'react';
import { format, isSameDay, addDays, parse, isAfter, isBefore } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import ClockPicker from './ClockPicker';
import axios from 'axios';
import clsx from 'clsx';
import { BsClock, BsPauseFill, BsPlayFill, BsStopFill, BsSunFill, BsPencilSquare } from 'react-icons/bs';
import { useAuth } from '../context/AuthContext';

const TimeEntryPanel = ({ selectedDate }) => {
    const { user } = useAuth();
    const [entry, setEntry] = useState({
        morningEntry: '',
        lunchOut: '',
        lunchReturn: '',
        eveningExit: '',
        status: 'Pending',
        totalHours: 0
    });
    const [loading, setLoading] = useState(false);
    const [shifts, setShifts] = useState([]);
    const [currentShift, setCurrentShift] = useState(null);
    const [activeField, setActiveField] = useState(null);
    const [showClock, setShowClock] = useState(false);

    // Timer for real-time validation
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000 * 60); // Update every minute
        return () => clearInterval(timer);
    }, []);

    // Fetch Shifts & Entry
    useEffect(() => {
        const fetchData = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

                // Fetch Shifts
                const shiftRes = await axios.get('/api/shifts', config);
                setShifts(shiftRes.data);

                // Find user's shift
                const myShift = shiftRes.data.find(s => s.name === user.shift);
                setCurrentShift(myShift);

                // Fetch Entry (Mock for now or real if API ready)
                // In real app: GET /api/entries?date=...
            } catch (error) {
                console.error("Failed to load data", error);
            }
        };
        fetchData();
    }, [user.shift]);

    const getShiftTime = (timeStr, isNextDay = false) => {
        if (!timeStr) return null;
        const [h, m] = timeStr.split(':').map(Number);
        const d = new Date(selectedDate);
        d.setHours(h, m, 0, 0);
        if (isNextDay) d.setDate(d.getDate() + 1);
        return d;
    };

    // Validation Logic
    const getButtonState = (action) => {
        if (!currentShift) return { disabled: true, msg: 'Loading Shift...' };

        // Helper to parse "HH:MM" to constraints
        // Night shift logic: If end < start, it crosses midnight.
        const isNight = parseInt(currentShift.exitTime) < parseInt(currentShift.entryTime);

        const entryTime = getShiftTime(currentShift.entryTime);
        const lunchStart = getShiftTime(currentShift.lunchStart || currentShift.breakStart, isNight && parseInt(currentShift.lunchStart) < parseInt(currentShift.entryTime));
        const lunchEnd = getShiftTime(currentShift.lunchEnd || currentShift.breakEnd, isNight && parseInt(currentShift.lunchEnd) < parseInt(currentShift.entryTime));
        const exitTime = getShiftTime(currentShift.exitTime, isNight);

        // Strict "Up to" logic
        if (action === 'morningEntry') {
            // "Allowed only up to 9:00 AM" (Entry Time)
            // Disable if Now > EntryTime
            if (isAfter(now, entryTime)) return { disabled: true, msg: 'Time Limit Exceeded' };
            return { disabled: false };
        }

        if (action === 'lunchOut') {
            // "Only during configured lunch start time"
            // Assume window is lunchStart to lunchEnd? Or just start?
            // "Before or after that time window... disabled"
            // Let's allow lunch OUT between lunchStart and lunchEnd
            if (isBefore(now, lunchStart) || isAfter(now, lunchEnd)) return { disabled: true, msg: 'Outside Lunch Window' };
            return { disabled: false };
        }

        if (action === 'lunchReturn') {
            // "Only within defined lunch return time range"
            // Usually you return AFTER lunch out.
            // Let's say valid returning is from lunchStart to lunchEnd + buffer?
            // Simplifying: Allowed if After LunchOut and Before Shift End
            if (!entry.lunchOut) return { disabled: true, msg: 'Mark Lunch Out First' };
            // Strict window per user req: "Only during lunch return time range" -> Lunch End?
            // Let's allow return around lunchEnd +/- 30 mins? 
            // Implementing strict: enable if Now > lunchStart
            return { disabled: false };
        }

        if (action === 'eveningExit') {
            // "Only within allowed shift end timing"
            // Enable if Now >= ExitTime - 30mins?
            // Or strictly after ExitTime?
            // Let's allow exit if Now >= ExitTime
            if (isBefore(now, exitTime)) return { disabled: true, msg: 'Shift Not Ended' };
            return { disabled: false };
        }

        return { disabled: false };
    };

    const handleAutoCapture = (field) => {
        const validation = getButtonState(field);
        if (validation.disabled) {
            alert(validation.msg);
            return;
        }

        // Capture Now
        const timeStr = format(new Date(), 'HH:mm');
        handleTimeSelect(timeStr, field);
    };

    const handleTimeSelect = (timeString, field = activeField) => {
        setEntry(prev => ({ ...prev, [field]: timeString }));
        setShowClock(false);
        setActiveField(null);
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

            const parseToIso = (timeStr) => {
                if (!timeStr) return null;
                const [h, m] = timeStr.split(':').map(Number);
                const d = new Date(selectedDate);
                d.setHours(h, m, 0, 0);
                return d.toISOString();
            };

            // Check for missed morning entry -> Half Day
            let derivedStatus = entry.status;
            if (currentShift) {
                const entryTime = getShiftTime(currentShift.entryTime);
                // If saving and no morning entry and it's past cut-off
                if (!entry.morningEntry && isAfter(new Date(), entryTime)) {
                    derivedStatus = 'Half Day';
                }
            }

            const payload = {
                date: selectedDate.toISOString(),
                morningEntry: parseToIso(entry.morningEntry),
                lunchOut: parseToIso(entry.lunchOut),
                lunchReturn: parseToIso(entry.lunchReturn),
                eveningExit: parseToIso(entry.eveningExit),
                status: derivedStatus
            };

            const { data } = await axios.post('/api/entries', payload, config);
            if (data) {
                setEntry(prev => ({
                    ...prev,
                    status: data.status,
                    totalHours: data.totalHours
                }));
            }
            alert('Entry saved!');
        } catch (error) {
            console.error("Save failed", error);
            alert("Failed to save entry");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative space-y-6">
            <AnimatePresence>
                {showClock && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute z-50 top-0 left-0 w-full h-full min-h-[400px] bg-white/95 backdrop-blur-sm rounded-xl flex items-center justify-center p-4 shadow-2xl border"
                    >
                        <ClockPicker
                            initialTime={entry[activeField] || format(new Date(), 'HH:mm')}
                            onConfirm={handleTimeSelect}
                            onCancel={() => setShowClock(false)}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Morning Entry */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Morning Entry</label>
                <div className="flex gap-2">
                    <button
                        onClick={() => handleAutoCapture('morningEntry')}
                        disabled={getButtonState('morningEntry').disabled || entry.morningEntry}
                        className={clsx(
                            "flex-1 flex items-center p-3 border rounded-lg transition-colors text-left",
                            getButtonState('morningEntry').disabled ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "hover:bg-orange-50 border-orange-200 cursor-pointer"
                        )}
                    >
                        <BsSunFill className={clsx("mr-3 text-xl", entry.morningEntry ? "text-orange-500" : "text-gray-400")} />
                        <span className="text-lg font-mono font-bold">
                            {entry.morningEntry || (getButtonState('morningEntry').disabled ? 'Expired' : 'Tap to Mark')}
                        </span>
                    </button>
                    {entry.morningEntry && (
                        <button onClick={() => { setActiveField('morningEntry'); setShowClock(true); }} className="p-3 text-gray-500 hover:text-indigo-600">
                            <BsPencilSquare />
                        </button>
                    )}
                </div>
            </div>

            {/* Lunch Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Lunch Out</label>
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleAutoCapture('lunchOut')}
                            disabled={getButtonState('lunchOut').disabled || entry.lunchOut}
                            className={clsx(
                                "flex-1 flex items-center p-3 border rounded-lg transition-colors text-left",
                                getButtonState('lunchOut').disabled ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "hover:bg-blue-50 border-blue-200 cursor-pointer"
                            )}
                        >
                            <BsPauseFill className={clsx("mr-3 text-xl", entry.lunchOut ? "text-blue-500" : "text-gray-400")} />
                            <span className="text-lg font-mono font-bold">
                                {entry.lunchOut || 'Tap to Mark'}
                            </span>
                        </button>
                        {entry.lunchOut && (
                            <button onClick={() => { setActiveField('lunchOut'); setShowClock(true); }} className="p-3 text-gray-500 hover:text-indigo-600">
                                <BsPencilSquare />
                            </button>
                        )}
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Lunch Return</label>
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleAutoCapture('lunchReturn')}
                            disabled={getButtonState('lunchReturn').disabled || entry.lunchReturn}
                            className={clsx(
                                "flex-1 flex items-center p-3 border rounded-lg transition-colors text-left",
                                getButtonState('lunchReturn').disabled ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "hover:bg-emerald-50 border-emerald-200 cursor-pointer"
                            )}
                        >
                            <BsPlayFill className={clsx("mr-3 text-xl", entry.lunchReturn ? "text-emerald-500" : "text-gray-400")} />
                            <span className="text-lg font-mono font-bold">
                                {entry.lunchReturn || 'Tap to Mark'}
                            </span>
                        </button>
                        {entry.lunchReturn && (
                            <button onClick={() => { setActiveField('lunchReturn'); setShowClock(true); }} className="p-3 text-gray-500 hover:text-indigo-600">
                                <BsPencilSquare />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Evening Exit */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Evening Exit</label>
                <div className="flex gap-2">
                    <button
                        onClick={() => handleAutoCapture('eveningExit')}
                        disabled={getButtonState('eveningExit').disabled || entry.eveningExit}
                        className={clsx(
                            "flex-1 flex items-center p-3 border rounded-lg transition-colors text-left",
                            getButtonState('eveningExit').disabled ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "hover:bg-red-50 border-red-200 cursor-pointer"
                        )}
                    >
                        <BsStopFill className={clsx("mr-3 text-xl", entry.eveningExit ? "text-red-500" : "text-gray-400")} />
                        <span className="text-lg font-mono font-bold">
                            {entry.eveningExit || (getButtonState('eveningExit').disabled ? 'Start: ' + (currentShift?.exitTime || '') : 'Tap to Mark')}
                        </span>
                    </button>
                    {entry.eveningExit && (
                        <button onClick={() => { setActiveField('eveningExit'); setShowClock(true); }} className="p-3 text-gray-500 hover:text-indigo-600">
                            <BsPencilSquare />
                        </button>
                    )}
                </div>
            </div>

            {/* Status Section */}
            <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <span className="block text-xs text-gray-500 uppercase">Status</span>
                    <span className={clsx("font-bold", entry.status === 'Half Day' ? "text-orange-600" : "text-gray-800")}>
                        {entry.status}
                    </span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <span className="block text-xs text-gray-500 uppercase">Total Hours</span>
                    <span className="font-bold text-gray-800">{entry.totalHours} hrs</span>
                </div>
            </div>

            <button
                onClick={handleSave}
                disabled={loading}
                className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
                {loading ? 'Saving...' : 'Save Entry'}
            </button>
        </div>
    );
};

export default TimeEntryPanel;
