const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

console.log('Bcrypt type:', typeof bcrypt);
console.log('Bcrypt genSalt:', typeof bcrypt.genSalt);

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('--- Connected ---');

        try {
            const user = await User.findOne();
            if (!user) {
                console.log('No user found');
                process.exit(1);
            }

            console.log(`Found user: ${user.email}`);
            console.log('Attempting to update shift...');

            user.shift = 'Day Shift';

            await user.save();

            console.log('--- Success: User saved ---');
        } catch (e) {
            console.error('--- Error saving user ---');
            console.error('Error Message:', e.message);
            // console.error(e.stack); // Comment out stack to avoid clutter
        } finally {
            process.exit();
        }
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
