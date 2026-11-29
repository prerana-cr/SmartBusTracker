
const mongoose = require("mongoose");

const stopSchema = new mongoose.Schema({
    stopId: {
        type: String,
        required: true,
        unique: true
    },
    stopName: {
        type: String,
        required: true
    },
    latitude: {
        type: Number,
        required: true
    },
    longitude: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model("Stop", stopSchema);
