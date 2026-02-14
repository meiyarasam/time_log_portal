const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Shift = require('./models/Shift');
const User = require('./models/User');
const TimeEntry = require('./models/TimeEntry');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected for Seeding'))
    .catch(err => {
        console.error(err);
        process.exit(1);
    });

const seedShifts = async () => {
    try {
        await Shift.deleteMany();
        console.log('Shifts cleared');

        const shifts = [
            {
                name: 'Day Shift',
                entryTime: '09:00',
                exitTime: '17:00',
                lunchStart: '13:00',
                lunchEnd: '14:00',
                gracePeriod: 15
            },
            {
                name: 'Evening Shift',
                entryTime: '14:00',
                exitTime: '22:00',
                breakStart: '18:00',
                breakEnd: '18:30',
                gracePeriod: 15
            },
            {
                name: 'Night Shift',
                entryTime: '22:00',
                exitTime: '06:00',
                breakStart: '02:00',
                breakEnd: '02:30',
                gracePeriod: 15
            }
        ];

        await Shift.insertMany(shifts);
        console.log('Shifts seeded');

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedShifts();
