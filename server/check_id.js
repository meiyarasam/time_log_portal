const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        const email = 'meiyarasanmeiyarasan3@gmail.com';
        const user = await User.findOne({ email });

        if (user) {
            console.log('--- USER CHECK ---');
            console.log(`Email: ${user.email}`);
            console.log(`ID: ${user._id}`);
            console.log(`Password: ${user.password}`);
            console.log('------------------');
        } else {
            console.log('User not found in this DB.');
        }
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
