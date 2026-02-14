import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const ClockPicker = ({ initialTime, onConfirm, onCancel }) => {
    // initialTime is "HH:MM" (24h) or Date object?
    // Let's assume HH:MM string for simplicity or default to current time

    // Parse initial time
    const parseTime = (t) => {
        if (!t) {
            const now = new Date();
            return { h: now.getHours(), m: now.getMinutes() };
        }
        const [h, m] = t.split(':').map(Number);
        return { h, m };
    };

    const [time, setTime] = useState(parseTime(initialTime));
    const [mode, setMode] = useState('hours'); // 'hours' or 'minutes'
    const [isPM, setIsPM] = useState(time.h >= 12);

    const clockRadius = 120;
    const center = { x: clockRadius, y: clockRadius };

    const calculateAngle = (e, rect) => {
        const x = e.clientX - rect.left - center.x;
        const y = e.clientY - rect.top - center.y;
        let angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
        if (angle < 0) angle += 360;
        return angle;
    };

    const handleClockClick = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const angle = calculateAngle(e, rect);

        if (mode === 'hours') {
            // 12 hours = 360 degrees -> 1 hour = 30 degrees
            // Snap to nearest 30
            const value = Math.round(angle / 30) % 12;
            const hour = value === 0 ? 12 : value;

            // Adjust for PM
            let newHour = hour;
            if (isPM && hour !== 12) newHour += 12;
            if (!isPM && hour === 12) newHour = 0;

            setTime(prev => ({ ...prev, h: newHour }));
            // Auto switch to minutes
            setTimeout(() => setMode('minutes'), 300);
        } else {
            // Minutes: 60 minutes = 360 degrees -> 1 min = 6 degrees
            // Snap to nearest 5 mins (30 degrees) as per requirement
            const snappedAngle = Math.round(angle / 30) * 30;
            const minutes = (snappedAngle / 6) % 60;

            setTime(prev => ({ ...prev, m: minutes }));
        }
    };

    // Helper to format 24h to 12h for display
    const formatDisplay = (h, m) => {
        const ampm = h >= 12 ? 'PM' : 'AM';
        const displayH = h % 12 || 12;
        const displayM = m.toString().padStart(2, '0');
        return { h: displayH, m: displayM, ampm };
    };

    const display = formatDisplay(time.h, time.m);

    const handleConfirm = () => {
        // Return HH:MM formatted string
        const h = time.h.toString().padStart(2, '0');
        const m = time.m.toString().padStart(2, '0');
        onConfirm(`${h}:${m}`);
    };

    return (
        <div className="p-4 bg-white rounded-xl select-none w-full max-w-[320px] mx-auto">
            {/* Digital Display */}
            <div className="flex justify-center items-center mb-6 gap-2 text-4xl font-mono text-gray-700">
                <div
                    onClick={() => setMode('hours')}
                    className={clsx(
                        "p-2 rounded cursor-pointer transition-colors",
                        mode === 'hours' ? "bg-indigo-100 text-indigo-700" : "hover:bg-gray-100"
                    )}
                >
                    {display.h}
                </div>
                <span>:</span>
                <div
                    onClick={() => setMode('minutes')}
                    className={clsx(
                        "p-2 rounded cursor-pointer transition-colors",
                        mode === 'minutes' ? "bg-indigo-100 text-indigo-700" : "hover:bg-gray-100"
                    )}
                >
                    {display.m}
                </div>

                <div className="ml-2 flex flex-col text-xs font-sans gap-1">
                    <button
                        className={clsx("px-2 py-1 rounded font-bold border", !isPM ? "bg-indigo-600 text-white border-indigo-600" : "text-gray-500 border-gray-200")}
                        onClick={() => { setIsPM(false); if (time.h >= 12) setTime(t => ({ ...t, h: t.h - 12 })); }}
                    >AM</button>
                    <button
                        className={clsx("px-2 py-1 rounded font-bold border", isPM ? "bg-indigo-600 text-white border-indigo-600" : "text-gray-500 border-gray-200")}
                        onClick={() => { setIsPM(true); if (time.h < 12) setTime(t => ({ ...t, h: t.h + 12 })); }}
                    >PM</button>
                </div>
            </div>

            {/* Analog Clock Face */}
            <div className="relative w-[240px] h-[240px] mx-auto bg-gray-100 rounded-full shadow-inner cursor-pointer" onClick={handleClockClick}>
                {/* Center dot */}
                <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-indigo-500 rounded-full -translate-x-1/2 -translate-y-1/2 z-20"></div>

                {/* Clock Numbers */}
                {[...Array(12)].map((_, i) => {
                    const num = i + 1;
                    const angle = i * 30 + 30; // 1 is at 30 deg? No: 12 is at 0/360. 1 is at 30.
                    // Actually standard unit circle: 0 is right. 
                    // Clock: 12 is top (-90deg), 3 is right (0deg).
                    // Calculation: x = r * sin(angle), y = -r * cos(angle)

                    const rad = (num * 30) * (Math.PI / 180);
                    const x = Math.sin(rad) * (clockRadius - 30); // padding
                    const y = -Math.cos(rad) * (clockRadius - 30);

                    return (
                        <div
                            key={num}
                            className="absolute font-semibold text-gray-500"
                            style={{
                                left: `calc(50% + ${x}px)`,
                                top: `calc(50% + ${y}px)`,
                                transform: 'translate(-50%, -50%)'
                            }}
                        >
                            {num}
                        </div>
                    );
                })}

                {/* Hand */}
                <motion.div
                    className="absolute top-1/2 left-1/2 w-1 bg-indigo-500 origin-bottom z-10"
                    style={{
                        height: clockRadius - 40,
                        rotate: (mode === 'hours' ? (time.h % 12) * 30 : time.m * 6),
                        x: '-50%',
                        y: '-100%',
                    }}
                    layout
                >
                    <div className="absolute -top-2 left-1/2 w-8 h-8 bg-indigo-500/20 rounded-full -translate-x-1/2 border-2 border-indigo-500"></div>
                </motion.div>

            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-4">
                <button onClick={onCancel} className="flex-1 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">Cancel</button>
                <button onClick={handleConfirm} className="flex-1 py-2 text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">Confirm</button>
            </div>
        </div>
    );
};

export default ClockPicker;
