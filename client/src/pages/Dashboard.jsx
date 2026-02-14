import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import CalendarView from '../components/CalendarView';
import TimeEntryPanel from '../components/TimeEntryPanel';
import Navbar from '../components/Navbar';
import ExportButton from '../components/ExportButton';
import { motion } from 'framer-motion';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

const Dashboard = () => {
    const { user } = useAuth();
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [currentMonth, setCurrentMonth] = useState(new Date()); // Lifted from CalendarView
    const [entries, setEntries] = useState([]); // Lifted from CalendarView
    const [stats, setStats] = useState({ full: 0, half: 0, absent: 0 });

    // Fetch entries when month changes
    useEffect(() => {
        const fetchEntries = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                const config = {
                    headers: { Authorization: `Bearer ${userInfo.token}` }
                };
                // In a real app, query by month range: ?month=...&year=...
                const { data } = await axios.get('/api/entries/my-entries', config);
                setEntries(data);
            } catch (error) {
                console.error("Failed to fetch entries", error);
            }
        };
        fetchEntries();
    }, [currentMonth]);

    // Calculate Stats for Current Month
    useEffect(() => {
        const currentMonthEntries = entries.filter(e => {
            const d = new Date(e.date);
            return d.getMonth() === currentMonth.getMonth() &&
                d.getFullYear() === currentMonth.getFullYear();
        });

        const newStats = currentMonthEntries.reduce((acc, curr) => {
            if (curr.status === 'Full Day') acc.full++;
            else if (curr.status === 'Half Day') acc.half++;
            else if (curr.status === 'Absent') acc.absent++;
            return acc;
        }, { full: 0, half: 0, absent: 0 });

        setStats(newStats);
    }, [entries, currentMonth]);

    const nextMonth = () => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    const prevMonth = () => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />

            <motion.main
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8"
            >
                <div className="px-4 py-6 sm:px-0">
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Calendar Section */}
                        <motion.div variants={itemVariants} className="lg:w-2/3 bg-white p-6 rounded-xl shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold text-gray-800">Attendance Calendar</h2>
                                <ExportButton currentDate={selectedDate} />
                            </div>
                            <CalendarView
                                selectedDate={selectedDate}
                                onDateSelect={setSelectedDate}
                                currentMonth={currentMonth}
                                onNextMonth={nextMonth}
                                onPrevMonth={prevMonth}
                                entries={entries}
                            />
                        </motion.div>

                        {/* Time Entry & Daily Summary Section */}
                        <div className="lg:w-1/3 space-y-6">
                            <motion.div variants={itemVariants} className="bg-white p-6 rounded-xl shadow-sm">
                                <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                    {selectedDate.toLocaleDateString()}
                                </h2>
                                <TimeEntryPanel selectedDate={selectedDate} />
                            </motion.div>

                            {/* Monthly Stats Summary Card */}
                            <motion.div variants={itemVariants} className="bg-white p-6 rounded-xl shadow-sm">
                                <h2 className="text-xl font-semibold mb-4 text-gray-800">Monthly Summary</h2>
                                <div className="space-y-2 text-sm text-gray-600">
                                    <div className="flex justify-between">
                                        <span>Full Days</span>
                                        <span className="font-bold text-green-600">{stats.full}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Half Days</span>
                                        <span className="font-bold text-yellow-600">{stats.half}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Absent</span>
                                        <span className="font-bold text-red-600">{stats.absent}</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </motion.main>
        </div>
    );
};

export default Dashboard;
