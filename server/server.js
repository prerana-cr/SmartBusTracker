
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const busRoutes = require("./routes/busRoutes");
const datasetRoutes = require("./routes/datasetRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Log every incoming request
app.use((req, res, next) => {
    console.log("SERVER RECEIVED:", req.method, req.originalUrl);
    next();
});

// Test route
app.get("/test", (req, res) => {
    res.send("Test route is working!");
});

// Dataset test route
app.get("/api/dataset/test-direct", (req, res) => {
    res.send("Dataset direct test is working!");
});

// API routes
app.use("/api/buses", busRoutes);
app.use("/api/dataset", datasetRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Smart Bus Tracker Backend is Running!");
});

// MongoDB connection and server start
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Failed:", error);
    });
