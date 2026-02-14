const axios = require('axios');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

async function verifyFix() {
    // 1. Register a new user via API
    const testEmail = `verify_${Date.now()}@test.com`;
    const testPassword = 'verifyPassword123';

    console.log(`1. Attempting to register via API: ${testEmail}`);

    try {
        await axios.post('http://localhost:5000/api/auth/register', {
            name: 'Verify Fix',
            email: testEmail,
            password: testPassword,
            department: 'QA',
            employeeId: `VF${Date.now()}`
        });
        console.log('   API Request Success.');
    } catch (err) {
        console.error('   API Request Failed:', err.message);
        // proceed to check DB anyway, mostly likely it failed or succeeded
    }

    // 2. Check DB
    console.log('2. Checking Database...');
    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOne({ email: testEmail });

    if (!user) {
        console.log('❌ User was NOT created in DB.');
    } else {
        console.log(`   User found: ${user.email}`);
        console.log(`   Stored Password: ${user.password}`);

        if (user.password.startsWith('$2b$')) {
            console.log('✅ PASS: Password is HASHED. The server is FIXED.');
        } else {
            console.log('❌ FAIL: Password is PLAIN TEXT. The server is STILL BROKEN (not restarted?).');
        }
    }

    process.exit();
}

verifyFix();
