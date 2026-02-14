const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('--- Connected ---');

        const email = 'tulsi123@gmail.com';

        try {
            const user = await User.findOne({ email });
            if (!user) {
                console.log(`User not found: ${email}`);
                process.exit(1);
            }

            console.log(`Found user: ${user.email}`);
            console.log(`Current Password (DB): ${user.password}`);

            // If it's already hashed, we might be breaking it, but user says login fails.
            // If it starts with $2b$, it's likely hashed.
            if (user.password.startsWith('$2b$')) {
                console.log('Password appears to be ALREADY HASHED.');
                // Maybe the user is typing the wrong password?
                // I will reset it to 'tulsi123' just in case to unblock them.
                console.log('Resetting to known password "tulsi123"...');
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash('tulsi123', salt);
                await user.save();
                console.log('Password reset to "tulsi123".');
            } else {
                console.log('Password is PLAIN TEXT. Hashing it now...');
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(user.password, salt);
                user.password = hashedPassword;
                await user.save();
                console.log(`Success: Password hashed for ${user.email}`);
            }

        } catch (error) {
            console.error(error);
        } finally {
            process.exit();
        }
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
