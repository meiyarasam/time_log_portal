const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Shift = require('./models/Shift');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('--- Connected ---');

        try {
            const shifts = await Shift.find({});
            console.log('--- Shifts ---');
            console.log(JSON.stringify(shifts, null, 2));

            const users = await User.find({});
            console.log('--- Users ---');
            console.log(JSON.stringify(users, null, 2));
        } catch (e) {
            console.error(e);
        } finally {
            console.log('--- Done ---');
            process.exit();
        }
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
