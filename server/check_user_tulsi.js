const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        const email = 'tulsi123@gmail.com';
        const user = await User.findOne({ email });

        if (user) {
            console.log(`User: ${user.email}`);
            console.log(`Password: ${user.password}`);
            console.log(`Is Hashed? ${user.password.startsWith('$2b$')}`);
        } else {
            console.log('User not found');
        }
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
