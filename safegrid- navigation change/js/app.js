// app.js - Main Application Logic

import { BuildingGraph } from './graph.js';
import { QRScanner, showManualInput } from './qr.js';
import { ARCamera } from './ar-camera.js';
import { VoiceGuidance } from './voice.js';
import { Analytics } from './analytics.js';
import { GuidedTours } from './tours.js';

class SafeGridApp {
    constructor() {
        this.graph = new BuildingGraph();
        this.scanner = new QRScanner();
        this.arCamera = new ARCamera();
        this.voice = new VoiceGuidance();
        this.analytics = new Analytics();
        this.tours = new GuidedTours();
        this.currentLocation = null;
        this.destination = null;
        this.navigationMode = 'normal';
        this.eventMode = false;
        this.arMode = false;
        this.currentRoute = null;
        this.currentStep = 0;
        this.activeTour = null;
    }

    async init() {
        // Load building data
        const loaded = await this.graph.loadBuilding();
        if (!loaded) {
            // Try loading from localStorage
            this.graph.loadFromLocalStorage();
        }

        // Setup event listeners
        this.setupEventListeners();

        // Check if offline
        this.updateOfflineStatus();
        window.addEventListener('online', () => this.updateOfflineStatus());
        window.addEventListener('offline', () => this.updateOfflineStatus());

        // Register service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('service-worker.js');
        }

        // Show install prompt
        this.setupInstallPrompt();
    }

    setupEventListeners() {
        // Mode buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.navigationMode = e.target.dataset.mode;
                if (this.currentRoute) {
                    this.recalculateRoute();
                }
            });
        });

        // Fiesta toggle
        document.getElementById('fiestaToggle').addEventListener('change', (e) => {
            this.eventMode = e.target.checked;
            this.updateSearchResults();
        });

        // AR Mode toggle
        document.getElementById('arToggle').addEventListener('change', (e) => {
            this.arMode = e.target.checked;
            if (this.currentRoute) {
                this.toggleARView();
            }
        });

        // Voice toggle
        document.getElementById('voiceToggle').addEventListener('change', (e) => {
            this.voice.toggle(e.target.checked);
            if (e.target.checked && this.voice.isSupported()) {
                this.voice.speak('Voice guidance enabled');
            }
        });

        // QR Scanner
        document.getElementById('scanBtn').addEventListener('click', () => {
            this.openScanner();
        });

        document.getElementById('manualBtn').addEventListener('click', () => {
            this.manualInput();
        });

        document.getElementById('closeScanBtn').addEventListener('click', () => {
            this.closeScanner();
        });

        // Search
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Navigate button
        document.getElementById('navigateBtn').addEventListener('click', () => {
            this.startNavigation();
        });

        // Stop navigation
        document.getElementById('stopNavBtn').addEventListener('click', () => {
            this.stopNavigation();
        });

        // Exit AR
        document.getElementById('exitArBtn').addEventListener('click', () => {
            this.exitARMode();
        });

        // Quick actions
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleQuickAction(e.target.dataset.dest);
            });
        });

        // Guided tours
        document.querySelectorAll('.tour-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.startGuidedTour(e.target.dataset.tour);
            });
        });

        // Install prompt
        document.getElementById('dismissInstall').addEventListener('click', () => {
            document.getElementById('installPrompt').classList.add('hidden');
        });
    }

    async openScanner() {
        const container = document.getElementById('scannerContainer');
        const video = document.getElementById('qrVideo');
        
        container.classList.remove('hidden');
        
        const success = await this.scanner.startScanning(video, (code) => {
            this.handleQRScan(code);
        });

        if (!success) {
            this.closeScanner();
            // Fallback to manual input
            showManualInput((nodeId) => {
                this.handleQRScan(nodeId);
            });
        }
    }

    closeScanner() {
        document.getElementById('scannerContainer').classList.add('hidden');
        this.scanner.stopScanning();
    }

    manualInput() {
        const nodeId = prompt(
            'Enter Location Node ID:\n\n' +
            'Examples:\n' +
            '• entrance - Main Entrance\n' +
            '• seminar1 - Seminar Hall 1\n' +
            '• chemical_lab1 - Chemical Lab 1\n' +
            '• bio_lab1 - Bio Medical Lab-1\n' +
            '• exit_ne - North East Exit\n\n' +
            'Enter Node ID:'
        );
        
        if (nodeId) {
            this.handleQRScan(nodeId.trim());
        }
    }

    handleQRScan(code) {
        // Parse QR code
        let nodeId = code;
        if (code.startsWith('SAFEGRID:')) {
            nodeId = code.replace('SAFEGRID:', '');
        }

        const node = this.graph.getNode(nodeId);
        if (node) {
            // Smart re-route detection
            if (this.currentRoute && nodeId !== this.currentLocation) {
                const expectedNext = this.currentRoute.path[this.currentStep + 1];
                if (nodeId !== expectedNext) {
                    this.showRerouteNotification();
                    this.currentLocation = nodeId;
                    this.recalculateRoute();
                    this.closeScanner();
                    return;
                }
            }
            
            this.currentLocation = nodeId;
            document.getElementById('currentLocation').classList.remove('hidden');
            document.getElementById('locationName').textContent = 
                this.graph.getNodeLabel(nodeId, this.eventMode);
            this.closeScanner();
        } else {
            alert('Invalid QR code. Node not found.');
        }
    }

    showRerouteNotification() {
        const notification = document.createElement('div');
        notification.className = 'reroute-notification';
        notification.textContent = '📍 Location updated - Recalculating route...';
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }

    handleSearch(query) {
        if (query.length < 2) {
            document.getElementById('searchResults').classList.add('hidden');
            return;
        }

        // Track search
        this.analytics.trackSearch(query);

        const results = this.graph.searchNodes(query, this.eventMode);
        this.displaySearchResults(results);
    }

    displaySearchResults(results) {
        const container = document.getElementById('searchResults');
        
        if (results.length === 0) {
            container.classList.add('hidden');
            return;
        }

        container.innerHTML = results.map(node => `
            <div class="search-result-item" data-node="${node.id}">
                <div class="result-name">${this.graph.getNodeLabel(node.id, this.eventMode)}</div>
                <div class="result-type">${node.type}</div>
            </div>
        `).join('');

        container.classList.remove('hidden');

        // Add click handlers
        container.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const nodeId = e.currentTarget.dataset.node;
                this.selectDestination(nodeId);
            });
        });
    }

    selectDestination(nodeId) {
        this.destination = nodeId;
        document.getElementById('searchInput').value = 
            this.graph.getNodeLabel(nodeId, this.eventMode);
        document.getElementById('searchResults').classList.add('hidden');
        document.getElementById('navigateBtn').classList.remove('hidden');
    }

    updateSearchResults() {
        const query = document.getElementById('searchInput').value;
        if (query.length >= 2) {
            this.handleSearch(query);
        }
    }

    startNavigation() {
        if (!this.currentLocation) {
            alert('Please scan a QR code to set your current location first.');
            return;
        }

        if (!this.destination) {
            alert('Please select a destination.');
            return;
        }

        const route = this.graph.findPath(
            this.currentLocation,
            this.destination,
            this.navigationMode
        );

        if (!route) {
            alert('No route found. Try a different navigation mode.');
            return;
        }

        this.currentRoute = route;
        this.currentStep = 0;
        
        // Track analytics
        this.analytics.trackNavigation();
        this.analytics.trackRoute(this.currentLocation, this.destination);
        this.analytics.trackDestination(this.destination);
        this.analytics.trackMode(this.navigationMode);
        
        // Announce start
        const destName = this.graph.getNodeLabel(this.destination, this.eventMode);
        this.voice.announceStart(destName);
        
        // Render visual map
        this.renderMap();
        
        this.displayNavigation();
    }

    renderMap() {
        const svg = document.getElementById('buildingMap');
        const routePath = document.getElementById('routePath');
        const mapNodes = document.getElementById('mapNodes');
        
        // Clear previous
        routePath.innerHTML = '';
        mapNodes.innerHTML = '';
        
        // Draw all nodes
        this.graph.getAllNodes().forEach(node => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', node.x);
            circle.setAttribute('cy', node.y);
            circle.setAttribute('r', '1');
            circle.setAttribute('fill', '#ccc');
            mapNodes.appendChild(circle);
        });
        
        // Draw route
        if (this.currentRoute) {
            const pathData = this.currentRoute.path.map((nodeId, index) => {
                const node = this.graph.getNode(nodeId);
                return `${index === 0 ? 'M' : 'L'} ${node.x} ${node.y}`;
            }).join(' ');
            
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', pathData);
            path.setAttribute('stroke', '#1a73e8');
            path.setAttribute('stroke-width', '0.5');
            path.setAttribute('fill', 'none');
            routePath.appendChild(path);
        }
        
        // Update markers
        const currentNode = this.graph.getNode(this.currentLocation);
        const destNode = this.graph.getNode(this.destination);
        
        document.getElementById('currentMarker').setAttribute('cx', currentNode.x);
        document.getElementById('currentMarker').setAttribute('cy', currentNode.y);
        document.getElementById('destMarker').setAttribute('cx', destNode.x);
        document.getElementById('destMarker').setAttribute('cy', destNode.y);
    }

    recalculateRoute() {
        if (this.currentLocation && this.destination) {
            const route = this.graph.findPath(
                this.currentLocation,
                this.destination,
                this.navigationMode
            );
            if (route) {
                this.currentRoute = route;
                this.displayNavigation();
            }
        }
    }

    displayNavigation() {
        if (this.arMode) {
            this.showARView();
        } else {
            this.showNormalView();
        }
    }

    showNormalView() {
        document.getElementById('navigationPanel').classList.remove('hidden');
        document.getElementById('arView').classList.add('hidden');
        
        const step = this.currentRoute.steps[this.currentStep];
        const arrow = this.getDirectionArrow(step.direction);
        
        document.getElementById('directionArrow').textContent = arrow;
        document.getElementById('instruction').textContent = 
            `${step.direction.toUpperCase()} to ${step.to}`;
        document.getElementById('distance').textContent = 
            `${step.distance}m ${step.hasStairs ? '(Stairs)' : ''}`;
        document.getElementById('progress').textContent = 
            `Step ${this.currentStep + 1} of ${this.currentRoute.steps.length}`;

        // Voice announcement
        this.voice.announceDirection(step.direction, step.to, step.distance);

        this.displayRouteSteps();

        setTimeout(() => {
            if (this.currentStep < this.currentRoute.steps.length - 1) {
                this.currentStep++;
                this.displayNavigation();
            } else {
                this.arriveAtDestination();
            }
        }, 5000);
    }

    async showARView() {
        const arView = document.getElementById('arView');
        const arVideo = document.getElementById('arVideo');
        
        document.getElementById('navigationPanel').classList.add('hidden');
        arView.classList.remove('hidden');

        const success = await this.arCamera.startCamera(arVideo, (error) => {
            alert(`AR Mode Error: ${error}\nSwitching to normal mode.`);
            this.exitARMode();
        });

        if (success) {
            this.updateAROverlay();
        } else {
            this.exitARMode();
        }
    }

    updateAROverlay() {
        if (!this.arMode || !this.currentRoute) return;

        const step = this.currentRoute.steps[this.currentStep];
        const arrow = this.getDirectionArrow(step.direction);
        
        document.getElementById('arArrow').textContent = arrow;
        document.getElementById('arInstruction').textContent = 
            `${step.direction.toUpperCase()} to ${step.to}`;
        document.getElementById('arDistance').textContent = `${step.distance}m`;
        document.getElementById('arProgress').textContent = 
            `Step ${this.currentStep + 1}/${this.currentRoute.steps.length}`;

        // Voice announcement in AR mode
        this.voice.announceDirection(step.direction, step.to, step.distance);

        setTimeout(() => {
            if (this.currentStep < this.currentRoute.steps.length - 1) {
                this.currentStep++;
                this.updateAROverlay();
            } else {
                this.arriveAtDestination();
            }
        }, 5000);
    }

    toggleARView() {
        if (this.arMode) {
            this.showARView();
        } else {
            this.exitARMode();
        }
    }

    exitARMode() {
        this.arMode = false;
        document.getElementById('arToggle').checked = false;
        this.arCamera.stopCamera();
        document.getElementById('arView').classList.add('hidden');
        if (this.currentRoute) {
            this.showNormalView();
        }
    }

    displayRouteSteps() {
        const container = document.getElementById('routeSteps');
        container.innerHTML = this.currentRoute.steps.map((step, index) => `
            <div class="route-step ${index === this.currentStep ? 'active' : ''}">
                ${index + 1}. ${step.direction} to ${step.to} (${step.distance}m)
            </div>
        `).join('');
    }

    getDirectionArrow(direction) {
        const arrows = {
            up: '↑',
            down: '↓',
            left: '←',
            right: '→'
        };
        return arrows[direction] || '↑';
    }

    arriveAtDestination() {
        const destName = this.graph.getNodeLabel(this.destination, this.eventMode);
        this.voice.announceArrival(destName);
        alert('You have arrived at your destination!');
        this.stopNavigation();
    }

    stopNavigation() {
        this.currentRoute = null;
        this.currentStep = 0;
        this.arCamera.stopCamera();
        document.getElementById('navigationPanel').classList.add('hidden');
        document.getElementById('arView').classList.add('hidden');
        document.getElementById('navigateBtn').classList.add('hidden');
        document.getElementById('searchInput').value = '';
        this.destination = null;
    }

    handleQuickAction(action) {
        switch (action) {
            case 'entrance':
                this.selectDestination('entrance');
                break;
            case 'seminar1':
                this.selectDestination('seminar1');
                break;
            case 'exit':
                if (this.currentLocation) {
                    const exit = this.graph.getNearestExit(this.currentLocation);
                    if (exit) {
                        this.selectDestination(exit.id);
                    }
                } else {
                    alert('Please set your current location first.');
                }
                break;
            case 'toilet':
                this.selectDestination('boys_toilet');
                break;
        }
    }

    updateOfflineStatus() {
        const badge = document.getElementById('offlineBadge');
        if (!navigator.onLine) {
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    setupInstallPrompt() {
        let deferredPrompt;

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            document.getElementById('installPrompt').classList.remove('hidden');
        });

        document.getElementById('installBtn').addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                deferredPrompt = null;
                document.getElementById('installPrompt').classList.add('hidden');
            }
        });
    }

    startGuidedTour(tourId) {
        const tourInfo = this.tours.startTour(tourId);
        if (!tourInfo) {
            alert('Tour not found');
            return;
        }

        this.activeTour = tourId;
        this.analytics.trackTour(tourId);
        
        alert(`Starting ${tourInfo.tour.name}\n${tourInfo.tour.description}\n\nFirst stop: ${this.graph.getNodeLabel(tourInfo.currentStop, false)}`);
        
        // Set first destination
        if (this.currentLocation) {
            this.destination = tourInfo.currentStop;
            this.startNavigation();
        } else {
            alert('Please set your current location first');
        }
    }

    nextTourStop() {
        if (!this.activeTour) return;
        
        const nextInfo = this.tours.nextStop();
        if (nextInfo.completed) {
            alert('Tour completed! \ud83c\udf89');
            this.activeTour = null;
            return;
        }
        
        this.currentLocation = this.destination;
        this.destination = nextInfo.currentStop;
        this.startNavigation();
    }
}

// Initialize app
const app = new SafeGridApp();
app.init();
