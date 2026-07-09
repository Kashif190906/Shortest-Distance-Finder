// OptiRoute AI Backend - Express Service
const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Serve static files from frontend directory
const path = require("path");
app.use(express.static(path.join(__dirname, "../frontend")));

// ----------------------------------------------------
// 0. Root Route - Serve Frontend
// ----------------------------------------------------
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ----------------------------------------------------
// 1. Health Check Endpoint
// ----------------------------------------------------
app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", service: "OptiRoute Solver", timestamp: new Date() });
});

// ----------------------------------------------------
// 2. Custom Graph Solver (Dijkstra's & Bellman-Ford)
// ----------------------------------------------------
app.post("/api/solve-graph", (req, res) => {
    const { graph, startId, endId, algorithm } = req.body;

    if (!graph || startId === undefined || endId === undefined) {
        return res.status(400).json({ error: "Missing parameter details: graph, startId, or endId." });
    }

    const t0 = performance.now();
    let result;

    if (algorithm === "bellman") {
        result = solveBellmanFord(graph, parseInt(startId), parseInt(endId));
    } else {
        // Default to Dijkstra
        result = solveDijkstra(graph, parseInt(startId), parseInt(endId));
    }

    const t1 = performance.now();
    const timeTakenMs = t1 - t0;

    if (result.error) {
        return res.status(400).json({ error: result.error });
    }

    return res.json({
        path: result.path,
        totalDistance: result.distance,
        nodesEvaluated: result.nodesEvaluated,
        timeTakenMs: parseFloat(timeTakenMs.toFixed(3))
    });
});

// Dijkstra implementation in JS
function solveDijkstra(graph, startId, endId) {
    const distances = {};
    const previous = {};
    const visited = new Set();
    const nodes = graph.nodes;
    const edges = graph.edges;
    let nodesEvaluated = 0;

    // Initialize
    nodes.forEach(node => {
        distances[node.id] = Infinity;
        previous[node.id] = null;
    });
    distances[startId] = 0;

    // Build Adjacency List (Undirected Graph)
    const adj = {};
    nodes.forEach(n => adj[n.id] = []);
    edges.forEach(edge => {
        adj[edge.from].push({ node: edge.to, weight: edge.weight });
        adj[edge.to].push({ node: edge.from, weight: edge.weight });
    });

    const queue = [{ id: startId, dist: 0 }];

    while (queue.length > 0) {
        // Simple Priority Queue dequeue by distance
        queue.sort((a, b) => a.dist - b.dist);
        const current = queue.shift();

        if (visited.has(current.id)) continue;
        visited.add(current.id);
        nodesEvaluated++;

        if (current.id === endId) break;

        const neighbors = adj[current.id] || [];
        for (const neighbor of neighbors) {
            if (visited.has(neighbor.node)) continue;

            const alt = distances[current.id] + neighbor.weight;
            if (alt < distances[neighbor.node]) {
                distances[neighbor.node] = alt;
                previous[neighbor.node] = current.id;
                queue.push({ id: neighbor.node, dist: alt });
            }
        }
    }

    if (distances[endId] === Infinity) {
        return { error: "No path exists between target nodes." };
    }

    // Build Path
    const path = [];
    let curr = endId;
    while (curr !== null) {
        path.push(curr);
        curr = previous[curr];
    }
    path.reverse();

    return {
        path,
        distance: distances[endId],
        nodesEvaluated
    };
}

// Bellman Ford Implementation (checks for negative loops)
function solveBellmanFord(graph, startId, endId) {
    const distances = {};
    const previous = {};
    const nodes = graph.nodes;
    const edges = graph.edges;
    let nodesEvaluated = 0;

    nodes.forEach(node => {
        distances[node.id] = Infinity;
        previous[node.id] = null;
    });
    distances[startId] = 0;

    const V = nodes.length;

    // Relax all edges V-1 times
    for (let step = 0; step < V - 1; step++) {
        let changed = false;
        for (const edge of edges) {
            // Check both directions (undirected graph representation)
            const directions = [
                { u: edge.from, v: edge.to },
                { u: edge.to, v: edge.from }
            ];

            for (const { u, v } of directions) {
                if (distances[u] !== Infinity && distances[u] + edge.weight < distances[v]) {
                    distances[v] = distances[u] + edge.weight;
                    previous[v] = u;
                    nodesEvaluated++;
                    changed = true;
                }
            }
        }
        if (!changed) break; // Optimization
    }

    // Check for negative weight cycles
    for (const edge of edges) {
        const directions = [
            { u: edge.from, v: edge.to },
            { u: edge.to, v: edge.from }
        ];

        for (const { u, v } of directions) {
            if (distances[u] !== Infinity && distances[u] + edge.weight < distances[v]) {
                return { error: "Graph contains a negative weight cycle!" };
            }
        }
    }

    if (distances[endId] === Infinity) {
        return { error: "No path exists between target nodes." };
    }

    // Build Path
    const path = [];
    let curr = endId;
    while (curr !== null) {
        path.push(curr);
        curr = previous[curr];
    }
    path.reverse();

    return {
        path,
        distance: distances[endId],
        nodesEvaluated
    };
}

// ----------------------------------------------------
// 3. Real-World Route Proxy / Solver
// ----------------------------------------------------
app.post("/api/route", async (req, res) => {
    const { source, destination, mode, googleApiKey } = req.body;

    if (!source || !destination) {
        return res.status(400).json({ error: "Source and destination query addresses are required." });
    }

    // Determine key to use (request body or environment variable)
    const apiKey = googleApiKey || process.env.GOOGLE_MAPS_API_KEY;
    const travelMode = mode || "driving";

    if (apiKey) {
        // --- GOOGLE MAPS API WORKFLOW ---
        try {
            console.log("Calling Google Maps API routing...");
            
            // Step 1: Call Google Geocoding for Source
            const geocodeSourceUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(source)}&key=${apiKey}`;
            const sourceGeocodeRes = await axios.get(geocodeSourceUrl);
            
            if (sourceGeocodeRes.data.status !== "OK") {
                return res.status(400).json({ error: `Google Geocoding failed for Source: ${sourceGeocodeRes.data.status}` });
            }

            const startCoords = sourceGeocodeRes.data.results[0].geometry.location;

            // Step 2: Call Google Geocoding for Destination
            const geocodeDestUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(destination)}&key=${apiKey}`;
            const destGeocodeRes = await axios.get(geocodeDestUrl);
            
            if (destGeocodeRes.data.status !== "OK") {
                return res.status(400).json({ error: `Google Geocoding failed for Destination: ${destGeocodeRes.data.status}` });
            }

            const endCoords = destGeocodeRes.data.results[0].geometry.location;

            // Step 3: Call Directions API
            const directionsMode = travelMode === "bicycling" ? "bicycling" : travelMode === "walking" ? "walking" : "driving";
            const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${startCoords.lat},${startCoords.lng}&destination=${endCoords.lat},${endCoords.lng}&mode=${directionsMode}&key=${apiKey}`;
            
            const directionsRes = await axios.get(directionsUrl);
            
            if (directionsRes.data.status !== "OK") {
                return res.status(400).json({ error: `Google Directions failed: ${directionsRes.data.status}` });
            }

            const route = directionsRes.data.routes[0];
            const leg = route.legs[0];
            
            // Decode Google polyline to coordinates array for Leaflet drawing
            const pathPoints = decodePolyline(route.overview_polyline.points);

            return res.json({
                provider: "google",
                startCoords: { lat: startCoords.lat, lon: startCoords.lng },
                endCoords: { lat: endCoords.lat, lon: endCoords.lng },
                path: pathPoints,
                distanceKm: leg.distance.value / 1000,
                durationMin: leg.duration.value / 60
            });
            
        } catch (error) {
            console.error("Google API proxy error:", error.message);
            return res.status(502).json({ error: "External Google API communication failed. Falling back to open routing...", details: error.message });
        }
    } else {
        // --- OPEN STREET MAP / OSRM ROUTING FALLBACK ---
        console.log("No Google key configured. Running free OpenStreetMap/OSRM geocoder proxy...");
        try {
            // Geocode Source
            const srcUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(source)}&limit=1`;
            const srcRes = await axios.get(srcUrl, { headers: { "User-Agent": "OptiRouteService" } });
            
            if (srcRes.data.length === 0) {
                return res.status(400).json({ error: `Could not locate address: ${source}` });
            }
            
            const startCoords = {
                lat: parseFloat(srcRes.data[0].lat),
                lon: parseFloat(srcRes.data[0].lon)
            };

            // Geocode Destination
            const destUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(destination)}&limit=1`;
            const destRes = await axios.get(destUrl, { headers: { "User-Agent": "OptiRouteService" } });
            
            if (destRes.data.length === 0) {
                return res.status(400).json({ error: `Could not locate address: ${destination}` });
            }
            
            const endCoords = {
                lat: parseFloat(destRes.data[0].lat),
                lon: parseFloat(destRes.data[0].lon)
            };

            // Call OSRM
            const osrmMode = travelMode === "walking" ? "foot" : "car";
            const osrmUrl = `https://router.project-osrm.org/route/v1/${osrmMode}/${startCoords.lon},${startCoords.lat};${endCoords.lon},${endCoords.lat}?overview=full&geometries=geojson`;
            
            const osrmRes = await axios.get(osrmUrl);
            
            if (osrmRes.data.code !== "Ok") {
                return res.status(400).json({ error: "OSRM Route compilation failed." });
            }

            const route = osrmRes.data.routes[0];
            // Convert GeoJSON coords [lon, lat] to Leaflet-friendly [lat, lon]
            const pathPoints = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);

            return res.json({
                provider: "leaflet-osrm",
                startCoords,
                endCoords,
                path: pathPoints,
                distanceKm: route.distance / 1000,
                durationMin: route.duration / 60
            });

        } catch (error) {
            console.error("OSRM proxy error:", error.message);
            return res.status(502).json({ error: "Routing services currently unavailable.", details: error.message });
        }
    }
});

// Helper: Decode Google Maps encoded Polyline string into [lat, lng] array
function decodePolyline(encoded) {
    let points = [];
    let index = 0, len = encoded.length;
    let lat = 0, lng = 0;

    while (index < len) {
        let b, shift = 0, result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lat += dlat;

        shift = 0;
        result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lng += dlng;

        points.push([lat / 1e5, lng / 1e5]);
    }
    return points;
}

// Start Server
app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`OptiRoute AI Service running live at http://localhost:${PORT}`);
    console.log(`Graph calculations and Routing Proxy fully ready.`);
    console.log(`====================================================`);
});
