const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const name = path.basename(file.originalname, ext);

        let filename = file.originalname;
        let count = 1;

        while (fs.existsSync('uploads/' + filename)) {
            filename = name + "_" + count + ext;
            count++;
        }

        cb(null, filename);
    }
});

const fileFilter = (req, file, cb) => {
    if (
        file.mimetype === 'image/jpeg' ||
        file.mimetype === 'image/png' ||
        file.mimetype === 'application/pdf'
    ) {
        cb(null, true);
    } else {
        cb(new Error("Invalid file type"), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 2 }, 
    fileFilter: fileFilter
});

app.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.send("Upload failed");
    }
    res.send("File uploaded: " + req.file.filename);
});

app.get('/files', (req, res) => {
    fs.readdir('uploads', (err, files) => {
        if (err) return res.send("Error reading files");
        res.json(files);
    });
});

app.get('/download/:name', (req, res) => {
    const filePath = path.join(__dirname, 'uploads', req.params.name);

    if (fs.existsSync(filePath)) {
        res.download(filePath);
    } else {
        res.status(404).send("File not found");
    }
});

app.use((err, req, res, next) => {
    res.send(err.message);
});

app.listen(3000, () => {
    console.log("Assignment 7 running");
});