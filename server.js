const express = require('express');
const path = require('path');
const multer = require('multer');
const app = express();
const PORT = 3000;

// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// Temporary in-memory database
const users = [];

// Registration route
app.post('/register', (req, res) => {
  const { name, phone, password } = req.body;
  if (!name || !phone || !password) {
    return res.send('Please fill all fields.');
  }
  if (users.find(u => u.phone === phone)) {
    return res.send('Phone number already registered.');
  }
  users.push({ name, phone, password });
  res.send('Registration successful! You can now <a href="/index.html">login</a>.');
});

// Login route
app.post('/login', (req, res) => {
  const { phone, password } = req.body;
  const user = users.find(u => u.phone === phone && u.password === password);
  if (!user) {
    return res.send('Invalid phone number or password.');
  }
  res.redirect('/dashboard.html');
});

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Deposit route
app.post('/deposit', upload.single('depositProof'), (req, res) => {
  const { cellmoniNumber } = req.body;
  const depositProof = req.file;
  if (!cellmoniNumber || !depositProof) {
    return res.send('Please provide your CellMoni number and upload proof.');
  }
  res.send(`Deposit proof received for CellMoni Number ${cellmoniNumber}. We will verify manually. <a href="/dashboard.html">Back to dashboard</a>`);
});

// Withdraw route
app.post('/withdraw', upload.single('withdrawProof'), (req, res) => {
  const { amount, bankAccount } = req.body;
  const withdrawProof = req.file;
  if (!amount || !bankAccount || !withdrawProof) {
    return res.send('Please fill all withdrawal details and upload proof.');
  }
  res.send(`Withdrawal request for K${amount} received. Agent ID: 19070. We will process manually. <a href="/dashboard.html">Back to dashboard</a>`);
});

// Start server on all interfaces so phones can connect
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on:
  - Local:   http://localhost:${PORT}
  - Network: http://10.195.245.30:${PORT}`);
});
