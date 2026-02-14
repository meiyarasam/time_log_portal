const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('--- Connected ---');

        // Trim inputs to be safe
        const email = 'meiyarasanmeiyarasan3@gmail.com'.trim();
        const plainPassword = '12345';

        try {
            console.log(`1. Finding user: '${email}'`);
            const user = await User.findOne({ email });

            if (!user) {
                console.log('❌ User not found!');

                // Debug: list all users
                const allUsers = await User.find({}, 'email');
                console.log('Available emails:', allUsers.map(u => u.email));
                process.exit(1);
            }

            console.log(`✅ User found. ID: ${user._id}`);

            // Generate Hash
            console.log('2. Generating new hash for "12345"...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(plainPassword, salt);
            console.log(`   Generated Hash: ${hashedPassword}`);

            // Immediate Verification
            console.log('3. Verifying hash immediately...');
            const isMatchImmediate = await bcrypt.compare(plainPassword, hashedPassword);
            if (!isMatchImmediate) {
                console.log('❌ CRITICAL: Immediate hash verification failed!');
                process.exit(1);
            }
            console.log('✅ Immediate verification passed.');

            // Update DB
            console.log('4. Saving to DB...');
            user.password = hashedPassword;
            await user.save();
            console.log('✅ User saved.');

            // Re-fetch and Verify
            console.log('5. Re-fetching user from DB...');
            const updatedUser = await User.findOne({ email });
            console.log(`   Stored Hash in DB: ${updatedUser.password}`);

            console.log('6. Verifying stored hash...');
            const isMatchDb = await bcrypt.compare(plainPassword, updatedUser.password);

            if (isMatchDb) {
                console.log('✅ SUCCESS: DB Hash matches "12345". Login should work.');
            } else {
                console.log('❌ FAILURE: DB Hash does NOT match "12345".');
                console.log('Possible causes: Hook interference, Truncation, Encoding.');
            }

        } catch (error) {
            console.error('Error:', error);
        } finally {
            process.exit();
        }
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
