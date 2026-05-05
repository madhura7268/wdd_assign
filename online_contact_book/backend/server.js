const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const csv = require('csv-parser');
const { Parser } = require('json2csv');
const fs = require('fs');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const SECRET_KEY = 'my_super_secret_key_123';

// Setup multer for file uploads (for CSV import)
const upload = multer({ dest: 'uploads/' });

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), SECRET_KEY);
    req.user = decoded;
    next();
  } catch (ex) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

// --- AUTHENTICATION ROUTES ---

app.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  // For simplicity, we are saving plaintext password (NOT RECOMMENDED FOR PRODUCTION)
  const sql = 'INSERT INTO users (username, password) VALUES (?, ?)';
  db.query(sql, [username, password], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Username already exists' });
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ message: 'User registered successfully!' });
  });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
  db.query(sql, [username, password], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = results[0];
    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token });
  });
});

// --- CONTACT ROUTES ---

// GET Contacts (Search + Pagination)
app.get('/contacts', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const offset = (page - 1) * limit;
  const search = req.query.search || '';

  let sql = 'SELECT * FROM contacts WHERE user_id = ?';
  let countSql = 'SELECT COUNT(*) as total FROM contacts WHERE user_id = ?';
  const queryParams = [userId];

  if (search) {
    sql += ' AND (name LIKE ? OR email LIKE ?)';
    countSql += ' AND (name LIKE ? OR email LIKE ?)';
    queryParams.push(`%${search}%`, `%${search}%`);
  }

  sql += ' LIMIT ? OFFSET ?';
  const dataParams = [...queryParams, limit, offset];

  db.query(countSql, queryParams, (err, countResult) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    const total = countResult[0].total;

    db.query(sql, dataParams, (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({
        contacts: results,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        totalContacts: total
      });
    });
  });
});

// POST Contact
app.post('/contacts', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { name, phone, email, address } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const sql = 'INSERT INTO contacts (user_id, name, phone, email, address) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [userId, name, phone, email, address], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ message: 'Contact added successfully', id: result.insertId });
  });
});

// PUT Contact
app.put('/contacts/:id', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const contactId = req.params.id;
  const { name, phone, email, address } = req.body;

  const sql = 'UPDATE contacts SET name = ?, phone = ?, email = ?, address = ? WHERE id = ? AND user_id = ?';
  db.query(sql, [name, phone, email, address, contactId, userId], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Contact not found or unauthorized' });
    res.json({ message: 'Contact updated successfully' });
  });
});

// DELETE Contact
app.delete('/contacts/:id', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const contactId = req.params.id;

  const sql = 'DELETE FROM contacts WHERE id = ? AND user_id = ?';
  db.query(sql, [contactId, userId], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Contact not found or unauthorized' });
    res.json({ message: 'Contact deleted successfully' });
  });
});

// --- EXPORT/IMPORT ROUTES ---

// GET Export Contacts to CSV
app.get('/contacts/export', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const sql = 'SELECT name, phone, email, address FROM contacts WHERE user_id = ?';

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(404).json({ error: 'No contacts found to export' });

    try {
      const json2csvParser = new Parser();
      const csvData = json2csvParser.parse(results);
      res.header('Content-Type', 'text/csv');
      res.attachment('contacts.csv');
      return res.send(csvData);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to generate CSV' });
    }
  });
});

// POST Import Contacts from CSV
app.post('/contacts/import', authenticateToken, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  
  const userId = req.user.id;
  const results = [];
  
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', () => {
      // Cleanup uploaded file
      fs.unlinkSync(req.file.path);

      if (results.length === 0) return res.status(400).json({ error: 'Empty or invalid CSV file' });

      // Build bulk insert query
      const values = results.map(row => [
        userId, 
        row.name || row.Name || 'Unknown', 
        row.phone || row.Phone || '', 
        row.email || row.Email || '', 
        row.address || row.Address || ''
      ]);
      
      const sql = 'INSERT INTO contacts (user_id, name, phone, email, address) VALUES ?';
      db.query(sql, [values], (err, dbRes) => {
        if (err) return res.status(500).json({ error: 'Database error during import' });
        res.json({ message: `${dbRes.affectedRows} contacts imported successfully` });
      });
    });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
