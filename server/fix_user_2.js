const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('--- Connected ---');

        const email = 'meiy12345@gmail.com';
        const plainPassword = 'Meiy12345';

        try {
            const user = await User.findOne({ email });
            if (!user) {
                console.log(`User not found: ${email}`);
                process.exit(1);
            }

            console.log(`Found user: ${user.email}`);
            console.log(`Current Password (DB): ${user.password}`);

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(plainPassword, salt);

            user.password = hashedPassword;
            await user.save();

            console.log(`Success: Password hashed for ${user.email}`);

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
