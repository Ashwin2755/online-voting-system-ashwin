require('dotenv').config();
const XLSX = require('xlsx');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dns = require('dns');

// Use Google DNS just like the main server does (fixes Atlas DNS resolution locally)
dns.setServers(['8.8.8.8', '8.8.4.4']);

const XLSX_PATH = path.join(__dirname, '..', 'OnlineVotingDB.xlsx');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://23cs076:23cs076@vote.flwdjgq.mongodb.net/voting-system?retryWrites=true&w=majority&appName=vote';

// Students to update: { studentId, newPassword }
const UPDATES = [
    { studentId: '23cs076', newPassword: '29042006' },
    { studentId: '23cs075', newPassword: '01032006' },
];

// ─── Step 1: Update XLSX ──────────────────────────────────────────────────────
function updateXlsx() {
    console.log('\n📄 Updating OnlineVotingDB.xlsx...');
    const workbook = XLSX.readFile(XLSX_PATH);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    let updatedCount = 0;
    for (const row of rows) {
        const regNo = String(row['Register no'] || '').trim();
        const match = UPDATES.find(u => u.studentId.toLowerCase() === regNo.toLowerCase());
        if (match) {
            row['DateofBirth'] = match.newPassword; // Store as plain DDMMYYYY string
            console.log(`  ✅ XLSX updated: ${match.studentId} → DateofBirth = "${match.newPassword}"`);
            updatedCount++;
        }
    }

    if (updatedCount > 0) {
        const newSheet = XLSX.utils.json_to_sheet(rows);
        workbook.Sheets[sheetName] = newSheet;
        XLSX.writeFile(workbook, XLSX_PATH);
        console.log(`  📝 Saved ${XLSX_PATH}`);
    } else {
        console.log('  ⚠️  No matching rows found in xlsx for those student IDs.');
    }
}

// ─── Step 2: Update MongoDB passwords ────────────────────────────────────────
const StudentSchema = new mongoose.Schema({
    fullName: String, email: String,
    studentId: String, department: String,
    year: String, password: String, isRegistered: Boolean
});
const Student = mongoose.model('Student', StudentSchema);

async function updateMongo() {
    console.log('\n🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('   Connected!\n');

    for (const { studentId, newPassword } of UPDATES) {
        const hashed = await bcrypt.hash(newPassword, 10);
        const student = await Student.findOneAndUpdate(
            { studentId: { $regex: `^${studentId}$`, $options: 'i' } },
            { password: hashed },
            { new: true }
        );
        if (student) {
            console.log(`  ✅ MongoDB updated: ${studentId} (${student.fullName}) → new password set`);
        } else {
            console.log(`  ❌ Student not found in DB: ${studentId}`);
        }
    }

    await mongoose.disconnect();
    console.log('\n✅ Done! Both xlsx and database updated.\n');
}

// Run both steps
updateXlsx();
updateMongo().catch(err => {
    console.error('\n❌ MongoDB update failed:', err.message);
    console.log('   (xlsx was already updated above)');
    process.exit(1);
});
