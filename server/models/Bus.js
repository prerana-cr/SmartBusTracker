
const mongoose = require("mongoose");

const busSchema = new mongoose.Schema({
    // Basic bus details
    busNumber: {
        type: String,
        required: true
    },

    busName: {
        type: String,
        required: true
    },

    startingPoint: {
        type: String,
        required: true
    },

    destination: {
        type: String,
        required: true
    },

    departureTime: {
        type: String,
        required: true
    },

    arrivalTime: {
        type: String,
        required: true
    },

    // Intermediate stops
    stops: {
        type: [String],
        default: []
    },

    // Dataset information
    datasetTripId: {
        type: String,
        unique: true,
        sparse: true
    },

    routeId: {
        type: String
    },

    agencyId: {
        type: String
    },

    agencyName: {
        type: String
    },

    shapeId: {
        type: String
    },

    directionId: {
        type: String
    },

    // Bus operating days
    serviceDays: {
        type: [String],
        default: []
    }

});

module.exports = mongoose.model("Bus", busSchema);
