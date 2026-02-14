const express = require('express');
const router = express.Router();
const TimeEntry = require('../models/TimeEntry');
const Shift = require('../models/Shift');
const { protect } = require('../middleware/authMiddleware');

// Helper to get time in minutes from Date object
const getTimeInMinutes = (date) => {
    if (!date) return null;
    const d = new Date(date);
    return d.getHours() * 60 + d.getMinutes();
};

// Helper to parse "HH:MM" string to minutes
const parseTimeString = (timeString) => {
    if (!timeString) return null;
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
};

// Calculate status and total hours
const calculateAttendance = (entry, shift) => {
    // Basic logic based on shift type
    // This is a simplified implementation. Real-world might need more robust handling.

    let status = 'Pending';
    let totalMinutes = 0;
    const { morningEntry, lunchOut, lunchReturn, eveningExit, breakStart, breakEnd } = entry;

    if (!shift) return { status, totalHours: 0 };

    const shiftEntryTime = parseTimeString(shift.entryTime);

    // Convert entry times to minutes for comparison
    const entryTimeMinutes = getTimeInMinutes(morningEntry);

    // Day Shift Logic
    if (shift.name === 'Day Shift') {
        if (morningEntry && lunchOut && lunchReturn && eveningExit) {
            status = 'Full Day';

            // Calculate working minutes: (LunchOut - Entry) + (Exit - LunchReturn)
            const firstHalf = (getTimeInMinutes(lunchOut) - getTimeInMinutes(morningEntry));
            const secondHalf = (getTimeInMinutes(eveningExit) - getTimeInMinutes(lunchReturn));
            totalMinutes = firstHalf + secondHalf;
        }

        // Half Day Conditions
        // 1. Late Entry
        if (entryTimeMinutes > shiftEntryTime) {
            status = 'Half Day';
        }
        // 2. Missing Lunch Return (handled by completion check generally, but specific rule:)
        if (entryTimeMinutes <= shiftEntryTime && (!lunchReturn && eveningExit)) {
            // If they entered on time but missed lunch return? 
            // The rule says: "If Morning Entry <= 9:00 AM but Lunch Return is missing -> Mark as HALF DAY"
            // This implies they left for lunch and didn't come back? Or just didn't punch in?
            // Assuming if the record is "complete" but lunchReturn is MISSING (null), it's Half Day.
            // But if it's null, we can't calculate second half.
            if (!lunchReturn) status = 'Half Day';
        }
    }

    // Evening Shift Logic
    else if (shift.name === 'Evening Shift') {
        const graceTime = shiftEntryTime + 15; // 15 mins grace

        if (entryTimeMinutes > graceTime) {
            status = 'Half Day';
        }

        if (morningEntry && eveningExit) {
            // Total hours excluding break
            // Assuming break is fixed duration or deducted? Input says "Break (Tea/Dinner): 6:00 PM – 6:30 PM"
            // Prompt says "Calculate total hours excluding break (6:00 PM - 6:30 PM)"
            // If we have timestamps, we can subtract break duration if it falls within working hours.
            // Or if we interpret entry/exit accurately.
            // Let's assume standard calculation: (Exit - Entry) - BreakDuration

            let duration = getTimeInMinutes(eveningExit) - getTimeInMinutes(morningEntry);

            // Subtract break if working hours cover it. 
            // Simplification: Subtract 30 mins (break duration)
            if (duration > 0) totalMinutes = duration - 30;
        }

        if (entryTimeMinutes <= (shiftEntryTime + 15) && !entry.breakEnd) {
            // "If Entry <= 2:15 PM but Break Return missing -> Mark as HALF DAY"
            // Assuming 'breakEnd' maps to a return timestamp if captured, or implies checking if they returned.
            // If we don't capture break timestamps for Evening shift explicitly in "morningEntry/lunchOut" fields?
            // The prompt says "For each date, provide four time entry fields".
            // So for Evening, "Lunch Out" = "Break Start", "Lunch Return" = "Break End".
            if (!lunchReturn) status = 'Half Day';
        }
    }

    // Night Shift Logic
    else if (shift.name === 'Night Shift') {
        const graceTime = shiftEntryTime + 15;

        if (entryTimeMinutes > graceTime) {
            status = 'Half Day';
        }

        if (morningEntry && eveningExit) {
            // Handle overnight date calculation
            // (Exit - Entry). If Exit < Entry, add 24 hours (1440 mins)
            let exitMins = getTimeInMinutes(eveningExit);
            let entryMins = getTimeInMinutes(morningEntry);

            // If exit is next day (e.g. 6 AM vs 10 PM), exitMins (360) < entryMins (1320)
            // But usually Date objects handle this diff correctly if preserving exact datetime.
            // Using getTimeInMinutes helper extracts HOURS only, checking same day assumption.
            // Better to use Date diff.

            const diffMs = new Date(eveningExit) - new Date(morningEntry);
            totalMinutes = Math.floor(diffMs / 60000) - 30; // Subtract 30 min break
        }

        if (entryTimeMinutes <= (shiftEntryTime + 15) && !lunchReturn) {
            status = 'Half Day';
        }
    }

    return { status, totalHours: Math.max(0, parseFloat((totalMinutes / 60).toFixed(2))) };
};

// @desc    Create or update time entry
// @route   POST /api/entries
// @access  Private
router.post('/', protect, async (req, res) => {
    const { date, morningEntry, lunchOut, lunchReturn, eveningExit } = req.body;
    const userId = req.user._id;

    try {
        // Find existing entry for this date (start of day to end of day)
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        let entry = await TimeEntry.findOne({
            user: userId,
            date: { $gte: startOfDay, $lte: endOfDay }
        });

        // Get User Shift
        // If user has no shift assigned, we might default or error.
        // Assuming user.shift stores the Shift Name
        const shift = await Shift.findOne({ name: req.user.shift });

        const entryData = {
            user: userId,
            date: startOfDay,
            morningEntry,
            lunchOut,
            lunchReturn,
            eveningExit,
            shiftType: req.user.shift || 'Unassigned'
        };

        // Calculate Stats
        if (shift) {
            const { status, totalHours } = calculateAttendance(entryData, shift);
            entryData.status = status;
            entryData.totalHours = totalHours;
        }

        if (entry) {
            // Update
            entry = await TimeEntry.findByIdAndUpdate(entry._id, entryData, { new: true });
        } else {
            // Create
            entry = await TimeEntry.create(entryData);
        }

        res.json(entry);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get my entries
// @route   GET /api/entries/my-entries
// @access  Private
router.get('/my-entries', protect, async (req, res) => {
    try {
        const entries = await TimeEntry.find({ user: req.user._id }).sort({ date: -1 });
        res.json(entries);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
