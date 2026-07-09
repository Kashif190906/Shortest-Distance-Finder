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

Want to deploy your app and share it with the world? We've got you covered!

### ⚡ Quick Deploy (5 Minutes)

**Option 1: Automated Script (Easiest)**
```bash
.\deploy-cli.bat
```

**Option 2: Manual Deployment**
See **[START_HERE.md](START_HERE.md)** for step-by-step instructions.

### 📚 Deployment Resources

| Guide | Use Case |
|-------|----------|
| **[START_HERE.md](START_HERE.md)** | 👈 Start here! Quick overview |
| **[DEPLOY_NOW.md](DEPLOY_NOW.md)** | Fast deployment guide (5 min) |
| **[deploy-render-cli.md](deploy-render-cli.md)** | Complete CLI deployment guide |
| **[CLI-COMMANDS.md](CLI-COMMANDS.md)** | Command reference cheat sheet |

### 🛠️ Deployment Scripts

| Script | Purpose |
|--------|---------|
| `deploy-cli.bat` | Automated full deployment |
| `update-backend-url.bat` | Update frontend after backend deploys |
| `verify-deployment.bat` | Test your deployed application |

### Live Demo
After deployment, your app will be live at:
- **Backend API**: `https://optiroute-backend-xxxx.onrender.com`
- **Frontend App**: `https://optiroute-frontend-xxxx.onrender.com`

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
