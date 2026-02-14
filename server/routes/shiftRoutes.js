const express = require('express');
const router = express.Router();
const Shift = require('../models/Shift');
const User = require('../models/User');
const { protect, admin } = require('../middleware/authMiddleware');

// @desc    Get all shifts
// @route   GET /api/shifts
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const shifts = await Shift.find({});
        res.json(shifts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Assign shift to user
// @route   POST /api/shifts/assign
// @access  Private
router.post('/assign', protect, async (req, res) => {
    console.log('--- Shift Assign Request Received ---');
    console.log('Headers:', JSON.stringify(req.headers));
    console.log('Body:', JSON.stringify(req.body));
    console.log('User:', req.user ? req.user._id : 'No User');

    const { shiftName } = req.body;
    const userId = req.user._id;

    console.log(`Assigning shift: ${shiftName} to user: ${userId}`);

    try {
        const shift = await Shift.findOne({ name: shiftName });
        if (!shift) {
            console.log(`Shift not found in DB: "${shiftName}"`);
            return res.status(404).json({ message: `Shift '${shiftName}' not found.` });
        }

        const user = await User.findById(userId);
        if (user) {
            user.shift = shiftName;
            await user.save();
            console.log(`Success: Assigned ${shiftName} to user ${user.email}`);
            res.json({ message: 'Shift assigned successfully', shift: shiftName });
        } else {
            console.log(`User not found in DB: ${userId}`);
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('Error assigning shift:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Create a shift (Admin only, or seeder)
// @route   POST /api/shifts
// @access  Private/Admin (Make public for seeding if needed initially)
router.post('/', async (req, res) => {
    const { name, entryTime, exitTime, lunchStart, lunchEnd, breakStart, breakEnd } = req.body;

    try {
        const shiftExists = await Shift.findOne({ name });
        if (shiftExists) {
            return res.status(400).json({ message: 'Shift already exists' });
        }

        const shift = await Shift.create({
            name,
            entryTime,
            exitTime,
            lunchStart,
            lunchEnd,
            breakStart,
            breakEnd
        });

        res.status(201).json(shift);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

module.exports = router;
