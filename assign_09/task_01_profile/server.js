const express = require('express');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const SECRET = "mysecret";

// DB connection
const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'madhura',
    password: 'Jeeadv.@2024',
    database: 'assign9'
});

db.connect(err => {
    if (err) console.log(err);
    else console.log("DB Connected");
});

// Signup
app.post('/signup', (req, res) => {
    const { name, email, password } = req.body;

    db.query("INSERT INTO users (name,email,password) VALUES (?,?,?)",
        [name, email, password],
        () => res.send("User Registered")
    );
});

// Login
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.query("SELECT * FROM users WHERE email=? AND password=?",
        [email, password],
        (err, result) => {
            if (result.length === 0) return res.send("Invalid");

            const token = jwt.sign({ id: result[0].id }, SECRET);
            res.json({ token });
        }
    );
});

// Middleware
function auth(req, res, next) {
    const token = req.headers.auth;
    if (!token) return res.send("No token");

    try {
        const decoded = jwt.verify(token, SECRET);
        req.user = decoded;
        next();
    } catch {
        res.send("Invalid token");
    }
}

// Create Profile
app.post('/profile', auth, (req, res) => {
    const { phone, address } = req.body;

    db.query(
        "INSERT INTO profiles (user_id,phone,address) VALUES (?,?,?)",
        [req.user.id, phone, address],
        () => res.send("Profile created")
    );
});

// Get Profile
app.get('/profile', auth, (req, res) => {
    db.query(
        "SELECT * FROM profiles WHERE user_id=?",
        [req.user.id],
        (err, result) => res.json(result)
    );
});

// Update Profile
app.put('/profile', auth, (req, res) => {
    const { phone, address } = req.body;

    db.query(
        "UPDATE profiles SET phone=?, address=? WHERE user_id=?",
        [phone, address, req.user.id],
        () => res.send("Updated")
    );
});

// Delete Profile
app.delete('/profile', auth, (req, res) => {
    db.query(
        "DELETE FROM profiles WHERE user_id=?",
        [req.user.id],
        () => res.send("Deleted")
    );
});

app.listen(3000, () => console.log("Profile running"));