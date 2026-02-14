import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import clsx from 'clsx';
import { motion } from 'framer-motion';

const shifts = [
    {
        name: 'Day Shift',
        timings: '9:00 AM - 5:00 PM',
        entry: '9:00 AM',
        exit: '5:00 PM',
        lunch: '1:00 PM - 2:00 PM',
        total: '7 hours',
        color: 'bg-emerald-100 border-emerald-500 text-emerald-900',
        btnColor: 'bg-emerald-600 hover:bg-emerald-700'
    },
    {
        name: 'Evening Shift',
        timings: '2:00 PM - 10:00 PM',
        entry: '2:00 PM',
        exit: '10:00 PM',
        lunch: '6:00 PM - 6:30 PM (Break)',
        total: '7.5 hours',
        color: 'bg-orange-100 border-orange-500 text-orange-900',
        btnColor: 'bg-orange-600 hover:bg-orange-700'
    },
    {
        name: 'Night Shift',
        timings: '10:00 PM - 6:00 AM',
        entry: '10:00 PM',
        exit: '6:00 AM',
        lunch: '2:00 AM - 2:30 AM (Break)',
        total: '7.5 hours',
        color: 'bg-indigo-100 border-indigo-500 text-indigo-900',
        btnColor: 'bg-indigo-600 hover:bg-indigo-700'
    }
];

const ShiftSelection = () => {
    const { user, updateProfile } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState(user?.shift || '');

    const handleSelectShift = async (shiftName) => {
        setLoading(true);
        try {
            // Retrieve token from localStorage if user is logged in
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            await axios.post('/api/shifts/assign', { shiftName }, config);

            // Update local context
            updateProfile({ shift: shiftName });

            // Navigate to dashboard
            navigate('/');
        } catch (error) {
            console.error('Failed to assign shift', error);
            const resData = error.response?.data;
            const msg = resData ? (resData.error || resData.message) : 'Failed to assign shift (Network/Unknown)';
            alert(`Error Details: ${msg}\n\nFull: ${JSON.stringify(resData)}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                        Select Your Shift
                    </h1>
                    <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                        Choose your working hours. You can request a change later from your profile.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    {shifts.map((shift, index) => (
                        <motion.div
                            key={shift.name}
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.2 }}
                            className={clsx(
                                "relative rounded-2xl border-2 p-8 shadow-sm flex flex-col transition-transform hover:scale-105",
                                shift.color,
                                selected === shift.name ? "ring-4 ring-offset-2 ring-indigo-500 scale-105" : ""
                            )}
                        >
                            <h3 className="text-2xl font-bold">{shift.name}</h3>
                            <p className="mt-4 text-lg font-semibold">{shift.timings}</p>

                            <div className="mt-6 space-y-4 flex-1">
                                <div className="flex justify-between border-b border-black/10 pb-2">
                                    <span>Entry:</span>
                                    <span className="font-mono">{shift.entry}</span>
                                </div>
                                <div className="flex justify-between border-b border-black/10 pb-2">
                                    <span>Exit:</span>
                                    <span className="font-mono">{shift.exit}</span>
                                </div>
                                <div className="flex justify-between border-b border-black/10 pb-2">
                                    <span>Break:</span>
                                    <span className="font-mono text-sm">{shift.lunch}</span>
                                </div>
                                <div className="flex justify-between font-bold pt-2">
                                    <span>Total:</span>
                                    <span>{shift.total}</span>
                                </div>
                            </div>

                            <button
                                onClick={() => handleSelectShift(shift.name)}
                                disabled={loading}
                                className={clsx(
                                    "mt-8 w-full py-3 px-6 rounded-lg text-white font-medium shadow transition-colors",
                                    shift.btnColor,
                                    loading ? "opacity-50 cursor-not-allowed" : ""
                                )}
                            >
                                {loading && selected === shift.name ? 'Saving...' : 'Select Shift'}
                            </button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ShiftSelection;
