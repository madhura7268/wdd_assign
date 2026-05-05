const express = require('express');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');
const app = express();

app.use(express.json());
app.use(express.static('public'));

const SECRET = "secret123";

// DB
const db = mysql.createConnection({
    host: '127.0.0.1',
    user: 'madhura',
    password: 'Jeeadv.@2024',   // change if needed
    database: 'contact_app'
});

db.connect(err => {
    if (err) console.log(err);
    else console.log("DB Connected");
});

// AUTH
function auth(req, res, next) {
    const token = req.headers.auth;
    if (!token) return res.status(401).send("No token");

    try {
        const decoded = jwt.verify(token, SECRET);
        req.user = decoded;
        next();
    } catch {
        res.status(401).send("Invalid token");
    }
}

// SIGNUP
app.post('/signup', (req, res) => {
    const { name, email, password } = req.body;

    db.query(
        "INSERT INTO users (name,email,password) VALUES (?,?,?)",
        [name, email, password],
        (err) => {
            if (err) return res.send("User exists");
            res.send("Signup successful");
        }
    );
});

// LOGIN
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE email=? AND password=?",
        [email, password],
        (err, result) => {
            if (result.length === 0) return res.json({});

            const token = jwt.sign({ id: result[0].id }, SECRET);
            res.json({ token });
        }
    );
});

// ADD CONTACT
app.post('/contacts', auth, (req, res) => {
    const { name, phone, email, address } = req.body;

    db.query(
        "INSERT INTO contacts (user_id,name,phone,email,address) VALUES (?,?,?,?,?)",
        [req.user.id, name, phone, email, address],
        () => res.send("Added")
    );
});

// GET CONTACTS
app.get('/contacts', auth, (req, res) => {
    const search = req.query.search || "";
    const page = parseInt(req.query.page) || 1;

    const limit = 5;
    const offset = (page - 1) * limit;

    db.query(
        "SELECT * FROM contacts WHERE user_id=? AND (name LIKE ? OR email LIKE ?) LIMIT ? OFFSET ?",
        [req.user.id, `%${search}%`, `%${search}%`, limit, offset],
        (err, result) => res.json(result)
    );
});

// DELETE
app.delete('/contacts/:id', auth, (req, res) => {
    db.query(
        "DELETE FROM contacts WHERE id=? AND user_id=?",
        [req.params.id, req.user.id],
        () => res.send("Deleted")
    );
});

// EXPORT CSV
app.get('/export', auth, (req, res) => {
    db.query(
        "SELECT name,phone,email,address FROM contacts WHERE user_id=?",
        [req.user.id],
        (err, rows) => {
            let csv = "Name,Phone,Email,Address\n";
            rows.forEach(r => {
                csv += `${r.name},${r.phone},${r.email},${r.address}\n`;
            });

            res.header('Content-Type', 'text/csv');
            res.attachment('contacts.csv');
            res.send(csv);
        }
    );
});

app.listen(3000, () => console.log("Running on 3000"));