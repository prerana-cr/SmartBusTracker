
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const Stop = require("./models/Stop");

async function importStops() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected!");

        const filePath = path.join(__dirname, "dataset", "stops.txt");
        const fileData = fs.readFileSync(filePath, "utf8");

        const stops = fileData
            .split(/\r?\n/)
            .filter(line => line.trim() !== "")
            .map(line => {
                const [stopId, stopName, latitude, longitude] = line.split(",");

                return {
                    stopId: stopId.trim(),
                    stopName: stopName.trim(),
                    latitude: Number(latitude),
                    longitude: Number(longitude)
                };
            })
            .filter(stop =>
                stop.stopId &&
                stop.stopName &&
                Number.isFinite(stop.latitude) &&
                Number.isFinite(stop.longitude)
            );

        const uniqueStops = [
            ...new Map(stops.map(stop => [stop.stopId, stop])).values()
        ];

        await Stop.bulkWrite(
            uniqueStops.map(stop => ({
                updateOne: {
                    filter: { stopId: stop.stopId },
                    update: { $set: stop },
                    upsert: true
                }
            }))
        );

        console.log(`${uniqueStops.length} bus stops imported successfully!`);
    } catch (error) {
        console.log("Import Error:", error);
    } finally {
        await mongoose.disconnect();
    }
}

importStops();
