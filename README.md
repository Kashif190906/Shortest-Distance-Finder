# OptiRoute AI - Shortest Distance Finder

OptiRoute AI is a comprehensive full-stack application designed to find and visualize the shortest path in networks and real-world geographical coordinates.

The project features a **cyberpunk dark theme dashboard**, animated canvas particle networks, a customizable graph visualizer, and a real-world map router supporting both Leaflet and Google Maps API.

---

## Project Structure

```text
shortest-distance-finder/
├── frontend/
│   ├── index.html   # Main Dashboard interface
│   ├── style.css    # Premium CSS styles, dark-mode overlays, glassmorphic cards
│   └── app.js       # Core particle physics, graph operations, Dijkstra simulator
├── backend/
│   ├── .env         # Env configuration for API Keys
│   ├── package.json # Node dependencies manifest
│   └── server.js    # Express endpoints, geocoding proxies, Dijkstra calculations
└── README.md        # Operations manual
```

---

## Features

1. **Interactive Network Visualizer**:
   - Left-click to create custom nodes.
   - Click and drag between nodes to establish a weighted link.
   - Double-click a link weight badge to update the distance/cost value.
   - Choose between **Dijkstra's**, **A***, and **Bellman-Ford** algorithms.
   - Watch step-by-step visualizations of paths being scanned with glowing overlays.

2. **Real-World Map Router**:
   - Geocode addresses immediately using OpenStreetMap's Nominatim.
   - Plot shortest path paths on a custom-filtered dark Leaflet map layer.
   - Toggle **Google Maps API** support: Inputs source/destination queries and returns the precise driving route.

3. **Independent Full-Stack Design**:
   - **Frontend** works out-of-the-box in standalone client-side demo mode. No dependencies or API keys required.
   - **Backend** runs a Node.js Express server to handle complex priority queue computations, Dijkstra solvers, geocoding queries, and API proxy routing.

---

## 🚀 Quick Start

### Local Development

#### Step 1: Run the Frontend
1. Open the project folder in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if you don't have it.
3. Right-click `frontend/index.html` and select **Open with Live Server**.
4. The page will load immediately. In the top right corner, the status indicator will read `Backend: Offline (Demo Mode)` (which is perfectly normal since we haven't started the server yet!). The interactive visualizer is fully functional client-side.

#### Step 2: Start the Backend (Optional)
1. Open the integrated terminal in VS Code (`Ctrl + \``).
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. The console will print `OptiRoute AI Service running live at http://localhost:5000`.
6. Refresh the frontend browser tab. The status indicator will transition to a pulsing green circle reading `Backend: Connected (Live Solver)`. The frontend is now communicating with your backend API!

---

## 🌐 Deploy to Production

### ⚡ Quick Deploy to Render (5 Minutes)

Your code is ready! Follow **[DEPLOY.md](DEPLOY.md)** for step-by-step instructions.

**Quick Steps:**
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Blueprint"
3. Connect repository: `Kashif190906/Shortest-Distance-Finder`
4. Click "Apply" (Render reads `render.yaml` automatically)
5. Wait 5-10 minutes for deployment

**After Backend Deploys:**
1. Update `frontend/app.js` with your backend URL
2. Deploy frontend as Static Site on Render

See **[DEPLOY.md](DEPLOY.md)** for detailed instructions.

### 🔗 Repository
- **GitHub**: https://github.com/Kashif190906/Shortest-Distance-Finder
- **Branch**: main

---

## Configuring Google Maps API

To test Google Maps routing queries:
1. Open `backend/.env`.
2. Locate the line:
   ```env
   GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY_HERE
   ```
3. Replace the placeholder with your active Google Maps API Key and restart the server.
4. Alternatively, you can input your key directly into the sidebar in the frontend.
5. Under **Map Provider API**, select **Google Maps API**. Under **Travel Mode**, choose between Driving, Walking, or Bicycling, then click **Find Shortest Route**.
