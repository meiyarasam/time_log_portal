const axios = require('axios');

async function testLogin() {
    const email = 'meiyarasanmeiyarasan3@gmail.com';
    const password = '12345';

    console.log(`Attempting login against http://localhost:5000 for ${email} ...`);

    try {
        const response = await axios.post('http://localhost:5000/api/auth/login', {
            email,
            password
        });

        console.log('✅ LOGIN SUCCESS!');
        console.log('Token received:', response.data.token ? 'Yes' : 'No');
        console.log('User Data:', response.data);

    } catch (error) {
        console.log('❌ LOGIN FAILED');
        if (error.response) {
            console.log(`Status: ${error.response.status}`);
            console.log(`Message: ${JSON.stringify(error.response.data)}`);
        } else {
            console.log('Error:', error.message);
        }
    }
}

testLogin();
