
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const emptyBus = {
    busNumber: "",
    busName: "",
    startingPoint: "",
    destination: "",
    departureTime: "",
    arrivalTime: "",
    stops: ""
};

function Admin() {
    const [bus, setBus] = useState(emptyBus);
    const [buses, setBuses] = useState([]);
    const [editingId, setEditingId] = useState(null);

    const fetchBuses = async () => {
        try {
            const response = await axios.get(
                `${API_URL}/api/buses`
            );
            setBuses(response.data);
        } catch (error) {
            console.log("Error fetching buses:", error);
        }
    };

    useEffect(() => {
        fetchBuses();
    }, []);

    const handleChange = (e) => {
        setBus({ ...bus, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("UPDATE BUTTON CLICKED", bus);

        if (
            Object.entries(bus).some(
                ([key, value]) => key !== "stops" && !value.trim()
            )
        ) {
            alert("Please fill all required fields!");
            return;
        }

        const busData = {
            ...bus,
            stops: bus.stops
                .split(",")
                .map((stop) => stop.trim())
                .filter((stop) => stop !== "")
        };

        console.log("DATA BEING SENT:", busData);

        try {
            if (editingId) {
                await axios.put(
                    `${API_URL}/api/buses/edit/${editingId}`,
                    busData
                );
                alert("Bus updated successfully!");
            } else {
                await axios.post(
                    `${API_URL}/api/buses/add`,
                    busData
                );
                alert("Bus added successfully!");
            }

            setBus(emptyBus);
            setEditingId(null);
            fetchBuses();
        } catch (error) {
            console.log("Error saving bus:", error);
            alert("Unable to save bus!");
        }
    };

    const editBus = (selectedBus) => {
        setBus({
            busNumber: selectedBus.busNumber,
            busName: selectedBus.busName,
            startingPoint: selectedBus.startingPoint,
            destination: selectedBus.destination,
            departureTime: selectedBus.departureTime,
            arrivalTime: selectedBus.arrivalTime,
            stops: (selectedBus.stops || []).join(", ")
        });

        setEditingId(selectedBus._id);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setBus(emptyBus);
        setEditingId(null);
    };

    const deleteBus = async (id) => {
        if (!window.confirm("Are you sure you want to delete this bus?")) {
            return;
        }

        try {
            await axios.delete(
                `${API_URL}/api/buses/delete/${id}`
            );

            setBuses((previousBuses) =>
                previousBuses.filter((item) => item._id !== id)
            );

            alert("Bus deleted successfully!");
        } catch (error) {
            console.log("Delete error:", error);
            alert("Unable to delete bus!");
        }
    };

    return (
        <div className="admin-page">
            <header className="admin-header">
                <div className="admin-logo">
                    Smart<span>Bus.</span>
                </div>

                <div className="admin-header-right">
                    <a href="/">View Website</a>
                </div>
            </header>

            <main className="admin-main">
                <div className="admin-heading">
                    <p className="small-heading">MANAGE YOUR BUSES</p>
                    <h1>Admin Dashboard</h1>
                    <p>Add, edit and manage bus details and routes.</p>
                </div>

                <section className="admin-form-section">
                    <h2>{editingId ? "Update Bus" : "Add New Bus"}</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="admin-form-grid">
                            <div className="admin-field">
                                <label>Bus Number</label>
                                <input
                                    name="busNumber"
                                    value={bus.busNumber}
                                    onChange={handleChange}
                                    placeholder="Enter bus number"
                                    required
                                />
                            </div>

                            <div className="admin-field">
                                <label>Bus Name</label>
                                <input
                                    name="busName"
                                    value={bus.busName}
                                    onChange={handleChange}
                                    placeholder="Enter bus name"
                                    required
                                />
                            </div>

                            <div className="admin-field">
                                <label>Starting Point</label>
                                <input
                                    name="startingPoint"
                                    value={bus.startingPoint}
                                    onChange={handleChange}
                                    placeholder="Enter starting point"
                                    required
                                />
                            </div>

                            <div className="admin-field">
                                <label>Destination</label>
                                <input
                                    name="destination"
                                    value={bus.destination}
                                    onChange={handleChange}
                                    placeholder="Enter destination"
                                    required
                                />
                            </div>

                            <div className="admin-field">
                                <label>Departure Time</label>
                                <input
                                    name="departureTime"
                                    value={bus.departureTime}
                                    onChange={handleChange}
                                    placeholder="e.g. 08:00 AM"
                                    required
                                />
                            </div>

                            <div className="admin-field">
                                <label>Arrival Time</label>
                                <input
                                    name="arrivalTime"
                                    value={bus.arrivalTime}
                                    onChange={handleChange}
                                    placeholder="e.g. 10:00 AM"
                                    required
                                />
                            </div>

                            <div className="admin-field">
                                <label>Intermediate Stops</label>
                                <input
                                    name="stops"
                                    value={bus.stops}
                                    onChange={handleChange}
                                    placeholder="e.g. Surathkal, Mulki, Kaup"
                                />
                                <small>Separate each stop with a comma.</small>
                            </div>
                        </div>

                        <div className="admin-form-actions">
                            <button type="submit">
                                {editingId ? "Update Bus" : "Add Bus"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="admin-buses-section">
                    <h2>Manage Buses ({buses.length})</h2>

                    <div className="admin-bus-grid">
                        {buses.map((item) => (
                            <div className="admin-bus-card" key={item._id}>
                                <h3>{item.busName}</h3>

                                <p>
                                    <strong>Bus Number:</strong> {item.busNumber}
                                </p>

                                <div className="admin-route">
                                    <p>{item.startingPoint} → {item.destination}</p>
                                    <p>{item.departureTime} - {item.arrivalTime}</p>
                                </div>

                                <p>
                                    <strong>Stops:</strong>{" "}
                                    {item.stops?.length
                                        ? item.stops.join(", ")
                                        : "No intermediate stops"}
                                </p>

                                <div className="admin-card-actions">
                                    <button onClick={() => editBus(item)}>
                                        Edit
                                    </button>

                                    <button onClick={() => deleteBus(item._id)}>
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="admin-footer">
                <p>© 2026 Smart Bus Tracker. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default Admin;
