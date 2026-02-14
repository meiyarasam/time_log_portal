import { useState, useEffect } from 'react';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    addMonths,
    subMonths,
    isSameMonth,
    isSameDay,
    isToday
} from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
const CalendarView = ({ selectedDate, onDateSelect, currentMonth, onNextMonth, onPrevMonth, entries }) => {
    // State lifted to Dashboard.jsx

    const getStatusColor = (date) => {
        // Check if entries has an entry for this date
        const entry = entries.find(e => isSameDay(new Date(e.date), date));
        if (!entry) return 'bg-white hover:bg-gray-50'; // Default, no data

        switch (entry.status) {
            case 'Full Day': return 'bg-emerald-100/50 border-emerald-200 hover:bg-emerald-100';
            case 'Half Day': return 'bg-yellow-100/50 border-yellow-200 hover:bg-yellow-100';
            case 'Absent': return 'bg-red-100/50 border-red-200 hover:bg-red-100';
            default: return 'bg-blue-50/50 border-blue-200 hover:bg-blue-100'; // Pending/Partial
        }
    };



    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "d";
    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-4">
                <button onClick={onPrevMonth} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                    &lt;
                </button>
                <h2 className="text-lg font-bold text-gray-800">
                    {format(currentMonth, "MMMM yyyy")}
                </h2>
                <button onClick={onNextMonth} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                    &gt;
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d}>{d}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                <AnimatePresence mode='wait'>
                    {calendarDays.map((dayItem, idx) => {
                        const isCurrentMonth = isSameMonth(dayItem, monthStart);
                        const isSelected = isSameDay(dayItem, selectedDate);
                        const isCurrentDay = isToday(dayItem);

                        return (
                            <motion.div
                                key={dayItem.toString()}
                                layout
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => isCurrentDay && onDateSelect(dayItem)}
                                className={clsx(
                                    "relative h-24 p-2 border rounded-lg transition-all duration-200 flex flex-col justify-between group",
                                    !isCurrentMonth ? "text-gray-300 bg-gray-50/30 border-transparent" : "text-gray-800 border-gray-100",
                                    getStatusColor(dayItem),
                                    isSelected && "ring-2 ring-indigo-500 z-10 scale-105 shadow-lg bg-white",
                                    isCurrentDay && !isSelected && "ring-1 ring-indigo-300",
                                    isCurrentDay ? "cursor-pointer hover:shadow-md" : "cursor-not-allowed opacity-60"
                                )}
                            >
                                <span className={clsx(
                                    "text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full",
                                    isCurrentDay ? "bg-indigo-600 text-white" : ""
                                )}>
                                    {format(dayItem, dateFormat)}
                                </span>

                                {isSameDay(dayItem, selectedDate) && (
                                    <span className="text-[10px] text-indigo-600 font-semibold self-end">
                                        Selected
                                    </span>
                                )}

                                {/* Existing data visualization indicator */}
                                <div className="flex gap-1 mt-auto">
                                    {/* Dots or bars representing entries */}
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default CalendarView;
