const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('--- Connected ---');

        const email = 'meiyarasanmeiyarasan3@gmail.com';
        const password = '12345';

        try {
            console.log(`Attempting login for: ${email}`);

            // 1. Find User
            const user = await User.findOne({ email });
            if (!user) {
                console.log('FAIL: User not found in DB');
                process.exit(1);
            }
            console.log('User found in DB.');
            console.log(`Stored Hash: ${user.password}`);

            // 2. Compare Password
            console.log(`Comparing input "${password}" with stored hash...`);
            const isMatch = await user.matchPassword(password);

            console.log(`Match Result: ${isMatch}`);

            if (isMatch) {
                console.log('SUCCESS: Password matches.');
            } else {
                console.log('FAIL: Password does not match.');

                // Debugging: Try hashing "12345" again to see if it looks similar (it won't be identical due to salt, but good to check bcrypt works)
                const testHash = await bcrypt.hash(password, 10);
                console.log(`Test Hash of "12345": ${testHash}`);
            }

        } catch (error) {
            console.error('Error during debug:', error);
        } finally {
            process.exit();
        }
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
