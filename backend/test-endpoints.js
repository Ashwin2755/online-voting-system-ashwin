const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, 'test-results.txt');
const API_URL = 'http://localhost:5000';

function log(msg) {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n');
}

// Clear log file
fs.writeFileSync(logFile, '');

async function testApi() {
    log('--- Starting API Tests ---');

    // 1. Health Check
    try {
        const res = await fetch(`${API_URL}/api/test`);
        const data = await res.json();
        if (res.ok && data.message === 'API is working!') {
            log('✅ Health Check Passed');
        } else {
            log('❌ Health Check Failed: ' + JSON.stringify(data));
        }
    } catch (err) {
        log('❌ Health Check Error: ' + err.message);
        return; // Stop if basic connectivity fails
    }

    // 2. Admin Login (using known credentials from conversation history: nandhaadmin/nandha123)
    let adminToken = '';
    try {
        const res = await fetch(`${API_URL}/auth/admin-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'nandhaadmin', password: 'nandha123' }) // Try known creds
        });
        const data = await res.json();
        if (res.ok && data.token) {
            adminToken = data.token;
            log('✅ Admin Login Passed');
            // console.log('Admin Token:', adminToken.substring(0, 20) + '...');
        } else {
            log('⚠️ Admin Login Failed (Double check credentials? Using default?)');
            // Try default admin/admin123 just in case
            const res2 = await fetch(`${API_URL}/auth/admin-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: 'admin', password: 'admin123' })
            });
            const data2 = await res2.json();
            if (res2.ok && data2.token) {
                adminToken = data2.token;
                log('✅ Admin Login Passed (Default Credentials)');
            } else {
                log('❌ Admin Login Failed completely: ' + JSON.stringify(data));
            }
        }
    } catch (err) {
        log('❌ Admin Login Error: ' + err.message);
    }

    // 3. Create Election (Admin)
    let electionId = '';
    if (adminToken) {
        try {
            const payload = {
                title: `Test Election ${Date.now()}`,
                description: 'Automated Test Election',
                startDate: new Date().toISOString(),
                endDate: new Date(Date.now() + 3600000).toISOString(), // 1 hour later
                createdBy: 'test-script'
            };
            const res = await fetch(`${API_URL}/admin/elections`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`,
                    'Cookie': `token=${adminToken}`
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok && data.election) {
                electionId = data.election._id;
                log('✅ Create Election Passed');
            } else {
                log('❌ Create Election Failed: ' + JSON.stringify(data));
            }
        } catch (err) {
            log('❌ Create Election Error: ' + err.message);
        }
    }

    // 4. Student Register
    const studentEmail = `student${Date.now()}@test.com`;
    const studentId = `TEST${Date.now()}`;
    const studentPass = 'password123';
    let studentToken = '';

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fullName: 'Test Student',
                email: studentEmail,
                studentId: studentId,
                department: 'CSE',
                year: '3',
                password: studentPass
            })
        });
        const data = await res.json();
        if (res.ok || data.message === 'Student already registered') {
            log('✅ Student Register Passed');
        } else {
            log('❌ Student Register Failed: ' + JSON.stringify(data));
        }
    } catch (err) {
        log('❌ Student Register Error: ' + err.message);
    }

    // 5. Student Login
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: studentEmail,
                studentId: studentId,
                password: studentPass
            })
        });
        const data = await res.json();
        if (res.ok && data.token) {
            studentToken = data.token;
            log('✅ Student Login Passed');
        } else {
            log('❌ Student Login Failed: ' + JSON.stringify(data));
        }
    } catch (err) {
        log('❌ Student Login Error: ' + err.message);
    }

    // 6. Get Elections (Student)
    if (studentToken) {
        try {
            const res = await fetch(`${API_URL}/elections`, {
                headers: {
                    'Authorization': `Bearer ${studentToken}`
                }
            });
            const data = await res.json();
            if (res.ok && Array.isArray(data)) {
                log(`✅ Get Elections Passed (Count: ${data.length})`);
            } else {
                log('❌ Get Elections Failed: ' + JSON.stringify(data));
            }
        } catch (err) {
            log('❌ Get Elections Error: ' + err.message);
        }
    } else {
        log('⚠️ Skipping Get Elections (No Student Token)');
    }

    // 7. Verify Forgot Password Trigger
    try {
        // Intentionally use uppercase to test case insensitivity
        const res = await fetch(`${API_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: studentEmail.toUpperCase() })
        });
        const data = await res.json();
        if (res.ok && data.message.includes('sent')) {
            log('✅ Forgot Password Trigger Passed');
        } else {
            // It might fail if email sending is not configured but should return 500 or specific error
            log('⚠️ Forgot Password Trigger Result: ' + JSON.stringify(data));
        }
    } catch (err) {
        log('❌ Forgot Password Error: ' + err.message);
    }

    // 8. Cleanup (Delete created election)
    if (adminToken && electionId) {
        try {
            const res = await fetch(`${API_URL}/admin/elections/${electionId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${adminToken}`
                }
            });
            if (res.ok) {
                log('✅ Cleanup (Delete Election) Passed');
            } else {
                log('⚠️ Cleanup Failed: ' + JSON.stringify(await res.json()));
            }
        } catch (err) {
            log('⚠️ Cleanup Error: ' + err.message);
        }
    }

    log('--- Test Finished ---');
}

testApi();
