// admin.js - Admin Panel Logic

import { BuildingGraph } from './graph.js';
import { QRScanner } from './qr.js';
import { Analytics } from './analytics.js';

class AdminPanel {
    constructor() {
        this.graph = new BuildingGraph();
        this.analytics = new Analytics();
    }

    async init() {
        await this.graph.loadBuilding();
        this.graph.loadFromLocalStorage();
        
        this.populateNodeSelects();
        this.displayEventMappings();
        this.displayEdges();
        this.displayGraphPreview();
        this.displayAnalytics();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Update label
        document.getElementById('updateLabelBtn').addEventListener('click', () => {
            this.updateLabel();
        });

        // Add mapping
        document.getElementById('addMappingBtn').addEventListener('click', () => {
            this.addEventMapping();
        });

        // Add edge
        document.getElementById('addEdgeBtn').addEventListener('click', () => {
            this.addEdge();
        });

        // Block/Unblock path
        document.getElementById('blockPathBtn').addEventListener('click', () => {
            this.blockPath();
        });

        document.getElementById('unblockPathBtn').addEventListener('click', () => {
            this.unblockPath();
        });

        // Export analytics
        document.getElementById('exportAnalyticsBtn').addEventListener('click', () => {
            this.analytics.downloadCSV();
        });

        // Generate QR
        document.getElementById('generateQRBtn').addEventListener('click', () => {
            this.generateQR();
        });

        // Download QR
        document.getElementById('downloadQRBtn').addEventListener('click', () => {
            this.downloadQR();
        });

        // Export
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        // Import
        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });

        document.getElementById('importFile').addEventListener('change', (e) => {
            this.importData(e.target.files[0]);
        });

        // Reset
        document.getElementById('resetBtn').addEventListener('click', () => {
            if (confirm('Reset to default configuration? This cannot be undone.')) {
                localStorage.removeItem('buildingGraph');
                location.reload();
            }
        });

        // Node select change
        document.getElementById('nodeSelect').addEventListener('change', (e) => {
            this.loadNodeData(e.target.value);
        });
    }

    populateNodeSelects() {
        const nodes = this.graph.getAllNodes();
        const options = nodes.map(node => 
            `<option value="${node.id}">${node.name} (${node.id})</option>`
        ).join('');

        document.getElementById('nodeSelect').innerHTML = options;
        document.getElementById('qrNodeSelect').innerHTML = options;
        document.getElementById('fromNode').innerHTML = options;
        document.getElementById('toNode').innerHTML = options;

        if (nodes.length > 0) {
            this.loadNodeData(nodes[0].id);
        }
    }

    loadNodeData(nodeId) {
        const node = this.graph.getNode(nodeId);
        if (node) {
            document.getElementById('academicLabel').value = node.name;
            document.getElementById('eventLabel').value = this.graph.eventLabels[nodeId] || '';
        }
    }

    updateLabel() {
        const nodeId = document.getElementById('nodeSelect').value;
        const academicLabel = document.getElementById('academicLabel').value;
        const eventLabel = document.getElementById('eventLabel').value;

        this.graph.updateNodeLabel(nodeId, academicLabel, eventLabel);
        this.populateNodeSelects();
        this.displayEventMappings();
        this.displayGraphPreview();
        
        alert('Labels updated successfully!');
    }

    displayEventMappings() {
        const container = document.getElementById('eventMappings');
        const mappings = Object.entries(this.graph.eventLabels);

        if (mappings.length === 0) {
            container.innerHTML = '<p>No event mappings configured.</p>';
            return;
        }

        container.innerHTML = mappings.map(([nodeId, eventLabel]) => {
            const node = this.graph.getNode(nodeId);
            return `
                <div class="mapping-item">
                    <div>
                        <strong>${node ? node.name : nodeId}</strong><br>
                        <span style="color: var(--primary);">→ ${eventLabel}</span>
                    </div>
                    <button class="btn-danger" onclick="adminPanel.removeMapping('${nodeId}')">Remove</button>
                </div>
            `;
        }).join('');
    }

    addEventMapping() {
        const nodeId = prompt('Enter Node ID:');
        if (!nodeId) return;

        const node = this.graph.getNode(nodeId);
        if (!node) {
            alert('Node not found!');
            return;
        }

        const eventLabel = prompt(`Enter event label for ${node.name}:`);
        if (eventLabel) {
            this.graph.eventLabels[nodeId] = eventLabel;
            this.graph.saveToLocalStorage();
            this.displayEventMappings();
            this.displayGraphPreview();
        }
    }

    removeMapping(nodeId) {
        delete this.graph.eventLabels[nodeId];
        this.graph.saveToLocalStorage();
        this.displayEventMappings();
        this.displayGraphPreview();
    }

    addEdge() {
        const from = document.getElementById('fromNode').value;
        const to = document.getElementById('toNode').value;
        const distance = parseInt(document.getElementById('edgeDistance').value);
        const hasStairs = document.getElementById('hasStairs').checked;

        if (from === to) {
            alert('Cannot connect a node to itself!');
            return;
        }

        this.graph.addEdge(from, to, distance, hasStairs);
        this.displayEdges();
        this.displayGraphPreview();
        alert('Edge added successfully!');
    }

    displayEdges() {
        const container = document.getElementById('edgeList');
        const edges = this.graph.edges;

        container.innerHTML = edges.map((edge, index) => {
            const fromNode = this.graph.getNode(edge.from);
            const toNode = this.graph.getNode(edge.to);
            return `
                <div class="edge-item">
                    <div>
                        <strong>${fromNode ? fromNode.name : edge.from}</strong> ↔ 
                        <strong>${toNode ? toNode.name : edge.to}</strong>
                        <br>
                        ${edge.distance}m ${edge.hasStairs ? '(Stairs)' : ''}
                    </div>
                    <button class="btn-danger" onclick="adminPanel.removeEdge('${edge.from}', '${edge.to}')">Remove</button>
                </div>
            `;
        }).join('');
    }

    removeEdge(from, to) {
        this.graph.removeEdge(from, to);
        this.displayEdges();
        this.displayGraphPreview();
    }

    async generateQR() {
        const nodeId = document.getElementById('qrNodeSelect').value;
        const qrImage = await QRScanner.generateQRImage(nodeId);
        
        const display = document.getElementById('qrDisplay');
        display.innerHTML = `
            <div>
                <img src="${qrImage}" alt="QR Code" style="max-width: 100%;">
                <p style="margin-top: 10px; color: var(--dark);">
                    <strong>Node:</strong> ${this.graph.getNode(nodeId).name}<br>
                    <strong>ID:</strong> ${nodeId}
                </p>
            </div>
        `;
        
        document.getElementById('downloadQRBtn').classList.remove('hidden');
        this.currentQRImage = qrImage;
    }

    downloadQR() {
        if (!this.currentQRImage) return;

        const nodeId = document.getElementById('qrNodeSelect').value;
        const link = document.createElement('a');
        link.download = `safegrid-qr-${nodeId}.png`;
        link.href = this.currentQRImage;
        link.click();
    }

    exportData() {
        const data = this.graph.exportData();
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.download = 'safegrid-config.json';
        link.href = url;
        link.click();
        
        URL.revokeObjectURL(url);
    }

    async importData(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                this.graph.importData(data);
                this.populateNodeSelects();
                this.displayEventMappings();
                this.displayEdges();
                this.displayGraphPreview();
                alert('Configuration imported successfully!');
            } catch (error) {
                alert('Invalid configuration file!');
            }
        };
        reader.readAsText(file);
    }

    displayGraphPreview() {
        const data = this.graph.exportData();
        const preview = document.getElementById('graphData');
        preview.textContent = JSON.stringify(data, null, 2);
    }

    blockPath() {
        const from = document.getElementById('fromNode').value;
        const to = document.getElementById('toNode').value;
        
        if (from === to) {
            alert('Cannot block a path to itself!');
            return;
        }
        
        this.graph.blockPath(from, to);
        this.displayEdges();
        alert('Path blocked successfully!');
    }

    unblockPath() {
        const from = document.getElementById('fromNode').value;
        const to = document.getElementById('toNode').value;
        
        this.graph.unblockPath(from, to);
        this.displayEdges();
        alert('Path unblocked successfully!');
    }

    displayAnalytics() {
        const summary = this.analytics.getSummary();
        
        document.getElementById('totalNavs').textContent = summary.totalNavigations;
        document.getElementById('topDest').textContent = summary.topDestination ? summary.topDestination[0] : '-';
        document.getElementById('topMode').textContent = summary.mostUsedMode ? summary.mostUsedMode[0] : '-';
    }
}

// Initialize admin panel
const adminPanel = new AdminPanel();
adminPanel.init();

// Make adminPanel global for inline event handlers
window.adminPanel = adminPanel;
