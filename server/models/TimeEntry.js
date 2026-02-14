const mongoose = require('mongoose');

const timeEntrySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    morningEntry: {
        type: Date
    },
    lunchOut: {
        type: Date
    },
    lunchReturn: {
        type: Date
    },
    eveningExit: {
        type: Date
    },
    breakStart: {
        type: Date // For Evening/Night shifts
    },
    breakEnd: {
        type: Date // For Evening/Night shifts
    },
    totalHours: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['Present', 'Half Day', 'Absent', 'Pending'],
        default: 'Pending'
    },
    shiftType: {
        type: String,
        required: true
    }
}, { timestamps: true });

// Compound index to ensure one entry per user per day (handled by logic too)
timeEntrySchema.index({ user: 1, date: 1 }, { unique: true });

const TimeEntry = mongoose.model('TimeEntry', timeEntrySchema);
module.exports = TimeEntry;
