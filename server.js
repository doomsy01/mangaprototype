// server.js

// 1. Import required tools
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // <-- ADD THIS

// 2. Initialize the app
const app = express();
const PORT = 3000;

// 3. (CRUCIAL FIX) Use middleware
app.use(cors()); // <-- ADD THIS to allow requests from the browser
app.use(express.json());

// 4. Define a simple data structure (Schema) for your manga
const mangaSchema = new mongoose.Schema({
    title: String,
    description: String,
    imageUrl: String,
    previewImages: [String], // An array of image URLs
    availableAt: [{         // An array of website objects
        websiteName: String,
        latestChapter: String,
        websiteLogoUrl: String, // Optional: for the circular logo
        websiteUrl: String
    }]
});

// 5. Create a Model from the Schema
const Manga = mongoose.model('Manga', mangaSchema);

// 6. Connect to your MongoDB Atlas database
const dbURI = 'mongodb+srv://aquinomichael123_db_user:l7nHkYg7zcQ8PrCr@mangabase.s08ejk9.mongodb.net/';
mongoose.connect(dbURI)
    .then(() => {
        console.log('Connected to MongoDB! 📦');
        app.listen(PORT, () => {
            console.log(`Server is running at http://localhost:${PORT} 🧑‍🍳`);
        });
    })
    .catch(err => console.log(err));

// 7. API Endpoint to GET all popular manga
app.get('/api/popular', async (req, res) => {
    try {
        const popularManga = await Manga.find().limit(6);
        res.json(popularManga);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching popular manga' });
    }
});

// 8. API Endpoint to ADD a new manga
app.post('/api/manga', async (req, res) => {
    try {
        const newManga = new Manga({
            title: req.body.title,
            description: req.body.description,
            imageUrl: req.body.imageUrl
        });
        const savedManga = await newManga.save();
        res.status(201).json(savedManga);
        console.log(`Successfully added: ${savedManga.title} ✍️`);
    } catch (err) {
        console.error('Detailed error:', err);
        res.status(400).json({ message: 'Error adding manga', error: err });
    }
});

// API Endpoint to GET a SINGLE manga by its ID
app.get('/api/manga/:id', async (req, res) => {
    try {
        // Get the ID from the URL parameters
        const mangaId = req.params.id;
        
        // Find the manga in the database using its ID
        const manga = await Manga.findById(mangaId);

        if (!manga) {
            // If no manga is found, send a 404 Not Found error
            return res.status(404).json({ message: 'Manga not found' });
        }

        // If found, send the manga data back
        res.json(manga);

    } catch (err) {
        console.error('Error fetching single manga:', err);
        res.status(500).json({ message: 'Server error' });
    }
});