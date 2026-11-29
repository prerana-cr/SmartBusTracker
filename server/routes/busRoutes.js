
const express = require("express");
const router = express.Router();

const Bus = require("../models/Bus");

// Add a new bus
router.post("/add", async (req, res) => {
    try {
        const newBus = new Bus(req.body);
        await newBus.save();

        res.json({
            message: "Bus added successfully!",
            bus: newBus
        });

    } catch (error) {
        console.log("Add error:", error);

        res.status(500).json({
            message: "Error adding bus",
            error: error.message
        });
    }
});

// Search buses, including intermediate stops
router.get("/search", async (req, res) => {
    console.log("SEARCH ROUTE HIT!");

    try {
        const { startingPoint, destination } = req.query;

        console.log("Search request:", startingPoint, "to", destination);

        if (!startingPoint || !destination) {
            return res.status(400).json({
                message: "Please enter both starting point and destination"
            });
        }

        // Normalize place names
        const normalize = (place) =>
            String(place || "").trim().toLowerCase();

        const start = normalize(startingPoint);
        const end = normalize(destination);

        // Fetch all buses from MongoDB
        const allBuses = await Bus.find();

        console.log("Total buses fetched:", allBuses.length);

        // Find buses containing both stops in the correct order
        const matchingBuses = allBuses.filter((bus) => {

            const completeRoute = [
                bus.startingPoint,
                ...(bus.stops || []),
                bus.destination
            ];

            const route = completeRoute.map(normalize);

            const startIndex = route.indexOf(start);
            const endIndex = route.indexOf(end);

            return (
                startIndex !== -1 &&
                endIndex !== -1 &&
                startIndex < endIndex
            );
        });

        console.log("Matching buses:", matchingBuses.length);

        res.json(matchingBuses);

    } catch (error) {
        console.log("Search error:", error);

        res.status(500).json({
            message: "Error searching buses",
            error: error.message
        });
    }
});

// Get all buses
router.get("/", async (req, res) => {
    try {
        const buses = await Bus.find();

        res.json(buses);

    } catch (error) {
        console.log("Fetch error:", error);

        res.status(500).json({
            message: "Error fetching buses",
            error: error.message
        });
    }
});

// Edit bus details
router.put("/edit/:id", async (req, res) => {
    try {
        const updatedBus = await Bus.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedBus) {
            return res.status(404).json({
                message: "Bus not found"
            });
        }

        res.json({
            message: "Bus updated successfully!",
            bus: updatedBus
        });

    } catch (error) {
        console.log("Update error:", error);

        res.status(500).json({
            message: "Error updating bus",
            error: error.message
        });
    }
});

// Delete a bus
router.delete("/delete/:id", async (req, res) => {
    try {
        const deletedBus = await Bus.findByIdAndDelete(req.params.id);

        if (!deletedBus) {
            return res.status(404).json({
                message: "Bus not found"
            });
        }

        res.json({
            message: "Bus deleted successfully!"
        });

    } catch (error) {
        console.log("Delete error:", error);

        res.status(500).json({
            message: "Error deleting bus",
            error: error.message
        });
    }
});

module.exports = router;
