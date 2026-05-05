const express = require('express');
const multer = require('multer');
const fs = require('fs');

const app = express();

const upload = multer({ dest: 'uploads/' });

function auth(req, res, next) {
    if (req.headers.auth === "admin") {
        next();
    } else {
        res.send("Unauthorized");
    }
}

app.post('/upload', auth, upload.single('file'), (req, res) => {
    res.send("File uploaded");
});

app.get('/files', (req, res) => {
    fs.readdir('uploads', (err, files) => {
        res.json(files);
    });
});

app.get('/files/:name', (req, res) => {
    res.download('uploads/' + req.params.name);
});

app.delete('/files/:name', auth, (req, res) => {
    fs.unlink('uploads/' + req.params.name, () => {
        res.send("File deleted");
    });
});

app.listen(3001, () => {
    console.log("Task 2 running");
});