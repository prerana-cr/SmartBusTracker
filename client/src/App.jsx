
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import Admin from "./Admin";

function App() {
    const [startingPoint, setStartingPoint] = useState("");
    const [destination, setDestination] = useState("");
    const [buses, setBuses] = useState([]);
    const [stops, setStops] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);

    // Load all bus stops from MongoDB
    useEffect(() => {
        const fetchStops = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/dataset/stops"
                );

                setStops(response.data.stops || []);
                console.log("Bus stops loaded:", response.data.total);
            } catch (error) {
                console.log("Unable to load bus stops:", error);
            }
        };

        fetchStops();
    }, []);

    // Get unique stop names
    const stopNames = [
        ...new Set(
            stops
                .map((stop) => stop.stopName)
                .filter(Boolean)
        )
    ].sort();

    // Search buses
    const searchBus = async () => {
        if (!startingPoint.trim() || !destination.trim()) {
            alert("Please enter both starting point and destination!");
            return;
        }

        try {
            const response = await axios.get(
                "http://localhost:5000/api/buses/search",
                {
                    params: {
                        startingPoint,
                        destination
                    }
                }
            );

            setBuses(response.data);
            setHasSearched(true);
        } catch (error) {
            console.log("Search error:", error);
            alert("Unable to search buses!");
        }
    };

    // Admin page
    if (window.location.pathname === "/admin") {
        return <Admin />;
    }

    return (
        <div className="website">

            {/* Navigation */}
            <nav className="navbar">

                <div className="logo">
                    Smart<span>Bus.</span>
                </div>

                <div className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#search">Find Buses</a>
                    <a href="#about">About</a>

                    <a href="/admin" className="admin-nav-button">
                        Admin Panel
                    </a>
                </div>

            </nav>

            {/* Hero Section */}
            <section className="hero" id="home">

                <div className="hero-content">

                    <p className="hero-tag">
                        SMART TRAVEL STARTS HERE
                    </p>

                    <h1>
                        Your Journey,
                        <br />
                        <span>Our Priority.</span>
                    </h1>

                    <p className="hero-description">
                        Find bus routes, check departure and arrival times,
                        and plan your journey with ease.
                    </p>

                    <a href="#search" className="hero-button">
                        Find Your Bus →
                    </a>

                </div>

                <div className="hero-image">

                    <div className="bus-emoji">🚌</div>

                    <h3>Travel Smart. Travel Easy.</h3>

                    <p>Your journey begins with one search.</p>

                </div>

            </section>

            {/* Search Section */}
            <section className="search-section" id="search">

                <div className="section-heading">

                    <p className="small-heading">
                        PLAN YOUR JOURNEY
                    </p>

                    <h2>Find Your Bus</h2>

                    <p>
                        Enter your route to discover available buses.
                    </p>

                </div>

                <div className="search-box">

                    {/* Starting Point */}
                    <div className="input-group">

                        <label>Starting Point</label>

                        <input
                            type="text"
                            list="starting-points"
                            placeholder="Enter starting location"
                            value={startingPoint}
                            onChange={(e) =>
                                setStartingPoint(e.target.value)
                            }
                        />

                        <datalist id="starting-points">
                            {stopNames.map((place, index) => (
                                <option key={index} value={place} />
                            ))}
                        </datalist>

                    </div>

                    {/* Swap Locations */}
                    <button
                        type="button"
                        className="swap-button"
                        onClick={() => {
                            setStartingPoint(destination);
                            setDestination(startingPoint);
                        }}
                    >
                        ⇄
                    </button>

                    {/* Destination */}
                    <div className="input-group">

                        <label>Destination</label>

                        <input
                            type="text"
                            list="destinations"
                            placeholder="Enter destination"
                            value={destination}
                            onChange={(e) =>
                                setDestination(e.target.value)
                            }
                        />

                        <datalist id="destinations">
                            {stopNames.map((place, index) => (
                                <option key={index} value={place} />
                            ))}
                        </datalist>

                    </div>

                    <button onClick={searchBus}>
                        Search Buses →
                    </button>

                </div>

            </section>

            {/* Bus Results Section */}
            <section className="results-section">

                <div className="section-heading">

                    <p className="small-heading">
                        YOUR ROUTE OPTIONS
                    </p>

                    <h2>Available Buses</h2>

                </div>

                {!hasSearched ? (

                    <p className="result-message">
                        Search for a route to see available buses.
                    </p>

                ) : buses.length === 0 ? (

                    <p className="result-message">
                        No buses found for this route. Try another route.
                    </p>

                ) : (

                    <div className="bus-list">

                        {buses.map((bus) => (

                            <div className="bus-card" key={bus._id}>

                                <h3>{bus.busName}</h3>

                                <p>
                                    <strong>Bus Number:</strong> {bus.busNumber}
                                </p>

                                {/* Route Details */}
                                <div className="route-details">

                                    <div>
                                        <small>FROM</small>
                                        <h4>{bus.startingPoint}</h4>
                                        <p>{bus.departureTime}</p>
                                    </div>

                                    <span>→</span>

                                    <div>
                                        <small>TO</small>
                                        <h4>{bus.destination}</h4>
                                        <p>{bus.arrivalTime}</p>
                                    </div>

                                </div>

                                {/* Complete Bus Route */}
                                <div className="bus-stops">

                                    <h4>
                                        Bus Route & Intermediate Stops
                                    </h4>

                                    <div className="stops-list">

                                        {[
                                            bus.startingPoint,
                                            ...(bus.stops || []),
                                            bus.destination
                                        ].map((stop, index) => {

                                            const isSearchStart =
                                                stop.trim().toLowerCase() ===
                                                startingPoint.trim().toLowerCase();

                                            const isSearchDestination =
                                                stop.trim().toLowerCase() ===
                                                destination.trim().toLowerCase();

                                            return (
                                                <React.Fragment key={index}>

                                                    {index > 0 && (
                                                        <span className="stop-arrow">
                                                            →
                                                        </span>
                                                    )}

                                                    <span
                                                        className={`stop-place ${
                                                            isSearchStart
                                                                ? "searched-start"
                                                                : isSearchDestination
                                                                ? "searched-destination"
                                                                : ""
                                                        }`}
                                                    >
                                                        {stop}
                                                    </span>

                                                </React.Fragment>
                                            );
                                        })}

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </section>

            {/* About Section */}
            <section className="about-section" id="about">

                <div className="about-container">

                    <div className="about-intro">

                        <p className="small-heading">
                            GET TO KNOW US
                        </p>

                        <h2>About Smart Bus Tracker</h2>

                        <p className="about-description">
                            Making everyday bus travel easier, smarter
                            and more convenient.
                        </p>

                        <p className="about-main-text">
                            Smart Bus Tracker is a web-based platform
                            designed to help passengers find bus routes
                            and timings across Mangaluru. Instead of
                            struggling to find route information,
                            passengers can simply enter their starting
                            point and destination to discover available
                            buses, view intermediate stops and check
                            departure and arrival timings.
                        </p>

                    </div>

                    <div className="about-features">

                        <div className="about-feature-card">
                            <div className="about-icon">🔎</div>
                            <h3>Easy Bus Search</h3>
                            <p>
                                Search for available buses by entering
                                your starting point and destination.
                            </p>
                        </div>

                        <div className="about-feature-card">
                            <div className="about-icon">🗺️</div>
                            <h3>Route Information</h3>
                            <p>
                                Explore bus routes and view the
                                intermediate stops along the journey.
                            </p>
                        </div>

                        <div className="about-feature-card">
                            <div className="about-icon">🕒</div>
                            <h3>Bus Timings</h3>
                            <p>
                                Check available bus departure and
                                arrival timings for your journey.
                            </p>
                        </div>

                        <div className="about-feature-card">
                            <div className="about-icon">📍</div>
                            <h3>Mangaluru Routes</h3>
                            <p>
                                Find useful bus route information
                                for travelling around Mangaluru.
                            </p>
                        </div>

                    </div>

                    <div className="about-bottom">

                        <h3>Making Every Journey Simpler.</h3>

                        <p>
                            Smart Bus Tracker — Your journey,
                            our priority.
                        </p>

                    </div>

                </div>

            </section>

            {/* Footer */}
            <footer className="footer">

                <p>
                    © 2026 Smart Bus Tracker. All rights reserved.
                </p>

            </footer>

        </div>
    );
}

export default App;
