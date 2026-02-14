const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        const email = 'meiyarasanmeiyarasan3@gmail.com';
        // Regex to find case-insensitive match/ignoring whitespace
        const user = await User.findOne({
            email: { $regex: new RegExp(`^${email}$`, 'i') }
        });

        if (user) {
            console.log('--- User Found ---');
            console.log(`ID: ${user._id}`);
            console.log(`Email Raw: '${user.email}'`);
            console.log('Email Char Codes:', user.email.split('').map(c => c.charCodeAt(0)));
            console.log(`Password Hash: ${user.password}`);
            console.log('Hash Char Codes:', user.password.substring(0, 10).split('').map(c => c.charCodeAt(0)));

            // Check exact match with string
            if (user.email === email) {
                console.log('✅ Email matches exactly string literal.');
            } else {
                console.log('❌ Email does NOT match exactly (Check whitespace/case).');
            }

        } else {
            console.log('❌ User not found even with regex.');
        }
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
