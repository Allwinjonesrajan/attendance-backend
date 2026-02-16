require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

console.log("--- 🚀 ATTENDANCE SYSTEM STARTING ---");

const RegisterSchema = new mongoose.Schema({
    branch: String,
    type: String,
    month: String,
    data: Array,
    createdAt: { type: Date, default: Date.now }
});

const Register = mongoose.model('Register', RegisterSchema);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Database connected successfully!"))
  .catch(err => console.error("❌ Connection error:", err.message));

app.post('/api/save', async (req, res) => {
    try {
        const { branch, type, month, data } = req.body;
        
        const updatedRecord = await Register.findOneAndUpdate(
            { branch, type, month }, 
            { $set: { data } },
            { upsert: true, new: true }
        );
        
        res.status(200).json({ message: "Saved permanently!", updatedRecord });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/load/:branch/:type/:month', async (req, res) => {
    try {
        const { branch, type, month } = req.params;
        const record = await Register.findOne({ branch, type, month });
        
        res.json(record ? record.data : []);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/delete/:id', async (req, res) => {
    try {
        const result = await Register.findByIdAndDelete(req.params.id);
        if (result) {
            res.json({ message: "Record removed successfully!" });
        } else {
            res.status(404).json({ message: "Record not found" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/all', async (req, res) => {
    const records = await Register.find();
    res.json(records);
});

app.get('/', (req, res) => res.send("Server is running, macha!"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`📡 Server running on port ${PORT}`));