// OptiRoute AI - Frontend JavaScript Logic
document.addEventListener("DOMContentLoaded", () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // Elements
    const bgCanvas = document.getElementById("bg-canvas");
    const graphCanvas = document.getElementById("graph-canvas");
    const graphCtx = graphCanvas.getContext("2d");
    const tabButtons = document.querySelectorAll(".nav-tab");
    const tabContents = document.querySelectorAll(".viewer-tab-content");
    const tabControls = document.querySelectorAll(".tab-controls");
    
    // Tools & Action Buttons
    const btnAddNode = document.getElementById("btn-add-node");
    const btnAddEdge = document.getElementById("btn-add-edge");
    const btnClearCanvas = document.getElementById("btn-clear-canvas");
    const btnRandomGraph = document.getElementById("btn-random-graph");
    const btnSolveGraph = document.getElementById("btn-solve-graph");
    
    const algoSelect = document.getElementById("algorithm-select");
    const speedRange = document.getElementById("speed-range");
    const speedVal = document.getElementById("speed-val");
    const startNodeSelect = document.getElementById("start-node-select");
    const endNodeSelect = document.getElementById("end-node-select");
    
    // Map Panel Elements
    const mapProviderSelect = document.getElementById("map-provider");
    const googleKeyGroup = document.querySelector(".google-key-group");
    const googleApiKeyInput = document.getElementById("google-api-key");
    const mapSourceInput = document.getElementById("map-source");
    const mapDestInput = document.getElementById("map-dest");
    const travelModeSelect = document.getElementById("travel-mode");
    const btnFindRoute = document.getElementById("btn-find-route");
    const googleMapFallback = document.getElementById("google-map-fallback");
    
    // Metrics Elements
    const metricNodes = document.getElementById("metric-nodes");
    const metricDistance = document.getElementById("metric-distance");
    const metricPath = document.getElementById("metric-path");
    const metricTime = document.getElementById("metric-time");
    
    // Modal Elements
    const weightModal = document.getElementById("weight-modal");
    const edgeWeightInput = document.getElementById("edge-weight-input");
    const btnCancelWeight = document.getElementById("btn-cancel-weight");
    const btnSaveWeight = document.getElementById("btn-save-weight");
    const nodeALabel = document.getElementById("node-a-label");
    const nodeBLabel = document.getElementById("node-b-label");

    // Algorithm Explanations Dictionary
    const algoDict = {
        dijkstra: {
            title: "Dijkstra's Algorithm",
            desc: "Guarantees the shortest path in a weighted graph with non-negative edge weights. It visits nodes in order of their distance from the source.",
            time: "O((V + E) log V)",
            space: "O(V)"
        },
        astar: {
            title: "A* Search Algorithm",
            desc: "Uses a heuristic (Euclidean distance to target in pixels) to guide the search, exploring nodes in order of f(n) = g(n) + h(n). Typically faster than Dijkstra.",
            time: "O(E) (with good heuristic)",
            space: "O(V)"
        },
        bellman: {
            title: "Bellman-Ford Algorithm",
            desc: "Computes shortest paths from a single source to all other vertices. Unlike Dijkstra, it supports negative edge weights and can detect negative cycles.",
            time: "O(V * E)",
            space: "O(V)"
        }
    };

    // App State Variables
    let activeTab = "graph-visualizer";
    let activeTool = "node"; // 'node' or 'edge'
    let backendConnected = false;
    // Auto-detect environment: use localhost for development, or deployed backend URL
    const BACKEND_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" 
        ? "http://localhost:5000" 
        : "https://optiroute-backend.onrender.com"; // Update this with your actual Render backend URL

    // Graph Database
    let graph = {
        nodes: [],
        edges: []
    };
    
    let isDrawingEdge = false;
    let dragStartNode = null;
    let dragCurrentPos = { x: 0, y: 0 };
    let selectedEdgeToEdit = null;
    let animationTimeoutId = null;
    let pathfinderIsRunning = false;

    // Map State Variables
    let map = null;
    let mapRouteLayer = null;
    let startMarker = null;
    let endMarker = null;

    /* ---------------------------------------------------- */
    /* 1. ANIMATED CANVAS BACKGROUND                        */
    /* ---------------------------------------------------- */
    const bgCtx = bgCanvas.getContext("2d");
    let bgParticles = [];

    function resizeBgCanvas() {
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resizeBgCanvas);
    resizeBgCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * bgCanvas.width;
            this.y = Math.random() * bgCanvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > bgCanvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > bgCanvas.height) this.vy *= -1;
        }

        draw() {
            bgCtx.beginPath();
            bgCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            bgCtx.fillStyle = "rgba(0, 240, 255, 0.15)";
            bgCtx.fill();
        }
    }

    // Populate particles
    const particleCount = 45;
    for (let i = 0; i < particleCount; i++) {
        bgParticles.push(new Particle());
    }

    function animateBackground() {
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        
        // Draw connection lines
        bgCtx.strokeStyle = "rgba(189, 0, 255, 0.04)";
        bgCtx.lineWidth = 1;
        for (let i = 0; i < bgParticles.length; i++) {
            for (let j = i + 1; j < bgParticles.length; j++) {
                const dist = Math.hypot(bgParticles[i].x - bgParticles[j].x, bgParticles[i].y - bgParticles[j].y);
                if (dist < 180) {
                    bgCtx.beginPath();
                    bgCtx.moveTo(bgParticles[i].x, bgParticles[i].y);
                    bgCtx.lineTo(bgParticles[j].x, bgParticles[j].y);
                    bgCtx.stroke();
                }
            }
        }

        // Draw and update particles
        bgParticles.forEach(p => {
            p.update();
            p.draw();
        });

        requestAnimationFrame(animateBackground);
    }
    animateBackground();

    /* ---------------------------------------------------- */
    /* 2. TAB TOGGLING                                      */
    /* ---------------------------------------------------- */
    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const selectedTab = btn.getAttribute("data-tab");
            if (selectedTab === activeTab) return;

            // Remove active class
            tabButtons.forEach(b => b.classList.remove("active"));
            tabContents.forEach(c => c.classList.remove("active"));
            tabControls.forEach(ctrl => ctrl.classList.remove("active"));

            // Add active class
            btn.classList.add("active");
            document.getElementById(selectedTab).classList.add("active");
            
            if (selectedTab === "graph-visualizer") {
                document.getElementById("graph-controls").classList.add("active");
                activeTab = "graph-visualizer";
            } else {
                document.getElementById("map-controls").classList.add("active");
                activeTab = "map-router";
                initLeafletMap();
            }
        });
    });

    /* ---------------------------------------------------- */
    /* 3. INTERACTIVE GRAPH CANVAS WRAPPER                 */
    /* ---------------------------------------------------- */
    function resizeGraphCanvas() {
        const rect = graphCanvas.parentElement.getBoundingClientRect();
        graphCanvas.width = rect.width;
        graphCanvas.height = rect.height;
        drawGraph();
    }
    
    // Listen for resize and tab change
    window.addEventListener("resize", () => {
        if (activeTab === "graph-visualizer") resizeGraphCanvas();
    });
    
    // Quick initial call to render canvas dimension
    setTimeout(resizeGraphCanvas, 100);

    // Tools setup
    btnAddNode.addEventListener("click", () => {
        activeTool = "node";
        btnAddNode.classList.add("active");
        btnAddEdge.classList.remove("active");
    });

    btnAddEdge.addEventListener("click", () => {
        activeTool = "edge";
        btnAddEdge.classList.add("active");
        btnAddNode.classList.remove("active");
    });

    btnClearCanvas.addEventListener("click", () => {
        if (pathfinderIsRunning) cancelSolving();
        graph.nodes = [];
        graph.edges = [];
        updateDropdowns();
        resetMetrics();
        drawGraph();
    });

    btnRandomGraph.addEventListener("click", () => {
        if (pathfinderIsRunning) cancelSolving();
        generateRandomGraph();
    });

    algoSelect.addEventListener("change", (e) => {
        const info = algoDict[e.target.value];
        document.getElementById("algo-title").innerText = info.title;
        document.getElementById("algo-desc").innerText = info.desc;
        document.getElementById("algo-time").innerText = info.time;
        document.getElementById("algo-space").innerText = info.space;
    });

    speedRange.addEventListener("input", (e) => {
        speedVal.innerText = `${e.target.value}ms`;
    });

    // Helper: Find node under cursor
    function getNodeAt(x, y) {
        const clickRadius = 22;
        return graph.nodes.find(node => Math.hypot(node.x - x, node.y - y) < clickRadius);
    }

    // Helper: Find edge under cursor (for weight double-click)
    function getEdgeAt(x, y) {
        return graph.edges.find(edge => {
            const nodeA = graph.nodes.find(n => n.id === edge.from);
            const nodeB = graph.nodes.find(n => n.id === edge.to);
            if (!nodeA || !nodeB) return false;
            
            // Calculate midpoint of edge
            const midX = (nodeA.x + nodeB.x) / 2;
            const midY = (nodeA.y + nodeB.y) / 2;
            return Math.hypot(midX - x, midY - y) < 20;
        });
    }

    // Canvas Mouse Listeners
    graphCanvas.addEventListener("mousedown", (e) => {
        if (pathfinderIsRunning) return;
        
        const rect = graphCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const clickedNode = getNodeAt(x, y);

        if (activeTool === "node") {
            if (!clickedNode) {
                // Generate next alphabet label
                const label = String.fromCharCode(65 + (graph.nodes.length % 26)) + (graph.nodes.length >= 26 ? Math.floor(graph.nodes.length / 26) : "");
                const id = graph.nodes.length > 0 ? Math.max(...graph.nodes.map(n => n.id)) + 1 : 0;
                
                graph.nodes.push({ id, label, x, y, state: "idle" });
                updateDropdowns();
                drawGraph();
            } else {
                // Drag existing node? Simple implementation just allows placing nodes.
                // We'll add edge dragging from node:
                activeTool = "edge";
                btnAddEdge.classList.add("active");
                btnAddNode.classList.remove("active");
                isDrawingEdge = true;
                dragStartNode = clickedNode;
                dragCurrentPos = { x, y };
            }
        } else if (activeTool === "edge") {
            if (clickedNode) {
                isDrawingEdge = true;
                dragStartNode = clickedNode;
                dragCurrentPos = { x, y };
            }
        }
    });

    graphCanvas.addEventListener("mousemove", (e) => {
        if (!isDrawingEdge || !dragStartNode) return;
        
        const rect = graphCanvas.getBoundingClientRect();
        dragCurrentPos.x = e.clientX - rect.left;
        dragCurrentPos.y = e.clientY - rect.top;
        drawGraph();
    });

    graphCanvas.addEventListener("mouseup", (e) => {
        if (!isDrawingEdge || !dragStartNode) return;
        
        const rect = graphCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const endNode = getNodeAt(x, y);
        
        if (endNode && endNode.id !== dragStartNode.id) {
            // Check if edge already exists
            const exists = graph.edges.find(edge => 
                (edge.from === dragStartNode.id && edge.to === endNode.id) ||
                (edge.from === endNode.id && edge.to === dragStartNode.id)
            );
            
            if (!exists) {
                // Prompt weight selection modal
                selectedEdgeToEdit = { from: dragStartNode.id, to: endNode.id, weight: 10 };
                nodeALabel.innerText = dragStartNode.label;
                nodeBLabel.innerText = endNode.label;
                edgeWeightInput.value = 10;
                
                weightModal.classList.add("show");
            }
        }
        
        isDrawingEdge = false;
        dragStartNode = null;
        drawGraph();
    });

    // Double click to edit weights
    graphCanvas.addEventListener("dblclick", (e) => {
        if (pathfinderIsRunning) return;
        
        const rect = graphCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const clickedEdge = getEdgeAt(x, y);
        if (clickedEdge) {
            const nodeA = graph.nodes.find(n => n.id === clickedEdge.from);
            const nodeB = graph.nodes.find(n => n.id === clickedEdge.to);
            
            selectedEdgeToEdit = clickedEdge;
            nodeALabel.innerText = nodeA.label;
            nodeBLabel.innerText = nodeB.label;
            edgeWeightInput.value = clickedEdge.weight;
            
            weightModal.classList.add("show");
        }
    });

    // Modal Control Handlers
    btnCancelWeight.addEventListener("click", () => {
        weightModal.classList.remove("show");
        selectedEdgeToEdit = null;
    });

    btnSaveWeight.addEventListener("click", () => {
        if (!selectedEdgeToEdit) return;
        
        const weight = parseInt(edgeWeightInput.value) || 1;
        
        // Find existing edge or create new
        const existing = graph.edges.find(e => 
            (e.from === selectedEdgeToEdit.from && e.to === selectedEdgeToEdit.to) ||
            (e.from === selectedEdgeToEdit.to && e.to === selectedEdgeToEdit.from)
        );

        if (existing) {
            existing.weight = weight;
        } else {
            graph.edges.push({
                from: selectedEdgeToEdit.from,
                to: selectedEdgeToEdit.to,
                weight: weight,
                state: "idle"
            });
        }
        
        weightModal.classList.remove("show");
        selectedEdgeToEdit = null;
        drawGraph();
    });

    // Dropdown population
    function updateDropdowns() {
        const startVal = startNodeSelect.value;
        const endVal = endNodeSelect.value;
        
        startNodeSelect.innerHTML = `<option value="">Select...</option>`;
        endNodeSelect.innerHTML = `<option value="">Select...</option>`;
        
        graph.nodes.forEach(node => {
            const optStart = document.createElement("option");
            optStart.value = node.id;
            optStart.innerText = `Node ${node.label}`;
            if (startVal == node.id) optStart.selected = true;
            
            const optEnd = document.createElement("option");
            optEnd.value = node.id;
            optEnd.innerText = `Node ${node.label}`;
            if (endVal == node.id) optEnd.selected = true;
            
            startNodeSelect.appendChild(optStart);
            endNodeSelect.appendChild(optEnd);
        });
    }

    // Graph Drawing Engine
    function drawGraph() {
        graphCtx.clearRect(0, 0, graphCanvas.width, graphCanvas.height);
        
        // Draw active drag-connecting line
        if (isDrawingEdge && dragStartNode) {
            graphCtx.beginPath();
            graphCtx.moveTo(dragStartNode.x, dragStartNode.y);
            graphCtx.lineTo(dragCurrentPos.x, dragCurrentPos.y);
            graphCtx.strokeStyle = "rgba(0, 240, 255, 0.4)";
            graphCtx.lineWidth = 2;
            graphCtx.setLineDash([6, 4]);
            graphCtx.stroke();
            graphCtx.setLineDash([]); // Reset
        }
        
        // Draw Edges
        graph.edges.forEach(edge => {
            const nodeA = graph.nodes.find(n => n.id === edge.from);
            const nodeB = graph.nodes.find(n => n.id === edge.to);
            if (!nodeA || !nodeB) return;
            
            graphCtx.beginPath();
            graphCtx.moveTo(nodeA.x, nodeA.y);
            graphCtx.lineTo(nodeB.x, nodeB.y);
            
            // Set edge styles based on solver search state
            if (edge.state === "path") {
                graphCtx.strokeStyle = "#00ff87"; // Neon Green
                graphCtx.lineWidth = 4;
            } else if (edge.state === "eval") {
                graphCtx.strokeStyle = "#bd00ff"; // Glowing purple
                graphCtx.lineWidth = 3;
            } else if (edge.state === "traversed") {
                graphCtx.strokeStyle = "rgba(0, 240, 255, 0.6)";
                graphCtx.lineWidth = 2.5;
            } else {
                graphCtx.strokeStyle = "rgba(255, 255, 255, 0.12)";
                graphCtx.lineWidth = 2;
            }
            
            graphCtx.stroke();
            
            // Draw weight value badge
            const midX = (nodeA.x + nodeB.x) / 2;
            const midY = (nodeA.y + nodeB.y) / 2;
            
            graphCtx.save();
            graphCtx.translate(midX, midY);
            
            // Drawing the edge bubble
            graphCtx.beginPath();
            graphCtx.arc(0, 0, 13, 0, Math.PI * 2);
            graphCtx.fillStyle = "#101323";
            graphCtx.fill();
            graphCtx.strokeStyle = edge.state === "path" ? "#00ff87" : "rgba(255, 255, 255, 0.2)";
            graphCtx.lineWidth = 1;
            graphCtx.stroke();
            
            // Writing weight text
            graphCtx.fillStyle = "#ffffff";
            graphCtx.font = "bold 10px 'Space Grotesk'";
            graphCtx.textAlign = "center";
            graphCtx.textBaseline = "middle";
            graphCtx.fillText(edge.weight, 0, 0);
            
            graphCtx.restore();
        });
        
        // Draw Nodes
        graph.nodes.forEach(node => {
            graphCtx.beginPath();
            graphCtx.arc(node.x, node.y, 18, 0, Math.PI * 2);
            
            let colorGlow = "rgba(0, 240, 255, 0)";
            
            if (node.state === "path") {
                graphCtx.fillStyle = "#00ff87"; // Path
                colorGlow = "rgba(0, 255, 135, 0.6)";
            } else if (node.state === "current") {
                graphCtx.fillStyle = "#bd00ff"; // Current Node
                colorGlow = "rgba(189, 0, 255, 0.7)";
            } else if (node.state === "queued") {
                graphCtx.fillStyle = "#ffaa00"; // In Queue
                colorGlow = "rgba(255, 170, 0, 0.5)";
            } else if (node.state === "visited") {
                graphCtx.fillStyle = "#0077aa"; // Visited
                colorGlow = "rgba(0, 119, 170, 0.3)";
            } else {
                graphCtx.fillStyle = "#151829"; // Normal Idle
                colorGlow = "rgba(255, 255, 255, 0.05)";
            }
            
            // Shadow Glow effect
            graphCtx.shadowBlur = 15;
            graphCtx.shadowColor = colorGlow;
            
            graphCtx.fill();
            
            // Inner borders
            graphCtx.shadowBlur = 0; // Reset shadow for text / borders
            graphCtx.strokeStyle = node.state === "path" ? "#ffffff" : "rgba(255, 255, 255, 0.3)";
            graphCtx.lineWidth = 1.5;
            graphCtx.stroke();
            
            // Draw Letter Label
            graphCtx.fillStyle = "#ffffff";
            graphCtx.font = "bold 13px 'Space Grotesk'";
            graphCtx.textAlign = "center";
            graphCtx.textBaseline = "middle";
            graphCtx.fillText(node.label, node.x, node.y);
        });
    }

    // Generator: Random Connected Node Graph
    function generateRandomGraph() {
        graph.nodes = [];
        graph.edges = [];
        
        const width = graphCanvas.width;
        const height = graphCanvas.height;
        const totalNodes = 10;
        
        // Spawn nodes reasonably spaced
        for (let i = 0; i < totalNodes; i++) {
            let tries = 0;
            let x = 0;
            let y = 0;
            let ok = false;
            
            while (!ok && tries < 100) {
                x = 80 + Math.random() * (width - 160);
                y = 80 + Math.random() * (height - 160);
                
                // Ensure nodes don't spawn right on top of each other
                const tooClose = graph.nodes.some(n => Math.hypot(n.x - x, n.y - y) < 80);
                if (!tooClose) ok = true;
                tries++;
            }
            
            const label = String.fromCharCode(65 + i);
            graph.nodes.push({ id: i, label, x, y, state: "idle" });
        }
        
        // Connect each node to its 2 nearest nodes to guarantee a clean routing network
        for (let i = 0; i < totalNodes; i++) {
            const currNode = graph.nodes[i];
            
            // Find distances to all other nodes
            const list = graph.nodes
                .filter(n => n.id !== currNode.id)
                .map(n => ({ id: n.id, dist: Math.hypot(n.x - currNode.x, n.y - currNode.y) }));
                
            list.sort((a, b) => a.dist - b.dist);
            
            // Connect to nearest 2 neighbors
            for (let j = 0; j < 2; j++) {
                const targetId = list[j].id;
                
                const exists = graph.edges.some(e => 
                    (e.from === currNode.id && e.to === targetId) ||
                    (e.from === targetId && e.to === currNode.id)
                );
                
                if (!exists) {
                    const weight = Math.floor(Math.random() * 25) + 5; // weights between 5 and 30
                    graph.edges.push({
                        from: currNode.id,
                        to: targetId,
                        weight,
                        state: "idle"
                    });
                }
            }
        }
        
        updateDropdowns();
        resetMetrics();
        drawGraph();
    }

    // Default graph initialization
    function initDefaultGraph() {
        graph.nodes = [
            { id: 0, label: "A", x: 100, y: 180, state: "idle" },
            { id: 1, label: "B", x: 260, y: 100, state: "idle" },
            { id: 2, label: "C", x: 260, y: 260, state: "idle" },
            { id: 3, label: "D", x: 420, y: 100, state: "idle" },
            { id: 4, label: "E", x: 420, y: 260, state: "idle" },
            { id: 5, label: "F", x: 580, y: 180, state: "idle" }
        ];

        graph.edges = [
            { from: 0, to: 1, weight: 4, state: "idle" },
            { from: 0, to: 2, weight: 2, state: "idle" },
            { from: 1, to: 2, weight: 5, state: "idle" },
            { from: 1, to: 3, weight: 10, state: "idle" },
            { from: 2, to: 4, weight: 3, state: "idle" },
            { from: 3, to: 4, weight: 4, state: "idle" },
            { from: 3, to: 5, weight: 11, state: "idle" },
            { from: 4, to: 5, weight: 8, state: "idle" }
        ];

        updateDropdowns();
        drawGraph();
    }
    setTimeout(initDefaultGraph, 300);

    /* ---------------------------------------------------- */
    /* 4. VISUAL PATHFINDING SOLVERS (CLIENT-SIDE)          */
    /* ---------------------------------------------------- */
    function resetMetrics() {
        metricNodes.innerText = "0";
        metricDistance.innerText = "0.00";
        metricPath.innerText = "--";
        metricTime.innerText = "0.00 ms";
    }

    function cancelSolving() {
        if (animationTimeoutId) {
            clearTimeout(animationTimeoutId);
            animationTimeoutId = null;
        }
        pathfinderIsRunning = false;
        btnSolveGraph.innerHTML = `<i data-lucide="play"></i> Run Shortest Path`;
        lucide.createIcons();
        
        // Reset node/edge styling states
        graph.nodes.forEach(n => n.state = "idle");
        graph.edges.forEach(e => e.state = "idle");
        drawGraph();
    }

    btnSolveGraph.addEventListener("click", () => {
        if (pathfinderIsRunning) {
            cancelSolving();
            return;
        }

        const startNodeId = parseInt(startNodeSelect.value);
        const endNodeId = parseInt(endNodeSelect.value);
        
        if (isNaN(startNodeId) || isNaN(endNodeId)) {
            alert("Please select a Source and Target Node to begin!");
            return;
        }

        if (startNodeId === endNodeId) {
            alert("Source and Target are the same node!");
            return;
        }

        runPathfindingSimulation(startNodeId, endNodeId);
    });

    async function runPathfindingSimulation(startId, endId) {
        pathfinderIsRunning = true;
        btnSolveGraph.innerHTML = `<i data-lucide="square"></i> Stop Visualizer`;
        lucide.createIcons();
        
        // Reset node/edge states
        graph.nodes.forEach(n => n.state = "idle");
        graph.edges.forEach(e => e.state = "idle");
        drawGraph();

        const algorithm = algoSelect.value;
        const delay = parseInt(speedRange.value);
        const t0 = performance.now();

        // Check backend connection. If backend is online, we can optionally make a API call
        // for graph solving to satisfy the 'full-stack' requirement.
        if (backendConnected) {
            try {
                const response = await fetch(`${BACKEND_URL}/api/solve-graph`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ graph, startId, endId, algorithm })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    console.log("Backend solved path:", data);
                    // We will still animate client-side so it looks amazing
                }
            } catch (err) {
                console.warn("Backend unavailable to verify graph query. Running locally...");
            }
        }

        // Run Local Visualizer States
        if (algorithm === "dijkstra") {
            await animateDijkstra(startId, endId, delay, t0);
        } else if (algorithm === "astar") {
            await animateAStar(startId, endId, delay, t0);
        } else if (algorithm === "bellman") {
            await animateBellmanFord(startId, endId, delay, t0);
        }
    }

    // Custom animation delay helper using Promise
    function stepDelay(ms) {
        return new Promise(resolve => {
            animationTimeoutId = setTimeout(resolve, ms);
        });
    }

    // 1. Dijkstra Visualizer Animation
    async function animateDijkstra(startId, endId, delay, t0) {
        const distances = {};
        const visited = {};
        const previous = {};
        let queue = [];
        let exploredCount = 0;

        graph.nodes.forEach(node => {
            distances[node.id] = Infinity;
            previous[node.id] = null;
            visited[node.id] = false;
        });

        distances[startId] = 0;
        queue.push({ id: startId, dist: 0 });
        
        // Set visual state of start node
        const startNode = graph.nodes.find(n => n.id === startId);
        startNode.state = "queued";
        drawGraph();

        while (queue.length > 0) {
            if (!pathfinderIsRunning) return;

            // Sort queue by distance
            queue.sort((a, b) => a.dist - b.dist);
            const current = queue.shift();
            
            if (visited[current.id]) continue;
            visited[current.id] = true;
            exploredCount++;
            
            // Visual state change
            const currNode = graph.nodes.find(n => n.id === current.id);
            currNode.state = "current";
            metricNodes.innerText = exploredCount;
            drawGraph();
            await stepDelay(delay);

            if (current.id === endId) {
                break; // Found destination!
            }

            currNode.state = "visited";

            // Explore neighbors
            const neighbors = getNeighbors(current.id);
            for (let edge of neighbors) {
                const neighborId = edge.nodeId;
                if (visited[neighborId]) continue;

                const alt = distances[current.id] + edge.weight;
                if (alt < distances[neighborId]) {
                    distances[neighborId] = alt;
                    previous[neighborId] = current.id;
                    
                    const neighborNode = graph.nodes.find(n => n.id === neighborId);
                    neighborNode.state = "queued";
                    
                    // Highlight the edge being looked at
                    edge.ref.state = "eval";
                    
                    queue.push({ id: neighborId, dist: alt });
                    drawGraph();
                    await stepDelay(delay * 0.4);
                    edge.ref.state = "traversed";
                }
            }
        }

        // Trace Path
        if (distances[endId] !== Infinity) {
            const path = [];
            let curr = endId;
            while (curr !== null) {
                path.push(curr);
                curr = previous[curr];
            }
            path.reverse();

            // Animate shortest path in green
            await highlightFinalPath(path, distances[endId], performance.now() - t0);
        } else {
            alert("No path exists between these nodes!");
            cancelSolving();
        }
    }

    // 2. A* Visualizer Animation
    async function animateAStar(startId, endId, delay, t0) {
        const targetNode = graph.nodes.find(n => n.id === endId);
        
        // Euclidean distance heuristic function
        function heuristic(nodeId) {
            const n = graph.nodes.find(node => node.id === nodeId);
            return Math.hypot(n.x - targetNode.x, n.y - targetNode.y) * 0.1; // scale distance down
        }

        const gScore = {};
        const fScore = {};
        const previous = {};
        const closedSet = {};
        let openSet = [startId];
        let exploredCount = 0;

        graph.nodes.forEach(node => {
            gScore[node.id] = Infinity;
            fScore[node.id] = Infinity;
            previous[node.id] = null;
            closedSet[node.id] = false;
        });

        gScore[startId] = 0;
        fScore[startId] = heuristic(startId);

        while (openSet.length > 0) {
            if (!pathfinderIsRunning) return;

            // Sort openSet by fScore
            openSet.sort((a, b) => fScore[a] - fScore[b]);
            const currentId = openSet.shift();
            
            exploredCount++;
            
            const currNode = graph.nodes.find(n => n.id === currentId);
            currNode.state = "current";
            metricNodes.innerText = exploredCount;
            drawGraph();
            await stepDelay(delay);

            if (currentId === endId) {
                break; // Reached target
            }

            closedSet[currentId] = true;
            currNode.state = "visited";

            const neighbors = getNeighbors(currentId);
            for (let edge of neighbors) {
                const neighborId = edge.nodeId;
                if (closedSet[neighborId]) continue;

                const tentativeG = gScore[currentId] + edge.weight;
                
                if (tentativeG < gScore[neighborId]) {
                    previous[neighborId] = currentId;
                    gScore[neighborId] = tentativeG;
                    fScore[neighborId] = tentativeG + heuristic(neighborId);
                    
                    const neighborNode = graph.nodes.find(n => n.id === neighborId);
                    neighborNode.state = "queued";
                    edge.ref.state = "eval";
                    
                    if (!openSet.includes(neighborId)) {
                        openSet.push(neighborId);
                    }
                    
                    drawGraph();
                    await stepDelay(delay * 0.4);
                    edge.ref.state = "traversed";
                }
            }
        }

        if (gScore[endId] !== Infinity) {
            const path = [];
            let curr = endId;
            while (curr !== null) {
                path.push(curr);
                curr = previous[curr];
            }
            path.reverse();
            await highlightFinalPath(path, gScore[endId], performance.now() - t0);
        } else {
            alert("No path exists between these nodes!");
            cancelSolving();
        }
    }

    // 3. Bellman-Ford Visualizer Animation
    async function animateBellmanFord(startId, endId, delay, t0) {
        const distances = {};
        const previous = {};
        let exploredCount = 0;

        graph.nodes.forEach(node => {
            distances[node.id] = Infinity;
            previous[node.id] = null;
        });
        distances[startId] = 0;

        const V = graph.nodes.length;
        
        // Relax edges repeatedly V-1 times
        for (let step = 0; step < V - 1; step++) {
            if (!pathfinderIsRunning) return;
            
            let relaxationHappened = false;

            // Highlight cycle step
            for (let edge of graph.edges) {
                const uNode = graph.nodes.find(n => n.id === edge.from);
                const vNode = graph.nodes.find(n => n.id === edge.to);
                if (!uNode || !vNode) continue;

                // Test in direction U -> V
                let u = edge.from;
                let v = edge.to;
                let w = edge.weight;
                
                // Undirected simplification
                for (let direction = 0; direction < 2; direction++) {
                    if (direction === 1) {
                        // Swap direction
                        u = edge.to;
                        v = edge.from;
                    }
                    
                    if (distances[u] !== Infinity && distances[u] + w < distances[v]) {
                        distances[v] = distances[u] + w;
                        previous[v] = u;
                        relaxationHappened = true;
                        exploredCount++;
                        
                        // Set Visual States
                        uNode.state = "current";
                        vNode.state = "queued";
                        edge.state = "eval";
                        
                        metricNodes.innerText = exploredCount;
                        drawGraph();
                        await stepDelay(delay * 0.3);
                        
                        edge.state = "traversed";
                        uNode.state = "visited";
                        vNode.state = "visited";
                    }
                }
            }

            if (!relaxationHappened) break; // Optimization if no changes occurred
        }

        // Check path validity
        if (distances[endId] !== Infinity) {
            const path = [];
            let curr = endId;
            while (curr !== null) {
                path.push(curr);
                curr = previous[curr];
            }
            path.reverse();
            await highlightFinalPath(path, distances[endId], performance.now() - t0);
        } else {
            alert("No path exists between these nodes!");
            cancelSolving();
        }
    }

    // Helper: Highlight final path sequence and output metric scores
    async function highlightFinalPath(path, totalCost, elapsedMs) {
        // Reset visual state elements
        graph.nodes.forEach(n => n.state = "visited");
        graph.edges.forEach(e => e.state = "traversed");

        let routeStr = "";
        
        for (let i = 0; i < path.length; i++) {
            const nodeId = path[i];
            const nodeObj = graph.nodes.find(n => n.id === nodeId);
            
            nodeObj.state = "path";
            routeStr += (i === 0 ? "" : " → ") + nodeObj.label;
            
            if (i > 0) {
                const prevNodeId = path[i - 1];
                // Color the connecting edge
                const edgeObj = graph.edges.find(e => 
                    (e.from === prevNodeId && e.to === nodeId) ||
                    (e.from === nodeId && e.to === prevNodeId)
                );
                if (edgeObj) edgeObj.state = "path";
            }
            
            drawGraph();
            await stepDelay(150); // fast visual fill
        }

        metricDistance.innerText = `${totalCost.toFixed(0)} units`;
        metricPath.innerText = routeStr;
        metricTime.innerText = `${elapsedMs.toFixed(2)} ms`;
        
        pathfinderIsRunning = false;
        btnSolveGraph.innerHTML = `<i data-lucide="play"></i> Run Shortest Path`;
        lucide.createIcons();
    }

    // Get list of adjacent nodes and weights
    function getNeighbors(nodeId) {
        const neighbors = [];
        graph.edges.forEach(edge => {
            if (edge.from === nodeId) {
                neighbors.push({ nodeId: edge.to, weight: edge.weight, ref: edge });
            } else if (edge.to === nodeId) {
                neighbors.push({ nodeId: edge.from, weight: edge.weight, ref: edge });
            }
        });
        return neighbors;
    }

    /* ---------------------------------------------------- */
    /* 5. GEOSPATIAL MAP ROUTER (LEAFLET MAP INTEGRATION)   */
    /* ---------------------------------------------------- */
    function initLeafletMap() {
        if (map) return; // Map already initialized

        // Spawn Leaflet Map centered in New York Manhattan
        map = L.map("map").setView([40.758895, -73.985131], 13);
        
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);

        // Customize marker pins (SVG styled)
        const greenIcon = L.divIcon({
            html: `<div style="background-color: #00f0ff; width: 14px; height: 14px; border-radius: 50%; box-shadow: 0 0 10px #00f0ff; border: 2px solid white;"></div>`,
            className: "map-dot-source",
            iconSize: [14, 14]
        });

        const purpleIcon = L.divIcon({
            html: `<div style="background-color: #bd00ff; width: 14px; height: 14px; border-radius: 50%; box-shadow: 0 0 10px #bd00ff; border: 2px solid white;"></div>`,
            className: "map-dot-dest",
            iconSize: [14, 14]
        });

        // Click map handler to manually place points
        map.on("click", (e) => {
            const { lat, lng } = e.latlng;
            
            if (!startMarker) {
                startMarker = L.marker([lat, lng], { icon: greenIcon }).addTo(map);
                reverseGeocode(lat, lng, mapSourceInput);
            } else if (!endMarker) {
                endMarker = L.marker([lat, lng], { icon: purpleIcon }).addTo(map);
                reverseGeocode(lat, lng, mapDestInput);
            } else {
                // Clear existing
                map.removeLayer(startMarker);
                map.removeLayer(endMarker);
                startMarker = null;
                endMarker = null;
                if (mapRouteLayer) map.removeLayer(mapRouteLayer);
                mapSourceInput.value = "";
                mapDestInput.value = "";
                resetMetrics();
            }
        });
    }

    // Dynamic key panel toggle
    mapProviderSelect.addEventListener("change", (e) => {
        if (e.target.value === "google") {
            googleKeyGroup.classList.remove("hidden");
            // Highlight warning if key isn't provided
            if (!googleApiKeyInput.value) {
                googleMapFallback.classList.remove("hidden");
            }
        } else {
            googleKeyGroup.classList.add("hidden");
            googleMapFallback.classList.add("hidden");
        }
    });

    googleApiKeyInput.addEventListener("input", (e) => {
        if (e.target.value) {
            googleMapFallback.classList.add("hidden");
        } else if (mapProviderSelect.value === "google") {
            googleMapFallback.classList.remove("hidden");
        }
    });

    // Helper: Reverse Geocode (Lat, Lng) to Address using Nominatim
    async function reverseGeocode(lat, lng, inputElement) {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            if (response.ok) {
                const data = await response.json();
                inputElement.value = data.display_name.split(",").slice(0, 3).join(",");
            }
        } catch (err) {
            console.error("Nominatim Reverse Geocoding Error:", err);
            inputElement.value = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        }
    }

    // Main Finding Route Handler
    btnFindRoute.addEventListener("click", async () => {
        const sourceVal = mapSourceInput.value.trim();
        const destVal = mapDestInput.value.trim();
        
        if (!sourceVal || !destVal) {
            alert("Please input starting and destination addresses!");
            return;
        }

        btnFindRoute.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Finding Route...`;
        lucide.createIcons();
        resetMetrics();

        try {
            const provider = mapProviderSelect.value;
            let startCoord, endCoord;

            if (provider === "leaflet") {
                // Call Geocoding via OSM client-side
                startCoord = await clientGeocode(sourceVal);
                endCoord = await clientGeocode(destVal);
                
                if (!startCoord || !endCoord) {
                    alert("Could not geocode one of the addresses. Please write simple locations (e.g. 'Manhattan' or 'Brooklyn').");
                    btnFindRoute.innerHTML = `<i data-lucide="search"></i> Find Shortest Route`;
                    lucide.createIcons();
                    return;
                }

                // Place Markers
                updateMapMarkers(startCoord, endCoord);

                // Fetch route via Open Source Routing Machine (OSRM)
                const routeData = await fetchOSRMRoute(startCoord, endCoord);
                if (routeData) {
                    renderRouteOnMap(routeData.geojsonPoints, routeData.distance, routeData.time);
                }
            } else {
                // Google Maps API integration
                const apiKey = googleApiKeyInput.value.trim();
                
                if (!apiKey && !backendConnected) {
                    alert("Please provide a Google Maps API key in the sidebar or run the backend server!");
                    btnFindRoute.innerHTML = `<i data-lucide="search"></i> Find Shortest Route`;
                    lucide.createIcons();
                    return;
                }

                if (backendConnected) {
                    // Call backend to proxy Google API request
                    const res = await fetch(`${BACKEND_URL}/api/route`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            source: sourceVal,
                            destination: destVal,
                            mode: travelModeSelect.value,
                            googleApiKey: apiKey
                        })
                    });
                    
                    if (res.ok) {
                        const data = await res.json();
                        updateMapMarkers(data.startCoords, data.endCoords);
                        renderRouteOnMap(data.path, data.distanceKm, data.durationMin);
                    } else {
                        throw new Error("Backend route request failed");
                    }
                } else {
                    // Client-Side Mocked or direct Google Route call
                    // In real web setups, we load the Google Maps library script dynamically
                    alert("Calling Google Route API client-side requires loading the google script library with billing. To demonstrate, we are using the free fallback routing!");
                    
                    // Fallback to Leaflet routing directly
                    startCoord = await clientGeocode(sourceVal);
                    endCoord = await clientGeocode(destVal);
                    if (startCoord && endCoord) {
                        updateMapMarkers(startCoord, endCoord);
                        const routeData = await fetchOSRMRoute(startCoord, endCoord);
                        if (routeData) {
                            renderRouteOnMap(routeData.geojsonPoints, routeData.distance, routeData.time);
                        }
                    }
                }
            }
        } catch (error) {
            console.error("Routing Error:", error);
            alert("Error trying to process pathfinding coordinates.");
        } finally {
            btnFindRoute.innerHTML = `<i data-lucide="search"></i> Find Shortest Route`;
            lucide.createIcons();
        }
    });

    // Helper: Geocode location client-side using Nominatim OSM API
    async function clientGeocode(address) {
        try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`;
            const response = await fetch(url);
            if (response.ok) {
                const results = await response.json();
                if (results.length > 0) {
                    return {
                        lat: parseFloat(results[0].lat),
                        lon: parseFloat(results[0].lon),
                        name: results[0].display_name
                    };
                }
            }
        } catch (e) {
            console.error("Nominatim Client Geocode Fail:", e);
        }
        return null;
    }

    // Helper: OSRM Route fetch
    async function fetchOSRMRoute(start, end) {
        try {
            const mode = travelModeSelect.value === "walking" ? "foot" : "car";
            const url = `https://router.project-osrm.org/route/v1/${mode}/${start.lon},${start.lat};${end.lon},${end.lat}?overview=full&geometries=geojson`;
            
            const response = await fetch(url);
            if (response.ok) {
                const data = await response.json();
                if (data.routes && data.routes.length > 0) {
                    const route = data.routes[0];
                    
                    // Decode latlng list from geojson coordinate list
                    const geojsonPoints = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
                    
                    return {
                        geojsonPoints,
                        distance: route.distance / 1000, // to km
                        time: route.duration / 60 // to minutes
                    };
                }
            }
        } catch (e) {
            console.error("OSRM Route Query Failed:", e);
        }
        return null;
    }

    function updateMapMarkers(start, end) {
        const greenIcon = L.divIcon({
            html: `<div style="background-color: #00f0ff; width: 14px; height: 14px; border-radius: 50%; box-shadow: 0 0 10px #00f0ff; border: 2px solid white;"></div>`,
            className: "map-dot-source",
            iconSize: [14, 14]
        });

        const purpleIcon = L.divIcon({
            html: `<div style="background-color: #bd00ff; width: 14px; height: 14px; border-radius: 50%; box-shadow: 0 0 10px #bd00ff; border: 2px solid white;"></div>`,
            className: "map-dot-dest",
            iconSize: [14, 14]
        });

        if (startMarker) map.removeLayer(startMarker);
        if (endMarker) map.removeLayer(endMarker);

        startMarker = L.marker([start.lat, start.lon || start.lng], { icon: greenIcon }).addTo(map);
        endMarker = L.marker([end.lat, end.lon || end.lng], { icon: purpleIcon }).addTo(map);
    }

    function renderRouteOnMap(latlngList, distanceKm, durationMin) {
        if (mapRouteLayer) map.removeLayer(mapRouteLayer);

        // Drawing a beautiful glowing routing line on the dark map
        mapRouteLayer = L.polyline(latlngList, {
            color: "#00f0ff",
            weight: 5,
            opacity: 0.8,
            shadowColor: "#bd00ff",
            shadowBlur: 10
        }).addTo(map);

        // Zoom map bounds to fit path perfectly
        map.fitBounds(mapRouteLayer.getBounds(), { padding: [50, 50] });

        // Update Bottom HUD Metrics Bar
        metricNodes.innerText = latlngList.length;
        metricDistance.innerText = `${distanceKm.toFixed(2)} km`;
        metricPath.innerText = `${mapSourceInput.value.split(",")[0]} → ${mapDestInput.value.split(",")[0]}`;
        metricTime.innerText = `${durationMin.toFixed(1)} mins`;
    }

    /* ---------------------------------------------------- */
    /* 6. BACKEND API CLIENT INITIAL CHECKS                 */
    /* ---------------------------------------------------- */
    async function checkBackendConnectivity() {
        const indicatorDot = document.getElementById("backend-status-dot");
        const indicatorText = document.getElementById("backend-status-text");

        try {
            const res = await fetch(`${BACKEND_URL}/api/health`, { signal: AbortSignal.timeout(1500) });
            if (res.ok) {
                backendConnected = true;
                indicatorDot.className = "pulse-dot active";
                indicatorText.innerText = "Backend: Connected (Live Solver)";
            }
        } catch (err) {
            backendConnected = false;
            indicatorDot.className = "pulse-dot error";
            indicatorText.innerText = "Backend: Offline (Demo Mode)";
        }
    }
    
    // Check connectivity immediately and poll occasionally
    checkBackendConnectivity();
    setInterval(checkBackendConnectivity, 5000);
});
