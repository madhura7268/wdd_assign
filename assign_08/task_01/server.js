const express = require('express');
const mysql = require('mysql2');

const app = express();

// create connection
const db = mysql.createConnection({
    host: 'Localhost',
    user: 'madhura',
    password: 'Jeeadv.@2024',     // change if you have password
    database: 'webdb'
});

// connect to DB
db.connect((err) => {
    if (err) {
        console.log("Database connection failed");
    } else {
        console.log("Connected to MySQL");
    }
});

// route to fetch users
app.get('/users', (req, res) => {
    db.query("SELECT * FROM users", (err, result) => {
        if (err) {
            return res.send("Error fetching data");
        }

        let html = "<h2>User List</h2><ul>";

        result.forEach(user => {
            html += `<li>${user.name} - ${user.email}</li>`;
        });

        html += "</ul>";

        res.send(html);
    });
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});