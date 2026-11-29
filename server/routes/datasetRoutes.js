
const express = require("express");
const csv = require("csv-parser");
const fs = require("fs");
const path = require("path");

const Bus = require("../models/Bus");
const Stop = require("../models/Stop");

const router = express.Router();

console.log("DATASET ROUTES FILE LOADED!");

const datasetFolder = path.join(__dirname, "../dataset");

// Check incoming requests
router.use((req, res, next) => {
    console.log("DATASET REQUEST:", req.method, req.originalUrl);
    next();
});

// Test API
console.log("DATASET TEST ROUTE REGISTERED!");
router.get("/test", (req, res) => {
    res.send("Dataset routes are working!");
});

// Read GTFS text files
const readCSV = (fileName) => {
    return new Promise((resolve, reject) => {
        const filePath = path.join(datasetFolder, fileName);
        const results = [];

        fs.createReadStream(filePath)
            .pipe(csv())
            .on("data", data => results.push(data))
            .on("end", () => resolve(results))
            .on("error", reject);
    });
};

// Get all bus stops
router.get("/stops", async (req, res) => {
    try {
        const stops = await Stop.find().sort({ stopName: 1 });

        res.status(200).json({
            total: stops.length,
            stops: stops
        });
    } catch (error) {
        console.log("Error fetching stops:", error);

        res.status(500).json({
            message: "Failed to fetch bus stops",
            error: error.message
        });
    }
});

// Import dataset buses
router.post("/import", async (req, res) => {
    try {
        console.log("Reading Mangaluru bus dataset...");

        const [
            routes,
            stops,
            trips,
            stopTimes,
            calendar,
            agencies
        ] = await Promise.all([
            readCSV("routes.txt"),
            readCSV("stops.txt"),
            readCSV("trips.txt"),
            readCSV("stop_times.txt"),
            readCSV("calendar.txt"),
            readCSV("agency.txt")
        ]);

        const routeMap = new Map(
            routes.map(route => [route.route_id, route])
        );

        const stopMap = new Map(
            stops.map(stop => [stop.stop_id, stop])
        );

        const agencyMap = new Map(
            agencies.map(agency => [agency.agency_id, agency])
        );

        const calendarMap = new Map(
            calendar.map(service => [service.service_id, service])
        );

        const tripStopMap = new Map();

        stopTimes.forEach(item => {
            if (!tripStopMap.has(item.trip_id)) {
                tripStopMap.set(item.trip_id, []);
            }

            tripStopMap.get(item.trip_id).push(item);
        });

        const busOperations = [];

        for (const trip of trips) {
            const route = routeMap.get(trip.route_id);

            if (!route || route.route_type !== "3") {
                continue;
            }

            const tripStops = tripStopMap.get(trip.trip_id);

            if (!tripStops || tripStops.length < 2) {
                continue;
            }

            tripStops.sort(
                (a, b) =>
                    Number(a.stop_sequence) -
                    Number(b.stop_sequence)
            );

            const firstStop = tripStops[0];
            const lastStop = tripStops[tripStops.length - 1];

            const startingStop = stopMap.get(firstStop.stop_id);
            const endingStop = stopMap.get(lastStop.stop_id);

            if (!startingStop || !endingStop) {
                continue;
            }

            const intermediateStops = tripStops
                .slice(1, -1)
                .map(item => stopMap.get(item.stop_id))
                .filter(Boolean)
                .map(item => item.stop_name);

            const service = calendarMap.get(trip.service_id);

            const serviceDays = service
                ? [
                    "monday",
                    "tuesday",
                    "wednesday",
                    "thursday",
                    "friday",
                    "saturday",
                    "sunday"
                ].filter(day => service[day] === "1")
                : [];

            const agency = agencyMap.get(route.agency_id);

            const busData = {
                busNumber: route.route_short_name || route.route_id,

                busName:
                    route.route_long_name ||
                    route.route_short_name ||
                    trip.trip_headsign,

                startingPoint: startingStop.stop_name,
                destination: endingStop.stop_name,

                departureTime: firstStop.departure_time,
                arrivalTime: lastStop.arrival_time,

                stops: intermediateStops,

                datasetTripId: trip.trip_id,
                routeId: trip.route_id,
                agencyId: route.agency_id || "",
                agencyName: agency ? agency.agency_name : "",
                shapeId: trip.shape_id || "",
                directionId: trip.direction_id || "",

                serviceDays: serviceDays
            };

            busOperations.push({
                updateOne: {
                    filter: {
                        datasetTripId: trip.trip_id
                    },
                    update: {
                        $set: busData
                    },
                    upsert: true
                }
            });
        }

        if (busOperations.length === 0) {
            return res.status(400).json({
                message: "No valid bus trips found in the dataset."
            });
        }

        const result = await Bus.bulkWrite(busOperations);

        res.status(200).json({
            message: "Mangaluru bus dataset imported successfully!",
            totalProcessed: busOperations.length,
            inserted: result.upsertedCount,
            updated: result.modifiedCount
        });

    } catch (error) {
        console.error("Dataset Import Error:", error);

        res.status(500).json({
            message: "Dataset import failed.",
            error: error.message
        });
    }
});

module.exports = router;
