require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const XLSX = require('xlsx');
const path = require('path');
const dns = require('dns');
const crypto = require('crypto');
const sendMagicLink = require('./sendMagicLink');

// Use Google DNS to resolve MongoDB Atlas hostnames (fixes network DNS blocking)
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5000",
    "http://localhost:3000",
    "https://smartvoting.in",
    "https://www.smartvoting.in",
    "https://online-voting-system-ashwin.netlify.app",
    "https://online-smartvoting.netlify.app",
    "https://dreamy-malasada-39ff17.netlify.app",
    "https://warm-kashata-c226e4.netlify.app"
  ],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Manual cookie parser middleware
app.use((req, res, next) => {
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    try {
      const cookies = cookieHeader.split(';').reduce((acc, current) => {
        const [key, value] = current.split('=').map(c => c.trim());
        if (key && value) {
          acc[key] = decodeURIComponent(value);
        }
        return acc;
      }, {});
      req.cookies = cookies;
    } catch (e) {
      console.error('Error parsing cookies:', e);
      req.cookies = {};
    }
  } else {
    req.cookies = {};
  }
  next();
});

// Health check routes (Place above other routes for Render performance)
app.get("/", (req, res) => {
  res.status(200).send("Server is running");
});

app.get("/ping", (req, res) => {
  res.status(200).send("pong");
});

// MongoDB connection
const connectDB = async () => {
  try {
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      autoIndex: true, // Help recreate correct indexes
    };
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://23cs076:23cs076@vote.flwdjgq.mongodb.net/voting-system?retryWrites=true&w=majority&appName=vote', options);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Hard wipe of all indexes on the admins collection to resolve persistent E11000 errors
    try {
      console.log('Attempting to clear admins collection indexes...');
      const adminCollection = mongoose.connection.collection('admins');
      await adminCollection.dropIndexes();
      console.log('All admins collection indexes cleared successfully');
    } catch (e) {
      console.log('Could not clear indexes (collection might be new):', e.message);
    }

    await initializeAdmin();
    await initializeStudents();
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Models
const AdminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'admin' }
});

const StudentSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  studentId: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  year: { type: String, default: '1' },
  password: { type: String, required: true },
  isRegistered: { type: Boolean, default: true }
}, { timestamps: true });

const LoginLogSchema = new mongoose.Schema({
  email: { type: String, required: true },
  studentId: { type: String },
  userType: { type: String, enum: ['admin', 'student'], required: true },
  loginTime: { type: Date, default: Date.now },
  ipAddress: { type: String },
  userAgent: { type: String }
});

const ElectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['Upcoming', 'Ongoing', 'Ended'], default: 'Upcoming' },
  createdBy: { type: String, required: true },
  isPublished: { type: Boolean, default: false }
}, { timestamps: true });

const CandidateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  position: { type: String, required: true },
  electionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Election', required: true },
  department: { type: String, required: true },
  photoUrl: { type: String },
  votes: { type: Number, default: 0 }
}, { timestamps: true });

const VoteSchema = new mongoose.Schema({
  electionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Election', required: true },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  studentId: { type: String, required: true },
  votedAt: { type: Date, default: Date.now }
});

const OTPSchema = new mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  type: { type: String, enum: ['forgot-password', 'verification'], required: true },
  createdAt: { type: Date, default: Date.now, expires: 900 } // Expires in 15 minutes
});

const Admin = mongoose.model('Admin', AdminSchema);
const Student = mongoose.model('Student', StudentSchema);
const LoginLog = mongoose.model('LoginLog', LoginLogSchema);
const Election = mongoose.model('Election', ElectionSchema);
const Candidate = mongoose.model('Candidate', CandidateSchema);
const Vote = mongoose.model('Vote', VoteSchema);
const OTP = mongoose.model('OTP', OTPSchema);

// Initialize admin account
const initializeAdmin = async () => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      console.log('--- ADMIN COLLECTION ALREADY INITIALIZED (Skipping) ---');
      return;
    }

    console.log('--- ADMIN SYNCHRONIZATION START ---');
    const adminAccounts = [
      { username: 'admin', password: 'admin123' },
      { username: 'nandhaadmin', password: 'nandha123' }
    ];

    for (const acc of adminAccounts) {
      const hashedPassword = await bcrypt.hash(acc.password, 10);
      await Admin.create({
        username: acc.username,
        password: hashedPassword,
        role: 'admin'
      });
      console.log(`[VERIFIED] Admin created: "${acc.username}"`);
    }
    console.log('--- ADMIN SYNCHRONIZATION COMPLETE ---');
  } catch (error) {
    console.error('Error initializing admin:', error);
  }
};

const initializeStudents = async () => {
  try {
    const studentCount = await Student.countDocuments();
    if (studentCount > 0) {
      console.log('--- STUDENT COLLECTION ALREADY INITIALIZED (Skipping) ---');
      return;
    }

    const filePath = path.join(__dirname, '..', 'OnlineVotingDB.xlsx');
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json(sheet);

    console.log(`--- STUDENT SYNCHRONIZATION START (${rawData.length} records) ---`);

    let createdCount = 0;
    let updatedCount = 0;

    for (const record of rawData) {
      const email = record['Mail'];
      const studentId = record['Register no'];
      const fullName = record['Extracted Student Details'];
      const department = record['Department'];
      const dobRaw = record['DateofBirth'];

      if (!email || !studentId) continue;

      // Format password from Excel serial date to DDMMYYYY
      let password = 'Password@123'; // Default if null
      if (typeof dobRaw === 'number') {
        const date = new Date((dobRaw - 25569) * 86400 * 1000);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        password = `${day}${month}${year}`;
      } else if (typeof dobRaw === 'string') {
        password = dobRaw.replace(/\//g, '').replace(/-/g, '');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newStudent = new Student({
        fullName: fullName || 'Unknown Student',
        email,
        studentId,
        department: department || 'General',
        password: hashedPassword,
        year: '1'
      });
      await newStudent.save();
      createdCount++;

      const currentTotal = createdCount + updatedCount;
      if (currentTotal % 20 === 0 || currentTotal === rawData.length) {
        console.log(`Synchronization Progress: ${currentTotal}/${rawData.length} processed...`);
      }
    }

    const totalStudents = await Student.countDocuments();
    console.log(`--- STUDENT SYNCHRONIZATION COMPLETE: Created ${createdCount}, Updated ${updatedCount}, Total in DB: ${totalStudents} ---`);
  } catch (error) {
    console.error('Error initializing students:', error.message);
  }
};







// Helper: Sync a student's new password back to OnlineVotingDB.xlsx
// Called whenever a student successfully resets their password.
const updatePasswordInXlsx = (studentId, email, newPlainPassword) => {
  try {
    const filePath = path.join(__dirname, '..', 'OnlineVotingDB.xlsx');
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    let updated = false;
    for (const row of rows) {
      const rowId = String(row['Register no'] || '').trim().toLowerCase();
      const rowEmail = String(row['Mail'] || '').trim().toLowerCase();
      // Match by studentId or email (whichever is available)
      if (rowId === (studentId || '').toLowerCase() || rowEmail === (email || '').toLowerCase()) {
        row['DateofBirth'] = newPlainPassword; // Store new plain-text password
        updated = true;
        console.log(`[XLSX SYNC] Updated password for ${studentId || email} in xlsx`);
        break;
      }
    }

    if (updated) {
      const newSheet = XLSX.utils.json_to_sheet(rows);
      workbook.Sheets[sheetName] = newSheet;
      XLSX.writeFile(workbook, filePath);
    } else {
      console.warn(`[XLSX SYNC] Student not found in xlsx: ${studentId || email}`);
    }
  } catch (err) {
    // Don't fail the request if xlsx sync fails — DB is already updated
    console.error('[XLSX SYNC] Failed to update xlsx:', err.message);
  }
};

// Middleware to log login attempts
const logLogin = async (email, studentId, userType, req) => {
  try {
    await LoginLog.create({
      email,
      studentId,
      userType,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });
  } catch (error) {
    console.error('Error logging login attempt:', error);
  }
};

// --- AUTH ROUTES ---

// Admin login
const adminLoginHandler = async (req, res) => {
  try {
    const { username, password } = req.body;
    const sanitizedUsername = username ? username.trim() : '';
    const sanitizedPassword = password ? password.trim() : '';

    const admin = await Admin.findOne({
      username: { $regex: `^${sanitizedUsername}$`, $options: 'i' }
    });

    if (!admin) {
      return res.status(401).json({
        message: `Admin account not found.`
      });
    }

    const isPasswordValid = await bcrypt.compare(sanitizedPassword, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    await logLogin(username, null, 'admin', req);

    const token = jwt.sign(
      { id: admin._id, username: admin.username, role: 'admin' },
      process.env.JWT_SECRET || 'voting-system-super-secret-key',
      { expiresIn: '7d' }
    );

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: true, // Always true for cross-site cookies
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: admin._id,
        username: admin.username,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/auth/admin-login', adminLoginHandler);
app.post('/api/admin/login', adminLoginHandler);
app.post('/api/admin-login', adminLoginHandler);

// Student registration (Hidden from UI but maintained in API)
const studentRegisterHandler = async (req, res) => {
  try {
    const { fullName, email, studentId, department, year, password } = req.body;
    const existingStudent = await Student.findOne({
      $or: [{ email }, { studentId }]
    });

    if (existingStudent) {
      return res.status(400).json({ message: 'Student already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const student = await Student.create({
      fullName, email, studentId, department, year, password: hashedPassword
    });

    res.status(201).json({
      message: 'Registration successful',
      student: {
        id: student._id, fullName: student.fullName, email: student.email,
        studentId: student.studentId, department: student.department, year: student.year
      }
    });
  } catch (error) {
    console.error('Student registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/auth/register', studentRegisterHandler);
app.post('/api/student/register', studentRegisterHandler);

// Student login
const studentLoginHandler = async (req, res) => {
  try {
    const { email, studentId, password } = req.body;
    const student = await Student.findOne({
      email: { $regex: `^${email}$`, $options: 'i' },
      studentId: { $regex: `^${studentId}$`, $options: 'i' }
    });
    if (!student) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, student.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    await logLogin(email, studentId, 'student', req);

    const token = jwt.sign(
      { id: student._id, email: student.email, studentId: student.studentId, role: 'student' },
      process.env.JWT_SECRET || 'voting-system-super-secret-key',
      { expiresIn: '7d' }
    );

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: true, // Always true for cross-site cookies
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: student._id, fullName: student.fullName, email: student.email,
        studentId: student.studentId, department: student.department, year: student.year,
        role: 'student'
      }
    });
  } catch (error) {
    console.error('Student login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/auth/login', studentLoginHandler);
app.post('/api/student/login', studentLoginHandler);
app.post('/api/login', studentLoginHandler);

// Forgot password - Send Magic Link
const forgotPasswordHandler = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const student = await Student.findOne({ email: { $regex: `^${email}$`, $options: 'i' } });
    if (!student) return res.status(404).json({ message: 'Account not found' });

    const token = crypto.randomBytes(32).toString('hex');
    await OTP.deleteMany({ email: student.email, type: 'forgot-password' });
    await OTP.create({ email: student.email, otp: token, type: 'forgot-password' });

    const frontendUrl = process.env.FRONTEND_URL || 'https://smartvoting.in'; // Fallback
    const link = `${frontendUrl}?token=${token}&email=${encodeURIComponent(student.email)}&action=reset-password`;

    const emailResponse = await sendMagicLink(student.email, link);
    if (!emailResponse.success) {
      console.error('Resend Error:', emailResponse.error);
      return res.status(500).json({ message: 'Failed to send reset link', error: emailResponse.error });
    }

    res.json({
      message: 'Password reset link sent successfully',
      email: student.email.replace(/(.{2})(.*)(?=.{2})/, (gp1, gp2, gp3) => gp2 + '*'.repeat(gp3.length))
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/auth/forgot-password', forgotPasswordHandler);
app.post('/api/student/forgot-password', forgotPasswordHandler);

// Reset password with token (magic link flow)
const resetPasswordWithTokenHandler = async (req, res) => {
  try {
    const { token, email, newPassword } = req.body;

    if (!token || !email || !newPassword) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const otpRecord = await OTP.findOne({
      email: { $regex: `^${email}$`, $options: 'i' },
      otp: token,
      type: 'forgot-password'
    });

    if (!otpRecord) return res.status(400).json({ message: 'Invalid or expired reset link' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updatedStudent = await Student.findOneAndUpdate(
      { email: { $regex: `^${email}$`, $options: 'i' } },
      { password: hashedPassword },
      { new: true }
    );
    await OTP.deleteOne({ _id: otpRecord._id });

    // Sync the new password to OnlineVotingDB.xlsx for admin reference
    if (updatedStudent) {
      updatePasswordInXlsx(updatedStudent.studentId, updatedStudent.email, newPassword);
    }

    res.json({ message: 'Password reset successful', success: true });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/auth/reset-password-token', resetPasswordWithTokenHandler);
app.post('/api/student/reset-password-token', resetPasswordWithTokenHandler);

// Removed old verify-otp and reset-password routes requiring OTP input
// Kept /api/send-otp for future reference if needed but commented out or minimal


// Verify OTP
const verifyOTPHandler = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const otpRecord = await OTP.findOne({
      email: { $regex: `^${email}$`, $options: 'i' },
      otp, type: 'forgot-password'
    });

    if (!otpRecord) return res.status(400).json({ message: 'Invalid OTP' });
    res.json({ message: 'OTP verified', verified: true });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/auth/verify-otp', verifyOTPHandler);
app.post('/api/student/verify-otp', verifyOTPHandler);

// Reset password (OTP flow)
const resetPasswordHandler = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const otpRecord = await OTP.findOne({
      email: { $regex: `^${email}$`, $options: 'i' },
      otp, type: 'forgot-password'
    });

    if (!otpRecord) return res.status(400).json({ message: 'Invalid OTP' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updatedStudent = await Student.findOneAndUpdate(
      { email: { $regex: `^${email}$`, $options: 'i' } },
      { password: hashedPassword },
      { new: true }
    );
    await OTP.deleteOne({ _id: otpRecord._id });

    // Sync the new password to OnlineVotingDB.xlsx for admin reference
    if (updatedStudent) {
      updatePasswordInXlsx(updatedStudent.studentId, updatedStudent.email, newPassword);
    }

    res.json({ message: 'Password reset successful', success: true });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/auth/reset-password', resetPasswordHandler);
app.post('/api/student/reset-password', resetPasswordHandler);

// New OTP Endpoints for SendGrid flow
app.post("/api/send-otp", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    // Check if student exists
    const student = await Student.findOne({ email: { $regex: `^${email}$`, $options: 'i' } });
    if (!student) return res.status(404).json({ message: "Student account not found" });

    const otp = generateOTP();

    // Save OTP in DB with expiry
    await OTP.deleteMany({ email, type: 'verification' });
    await OTP.create({
      email,
      otp,
      type: 'verification'
    });

    const emailResponse = await sendOtpEmail(email, otp);
    if (!emailResponse.success) {
      console.error('SendGrid Error:', emailResponse.error);
      return res.status(500).json({ message: "Failed to send OTP email", error: emailResponse.error });
    }

    res.json({ message: "OTP sent successfully" });
  } catch (error) {
    console.error("Error in /send-otp:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: "Email and OTP are required" });

    const record = await OTP.findOne({
      email: { $regex: `^${email}$`, $options: 'i' },
      otp,
      type: 'verification'
    });

    if (!record) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Mongoose automatically deletes expired records, but we check just in case
    // or if the frontend logic needs a specific error message.
    // However, the 'expires' index handles the deletion.

    await OTP.deleteOne({ _id: record._id });

    res.json({ message: "OTP verified successfully" });
  } catch (error) {
    console.error("Error in /verify-otp:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Profile / Session verification
app.get('/auth/verify', async (req, res) => {
  try {
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'voting-system-super-secret-key');

    if (decoded.role === 'admin') {
      const admin = await Admin.findById(decoded.id);
      if (!admin) return res.status(404).json({ message: 'Admin not found' });
      return res.json({
        user: { id: admin._id, username: admin.username, role: 'admin' }
      });
    } else {
      const student = await Student.findById(decoded.id);
      if (!student) return res.status(404).json({ message: 'Student not found' });
      return res.json({
        user: {
          id: student._id, fullName: student.fullName, email: student.email,
          studentId: student.studentId, department: student.department, year: student.year,
          role: 'student'
        }
      });
    }
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

app.post('/auth/logout', (req, res) => {
  // Clear the token cookie — MUST use the same attributes that were used when setting it
  // Login always sets: secure:true, sameSite:'none' (for cross-domain Netlify→Render)
  // So clearCookie MUST also use those same attributes, otherwise the browser ignores it
  res.clearCookie('token', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/'
  });
  res.json({ message: 'Logged out successfully' });
});

// Get all login logs (admin only)
app.get('/api/admin/login-logs', async (req, res) => {
  try {
    const logs = await LoginLog.find().sort({ loginTime: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    console.error('Error fetching login logs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all registered students (admin only)
app.get('/api/admin/students', async (req, res) => {
  try {
    const students = await Student.find({}, '-password').sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- ELECTION ROUTES ---

// Create election
const createElectionHandler = async (req, res) => {
  try {
    const { title, description, startDate, endDate, createdBy } = req.body;
    if (!title || !description || !startDate || !endDate || !createdBy) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    if (end <= start) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Buffer to allow "today" even if the time is a few seconds in the past due to network lag
    if (start < new Date(now.getTime() - 60000)) {
      // Optional: If you want to allow past start dates, you can remove this check
      // return res.status(400).json({ message: 'Start date cannot be in the past' });
    }

    const newElection = new Election({
      title, description, startDate: start, endDate: end, createdBy
    });
    await newElection.save();
    res.status(201).json({ message: 'Election created successfully', election: newElection });
  } catch (error) {
    console.error('Error creating election:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/admin/elections', createElectionHandler);
app.post('/api/admin/elections', createElectionHandler);

// Get all elections
const getAllElectionsHandler = async (req, res) => {
  try {
    const elections = await Election.find().sort({ createdAt: -1 });
    res.json(elections);
  } catch (error) {
    console.error('Error fetching elections:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.get('/elections', getAllElectionsHandler);
app.get('/api/elections', getAllElectionsHandler);

// Get election by ID
const getElectionByIdHandler = async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: 'Election not found' });
    res.json(election);
  } catch (error) {
    console.error('Error fetching election:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.get('/elections/:id', getElectionByIdHandler);
app.get('/api/elections/:id', getElectionByIdHandler);

// Update election status
const updateElectionStatusHandler = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Upcoming', 'Ongoing', 'Ended'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const election = await Election.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!election) return res.status(404).json({ message: 'Election not found' });
    res.json({ message: 'Election status updated', election });
  } catch (error) {
    console.error('Error updating election status:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.put('/admin/elections/:id/status', updateElectionStatusHandler);
app.put('/api/admin/elections/:id/status', updateElectionStatusHandler);

// Helper to get election status in backend
const calculateStatus = (startDate, endDate) => {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (now < start) return 'Upcoming';
  if (now > end) return 'Ended';
  return 'Ongoing';
};

// Update election
const updateElectionHandler = async (req, res) => {
  try {
    const { title, description, startDate, endDate } = req.body;
    console.log(`[ELECTION UPDATE] ID: ${req.params.id} | title: "${title}"`);

    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: 'Election not found' });

    // --- ULTRA PERMISSIVE UPDATE LOGIC ---
    // We trust the admin to fix mistakes. We will always update fields if provided.

    if (title !== undefined) election.title = title.trim();
    if (description !== undefined) election.description = description.trim();

    // 2. Safely handle date changes
    const newStart = startDate ? new Date(startDate) : new Date(election.startDate);
    const newEnd = endDate ? new Date(endDate) : new Date(election.endDate);

    if (isNaN(newStart.getTime()) || isNaN(newEnd.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }
    if (newEnd <= newStart) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Always apply these dates if they are valid date objects
    election.startDate = newStart;
    election.endDate = newEnd;

    // Log the change for debugging
    console.log(`[TRACER] ID: ${req.params.id} | Saved Dates: ${election.startDate.toISOString()} -> ${election.endDate.toISOString()}`);

    let message = 'Election updated successfully';
    const voteCount = await Vote.countDocuments({ electionId: req.params.id });
    if (voteCount > 0) {
      console.warn(`[TRACER] Admin updated dates for election with ${voteCount} existing votes.`);
      message = `Election updated successfully. Note: ${voteCount} votes already exist.`;
    }

    // 3. Always sync the status field
    election.status = calculateStatus(election.startDate, election.endDate);

    await election.save();
    console.log(`[TRACER] Final Status: ${election.status}`);
    res.json({ message, election: election.toObject() });
  } catch (error) {
    console.error('Error updating election:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.put('/admin/elections/:id', updateElectionHandler);
app.put('/api/admin/elections/:id', updateElectionHandler);

// Delete election
const deleteElectionHandler = async (req, res) => {
  try {
    const electionId = req.params.id;
    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: 'Election not found' });

    const now = new Date();
    const endDate = new Date(election.endDate);
    const isCompleted = now > endDate;

    if (!isCompleted) {
      const voteCount = await Vote.countDocuments({ electionId });
      if (voteCount > 0) return res.status(400).json({ message: 'Cannot delete election with votes' });
    }

    await Candidate.deleteMany({ electionId });
    if (isCompleted) await Vote.deleteMany({ electionId });
    const deletedElection = await Election.findByIdAndDelete(electionId);

    res.json({ message: 'Election deleted successfully', deletedElection });
  } catch (error) {
    console.error('Error deleting election:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.delete('/admin/elections/:id', deleteElectionHandler);
app.delete('/api/admin/elections/:id', deleteElectionHandler);

// Publish election results
const publishElectionResultsHandler = async (req, res) => {
  try {
    const election = await Election.findByIdAndUpdate(
      req.params.id,
      { isPublished: true },
      { new: true }
    );
    if (!election) return res.status(404).json({ message: 'Election not found' });
    res.json({ message: 'Results published successfully', election });
  } catch (error) {
    console.error('Error publishing results:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.put('/admin/elections/:id/publish', publishElectionResultsHandler);
app.put('/api/admin/elections/:id/publish', publishElectionResultsHandler);

// --- CANDIDATE ROUTES ---

// Create candidate
const createCandidateHandler = async (req, res) => {
  try {
    const { name, position, electionId, department, photoUrl } = req.body;
    if (!name || !position || !electionId || !department) return res.status(400).json({ message: 'Fields required' });

    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: 'Election not found' });

    const newCandidate = new Candidate({ name, position, electionId, department, photoUrl: photoUrl || '' });
    await newCandidate.save();
    res.status(201).json({
      message: 'Candidate created',
      candidate: { ...newCandidate.toObject(), electionId: newCandidate.electionId.toString() }
    });
  } catch (error) {
    console.error('Error creating candidate:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/admin/candidates', createCandidateHandler);
app.post('/api/admin/candidates', createCandidateHandler);

// Get all candidates
const getAllCandidatesHandler = async (req, res) => {
  try {
    const candidates = await Candidate.find().populate('electionId', 'title').sort({ createdAt: -1 });
    const normalized = candidates.map(c => ({
      ...c.toObject(),
      electionId: c.electionId ? (c.electionId._id || c.electionId).toString() : null
    }));
    res.json(normalized);
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.get('/candidates', getAllCandidatesHandler);
app.get('/api/candidates', getAllCandidatesHandler);

// Get candidates by election ID
const getCandidatesByElectionHandler = async (req, res) => {
  try {
    const candidates = await Candidate.find({ electionId: req.params.electionId }).sort({ createdAt: -1 });
    const normalized = candidates.map(c => ({
      ...c.toObject(),
      electionId: c.electionId ? c.electionId.toString() : null
    }));
    res.json(normalized);
  } catch (error) {
    console.error('Error fetching candidates for election:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.get('/candidates/election/:electionId', getCandidatesByElectionHandler);
app.get('/api/candidates/election/:electionId', getCandidatesByElectionHandler);

// Delete candidate
const deleteCandidateHandler = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    console.error('Error deleting candidate:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.delete('/admin/candidates/:id', deleteCandidateHandler);
app.delete('/api/admin/candidates/:id', deleteCandidateHandler);

// --- VOTE ROUTES ---

// Submit vote
const submitVoteHandler = async (req, res) => {
  try {
    const { electionId, candidateId, studentId } = req.body;
    if (!electionId || !candidateId || !studentId) return res.status(400).json({ message: 'Missing fields' });

    const existingVote = await Vote.findOne({ electionId, studentId });
    if (existingVote) return res.status(400).json({ message: 'ALready voted' });

    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: 'Election not found' });

    const now = new Date();
    if (now < new Date(election.startDate) || now > new Date(election.endDate)) {
      return res.status(400).json({ message: 'Election not active' });
    }

    const candidate = await Candidate.findOne({ _id: candidateId, electionId });
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });

    const vote = new Vote({ electionId, candidateId, studentId });
    await vote.save();
    await Candidate.findByIdAndUpdate(candidateId, { $inc: { votes: 1 } });

    res.json({ message: 'Vote submitted successfully', voteId: vote._id });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/votes/submit', submitVoteHandler);
app.post('/api/vote', submitVoteHandler);

// Get vote status
const getVoteStatusHandler = async (req, res) => {
  try {
    const { electionId, studentId } = req.params;
    const vote = await Vote.findOne({ electionId, studentId });
    if (vote) {
      const candidate = await Candidate.findById(vote.candidateId);
      res.json({ hasVoted: true, votedFor: candidate ? candidate.name : 'Unknown', votedAt: vote.votedAt });
    } else {
      res.json({ hasVoted: false });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

app.get('/votes/status/:electionId/:studentId', getVoteStatusHandler);
app.get('/api/vote/status/:electionId/:studentId', getVoteStatusHandler);

// Get all votes for a student
const getStudentVotesHandler = async (req, res) => {
  try {
    const { studentId } = req.params;
    const votes = await Vote.find({ studentId })
      .populate('electionId', '_id title description')
      .populate('candidateId', '_id name position');
    res.json(votes);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

app.get('/votes/student/:studentId', getStudentVotesHandler);
app.get('/api/votes/student/:studentId', getStudentVotesHandler);

// Delete vote
const deleteVoteHandler = async (req, res) => {
  try {
    const vote = await Vote.findById(req.params.voteId);
    if (!vote) return res.status(404).json({ message: 'Vote not found' });
    await Candidate.findByIdAndUpdate(vote.candidateId, { $inc: { votes: -1 } });
    await Vote.findByIdAndDelete(req.params.voteId);
    res.json({ message: 'Vote deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

app.delete('/votes/:voteId', deleteVoteHandler);
app.delete('/api/vote/:voteId', deleteVoteHandler);

// --- RESULTS ROUTES ---

// Get election results
const getElectionResultsHandler = async (req, res) => {
  try {
    const { electionId } = req.params;
    const candidates = await Candidate.find({ electionId }).sort({ votes: -1 });
    const totalVotes = await Vote.countDocuments({ electionId });
    const results = candidates.map(c => ({
      _id: c._id, name: c.name, position: c.position, department: c.department,
      photoUrl: c.photoUrl,
      votes: c.votes, percentage: totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : '0.0'
    }));
    res.json({ totalVotes, results });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

app.get('/results/:electionId', getElectionResultsHandler);
app.get('/api/elections/:electionId/results', getElectionResultsHandler);

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'API is working!' });
});
app.get('/api/test', (req, res) => res.json({ message: 'API is working!' }));

// Backend status endpoint
const statusHandler = async (req, res) => {
  try {
    const adminCount = await Admin.countDocuments();
    const studentCount = await Student.countDocuments();
    const adminList = await Admin.find({}, 'username').lean();
    res.json({
      status: 'Online',
      database: 'Connected',
      counts: {
        admins: adminCount,
        students: studentCount
      },
      availableAdmins: adminList.map(a => a.username)
    });
  } catch (error) {
    res.status(500).json({ status: 'Error', message: error.message });
  }
};
app.get('/status', statusHandler);
app.get('/api/status', statusHandler);

// Diagnostic login test
const diagnosticHandler = async (req, res) => {
  try {
    const admin = await Admin.findOne({ username: 'admin' });
    if (!admin) return res.status(404).json({ message: 'User "admin" not found' });
    const isValid = await bcrypt.compare('admin123', admin.password);
    res.json({ user: admin.username, testPasswordMatch: isValid });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
app.get('/admin/check-credentials', diagnosticHandler);
app.get('/api/admin/check-credentials', diagnosticHandler);


// Start server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('API is ready for requests');
  });
};

startServer();

module.exports = app;