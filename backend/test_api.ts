import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api';
let token = '';

async function runTests() {
    console.log('--- STARTING DATABASE TESTS ---');

    // 1. Login to get token
    try {
        const res = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'superadmin@admin.com',
            password: 'superadmin123'
        });
        token = res.data.data.session.access_token;
        console.log('✅ Login successful');
    } catch (err: any) {
        console.error('❌ Login failed:', err.response?.data || err.message);
        return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    const testResults: any = {};

    // Helper function for API calls
    const testApi = async (name: string, endpoint: string, data: any) => {
        try {
            const res = await axios.post(`${BASE_URL}/${endpoint}`, data, { headers });
            console.log(`✅ [${name}] Created successfully. ID: ${res.data.data.id}`);
            testResults[name] = { success: true, id: res.data.data.id };
        } catch (err: any) {
            console.error(`❌ [${name}] Failed:`, err.response?.data || err.message);
            testResults[name] = { success: false, error: err.response?.data || err.message };
        }
    };

    // 2. Test Departments
    await testApi('Department', 'departments', { name: 'Test Department' });

    // 3. Test Job Titles
    await testApi('Job Title', 'job-titles', { name: 'Test Job Title' });

    // 4. Test Nationalities
    await testApi('Nationality', 'nationalities', { name: 'Test Nationality' });

    // 5. Build Employee Payload
    // Need to make sure employee creation works
    await testApi('Employee', 'employees', {
        name: 'Test Employee',
        employeeNumber: 'EMP-001',
        cardNumber: 'CARD-001',
        passportNumber: 'PASS-001',
        department: 'Test Department',
        jobTitle: 'Test Job Title',
        nationality: 'Test Nationality'
    });

    // Since CardType and DestructionReason endpoints might be missing POST methods in index.ts
    // Let's check them
    await testApi('Card Type', 'card-types', { name: 'Test Card Type' });
    await testApi('Destruction Reason', 'destruction-reasons', { name: 'Test Destruction Reason' });

    console.log('\n--- TEST SUMMARY ---');
    console.log(JSON.stringify(testResults, null, 2));
}

runTests();
