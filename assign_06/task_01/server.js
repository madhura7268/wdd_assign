const express = require('express');
const app = express();

app.use(express.json());

let books = [];

function auth(req, res, next) {
    if (req.headers.auth === "admin") {
        next();
    } else {
        res.send("Unauthorized");
    }
}

app.post('/books', auth, (req, res) => {
    books.push(req.body);
    res.send("Book added");
});

app.get('/books', (req, res) => {
    let result = books;

    if (req.query.author) {
        result = result.filter(b => b.author === req.query.author);
    }

    if (req.query.genre) {
        result = result.filter(b => b.genre === req.query.genre);
    }

    let page = req.query.page || 1;
    let limit = 2;

    let start = (page - 1) * limit;
    let end = start + limit;

    res.json(result.slice(start, end));
});

app.put('/books/:id', auth, (req, res) => {
    books[req.params.id] = req.body;
    res.send("Updated");
});

app.delete('/books/:id', auth, (req, res) => {
    books.splice(req.params.id, 1);
    res.send("Deleted");
});

app.listen(3000, () => {
    console.log("Task 1 running");
});