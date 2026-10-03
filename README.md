# OptiRoute AI - Shortest Distance Finder

OptiRoute AI is a comprehensive full-stack application designed to find and visualize the shortest path in networks and real-world geographical coordinates.

The project features a **cyberpunk dark theme dashboard**, animated canvas particle networks, a customizable graph visualizer (Dijkstra, A*, Bellman-Ford), and a real-world map router supporting both Leaflet (OpenStreetMap) and Google Maps API.

---

## ⚡ GitHub Pages Live Deployment (Zero Setup)

The application is structured so that `index.html`, `style.css`, and `app.js` sit directly in the **root directory**. It features a 100% client-side pathfinding visualizer and OpenStreetMap route engine, allowing it to be hosted on **GitHub Pages** instantly with no backend required!

### How to Enable GitHub Pages (1-Minute Setup):
1. Go to your GitHub Repository: [https://github.com/Kashif190906/Shortest-Distance-Finder](https://github.com/Kashif190906/Shortest-Distance-Finder)
2. Click on **Settings** → **Pages** (in the left sidebar).
3. Under **Build and deployment** → **Source**, select **GitHub Actions** (or select **Deploy from a branch** → `main` → `/ (root)`).
4. Save settings. Your live site will automatically deploy at:
   `https://kashif190906.github.io/Shortest-Distance-Finder/`

---

## Project Structure

```text
Shortest-Distance-Finder/
├── index.html         # Main Entrypoint (GitHub Pages root)
├── style.css          # Glassmorphism & Cyberpunk dark styles
├── app.js             # Client-side Dijkstra engine & Leaflet map router
├── .github/
│   └── workflows/
│       └── deploy.yml # Automated GitHub Actions deployment workflow
├── backend/           # (Optional) Node.js Express server service
│   ├── server.js
│   ├── package.json
│   └── .env
└── README.md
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
   - Toggle **Google Maps API** support: Inputs source/destination queries directly in the UI.

3. **Hybrid Architecture**:
   - **Standalone Frontend**: Fully functional directly on GitHub Pages.
   - **Optional Express Backend**: Located in `/backend` for running custom API proxy server instances.

---

## Configuring Google Maps API (Optional)

To use Google Maps API directly in the web app:
1. Select **Google Maps API** under **Map Provider API** in the sidebar.
2. Enter your API Key directly in the sidebar field (or configure `backend/.env`).
3. Under **Travel Mode**, choose between Driving, Walking, or Bicycling, then click **Find Shortest Route**.
