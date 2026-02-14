const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true // 'Day', 'Evening', 'Night'
    },
    entryTime: {
        type: String,
        required: true // '09:00', '14:00', '22:00'
    },
    exitTime: {
        type: String,
        required: true
    },
    lunchStart: {
        type: String // '13:00'
    },
    lunchEnd: {
        type: String // '14:00'
    },
    breakStart: {
        type: String // '18:00', '02:00'
    },
    breakEnd: {
        type: String // '18:30', '02:30'
    },
    gracePeriod: {
        type: Number,
        default: 15 // minutes
    }
});

const Shift = mongoose.model('Shift', shiftSchema);
module.exports = Shift;
