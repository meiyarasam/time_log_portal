const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        const email = 'meiyarasanmeiyarasan3@gmail.com';
        console.log(`Target: ${email}`);

        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash('12345', salt);

        console.log(`Generated Hash: ${hash}`);

        // Use updateOne to bypass any middleware
        const result = await User.updateOne(
            { email: email },
            { $set: { password: hash } }
        );

        console.log('Update Result:', result);

        // Verify
        const user = await User.findOne({ email });
        console.log('Current DB Password:', user.password);

        if (user.password.startsWith('$2b$')) {
            console.log('✅ FORCE UPDATE SUCCESSFUL');
        } else {
            console.log('❌ FORCE UPDATE FAILED');
        }

        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
