const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(bodyParser.json());

// Helper to read data
const readData = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            // Default structure if file doesn't exist
            return { topics: [], categories: [] };
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading data:", err);
        return { topics: [], categories: [] };
    }
};

// Helper to write data
const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error("Error writing data:", err);
        return false;
    }
};

// GET all data (topics and categories)
app.get('/api/data', (req, res) => {
    const data = readData();
    res.json(data);
});

// POST to save all data
app.post('/api/data', (req, res) => {
    const newData = req.body;
    if (writeData(newData)) {
        return res.json({ success: true, message: "Data saved successfully" });
    }
    res.status(500).json({ success: false, message: "Failed to save data" });
});

// Also keep specific topic update for detail view if needed, but easier to just save all for now
// or fetch/save specific topic. keeping it simple: just save all for structure changes.
// But for DetailView to work without refactoring EVERYTHING, let's keep a topic update endpoint
// turned into a "patch" on the big object.
app.post('/api/topics/update', (req, res) => {
    const topicToUpdate = req.body;
    const currentData = readData();
    const index = currentData.topics.findIndex(t => t.id === topicToUpdate.id);

    if (index !== -1) {
        currentData.topics[index] = { ...currentData.topics[index], ...topicToUpdate };
        if (writeData(currentData)) {
            return res.json({ success: true, message: "Topic updated" });
        }
    } else {
        return res.status(404).json({ success: false, message: "Topic not found" });
    }
    res.status(500).json({ success: false, message: "Failed to update topic" });
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
