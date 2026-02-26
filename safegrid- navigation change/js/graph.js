// graph.js - Building Graph and Routing Engine

export class BuildingGraph {
    constructor() {
        this.nodes = new Map();
        this.edges = [];
        this.blockedEdges = new Set();
        this.eventLabels = {};
        this.buildingData = null;
    }

    async loadBuilding() {
        try {
            const response = await fetch('data/building.json');
            this.buildingData = await response.json();
            this.buildGraph();
            return true;
        } catch (error) {
            console.error('Failed to load building data:', error);
            return false;
        }
    }

    buildGraph() {
        this.nodes.clear();
        this.buildingData.nodes.forEach(node => {
            this.nodes.set(node.id, node);
        });
        this.edges = this.buildingData.edges;
        this.eventLabels = this.buildingData.eventLabels || {};
    }

    getNode(nodeId) {
        return this.nodes.get(nodeId);
    }

    getAllNodes() {
        return Array.from(this.nodes.values());
    }

    getNodeLabel(nodeId, eventMode = false) {
        const node = this.getNode(nodeId);
        if (!node) return '';
        if (eventMode && this.eventLabels[nodeId]) {
            return this.eventLabels[nodeId];
        }
        return node.name;
    }

    searchNodes(query, eventMode = false) {
        const lowerQuery = query.toLowerCase();
        return this.getAllNodes().filter(node => {
            const label = this.getNodeLabel(node.id, eventMode).toLowerCase();
            return label.includes(lowerQuery);
        });
    }

    getExits() {
        return this.getAllNodes().filter(node => node.isExit);
    }

    getNearestExit(fromNodeId) {
        const exits = this.getExits();
        let nearest = null;
        let minDistance = Infinity;

        exits.forEach(exit => {
            const path = this.findPath(fromNodeId, exit.id, 'emergency');
            if (path && path.distance < minDistance) {
                minDistance = path.distance;
                nearest = exit;
            }
        });

        return nearest;
    }

    // Dijkstra's Algorithm Implementation
    findPath(startId, endId, mode = 'normal') {
        if (!this.nodes.has(startId) || !this.nodes.has(endId)) {
            return null;
        }

        const distances = new Map();
        const previous = new Map();
        const unvisited = new Set();

        // Initialize
        this.nodes.forEach((node, id) => {
            distances.set(id, Infinity);
            previous.set(id, null);
            unvisited.add(id);
        });
        distances.set(startId, 0);

        while (unvisited.size > 0) {
            // Find node with minimum distance
            let current = null;
            let minDist = Infinity;
            unvisited.forEach(nodeId => {
                const dist = distances.get(nodeId);
                if (dist < minDist) {
                    minDist = dist;
                    current = nodeId;
                }
            });

            if (current === null || minDist === Infinity) break;
            if (current === endId) break;

            unvisited.delete(current);

            // Check neighbors
            const neighbors = this.getNeighbors(current, mode);
            neighbors.forEach(({ nodeId, distance }) => {
                if (unvisited.has(nodeId)) {
                    const alt = distances.get(current) + distance;
                    if (alt < distances.get(nodeId)) {
                        distances.set(nodeId, alt);
                        previous.set(nodeId, current);
                    }
                }
            });
        }

        // Reconstruct path
        if (distances.get(endId) === Infinity) {
            return null;
        }

        const path = [];
        let current = endId;
        while (current !== null) {
            path.unshift(current);
            current = previous.get(current);
        }

        return {
            path,
            distance: distances.get(endId),
            steps: this.generateSteps(path)
        };
    }

    getNeighbors(nodeId, mode) {
        const neighbors = [];
        
        this.edges.forEach(edge => {
            // Skip blocked edges
            const edgeKey = `${edge.from}-${edge.to}`;
            const reverseKey = `${edge.to}-${edge.from}`;
            if (this.blockedEdges.has(edgeKey) || this.blockedEdges.has(reverseKey)) {
                return;
            }
            
            // Skip stairs in wheelchair mode
            if (mode === 'wheelchair' && edge.hasStairs) {
                return;
            }

            if (edge.from === nodeId) {
                neighbors.push({
                    nodeId: edge.to,
                    distance: edge.distance
                });
            } else if (edge.to === nodeId) {
                neighbors.push({
                    nodeId: edge.from,
                    distance: edge.distance
                });
            }
        });

        return neighbors;
    }

    blockPath(from, to) {
        this.blockedEdges.add(`${from}-${to}`);
        this.blockedEdges.add(`${to}-${from}`);
        this.saveToLocalStorage();
    }

    unblockPath(from, to) {
        this.blockedEdges.delete(`${from}-${to}`);
        this.blockedEdges.delete(`${to}-${from}`);
        this.saveToLocalStorage();
    }

    isPathBlocked(from, to) {
        return this.blockedEdges.has(`${from}-${to}`) || this.blockedEdges.has(`${to}-${from}`);
    }

    generateSteps(path) {
        const steps = [];
        
        for (let i = 0; i < path.length - 1; i++) {
            const current = this.getNode(path[i]);
            const next = this.getNode(path[i + 1]);
            const edge = this.getEdge(path[i], path[i + 1]);
            
            const direction = this.calculateDirection(current, next);
            
            steps.push({
                from: current.name,
                to: next.name,
                direction,
                distance: edge ? edge.distance : 0,
                hasStairs: edge ? edge.hasStairs : false
            });
        }

        return steps;
    }

    getEdge(fromId, toId) {
        return this.edges.find(e => 
            (e.from === fromId && e.to === toId) ||
            (e.to === fromId && e.from === toId)
        );
    }

    calculateDirection(from, to) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;

        if (angle >= -45 && angle < 45) return 'right';
        if (angle >= 45 && angle < 135) return 'down';
        if (angle >= -135 && angle < -45) return 'up';
        return 'left';
    }

    // Admin functions
    updateNodeLabel(nodeId, academicLabel, eventLabel) {
        const node = this.getNode(nodeId);
        if (node) {
            node.name = academicLabel;
            if (eventLabel) {
                this.eventLabels[nodeId] = eventLabel;
            }
            this.saveToLocalStorage();
        }
    }

    addEdge(from, to, distance, hasStairs) {
        this.edges.push({ from, to, distance, hasStairs });
        this.saveToLocalStorage();
    }

    removeEdge(from, to) {
        this.edges = this.edges.filter(e => 
            !((e.from === from && e.to === to) || (e.to === from && e.from === to))
        );
        this.saveToLocalStorage();
    }

    saveToLocalStorage() {
        const data = {
            nodes: Array.from(this.nodes.values()),
            edges: this.edges,
            eventLabels: this.eventLabels
        };
        localStorage.setItem('buildingGraph', JSON.stringify(data));
    }

    loadFromLocalStorage() {
        const data = localStorage.getItem('buildingGraph');
        if (data) {
            const parsed = JSON.parse(data);
            this.buildingData = {
                nodes: parsed.nodes,
                edges: parsed.edges,
                eventLabels: parsed.eventLabels
            };
            this.buildGraph();
            return true;
        }
        return false;
    }

    exportData() {
        return {
            buildingName: this.buildingData.buildingName,
            floor: this.buildingData.floor,
            nodes: Array.from(this.nodes.values()),
            edges: this.edges,
            eventLabels: this.eventLabels
        };
    }

    importData(data) {
        this.buildingData = data;
        this.buildGraph();
        this.saveToLocalStorage();
    }
}
