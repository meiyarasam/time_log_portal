const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        const users = await User.find({}, 'email name password');
        console.log('--- ALL USERS ---');
        users.forEach(u => {
            console.log(`Email: '${u.email}', Name: '${u.name}', HashStart: ${u.password.substring(0, 10)}...`);
        });
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
