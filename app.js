const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const movieRoutes = require('./routes/movieRoutes'); // Import routes
const userRoutes = require('./routes/userRoutes');   // Import user (auth) routes

const app = express();
const port = 1337;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Front-end pages (Sign In, Sign Up, Watchlist) inside the "public" folder
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection
mongoose.connect("mongodb+srv://admin:admin123@ua-db.kmfcj8l.mongodb.net/MOVIE-WATCHLIST");
let db = mongoose.connection;
db.on("error", () => console.log("Cannot connect to MongoDB."));
db.once("open", () => console.log("You are now connected to MongoDB Atlas"));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/movies', movieRoutes);

app.listen(port, () => console.log(`Server is running at port ${port}`));
