// analytics.js - Privacy-Friendly Usage Analytics

export class Analytics {
    constructor() {
        this.data = this.loadData();
    }

    loadData() {
        const stored = localStorage.getItem('safegrid_analytics');
        return stored ? JSON.parse(stored) : {
            searches: {},
            routes: {},
            destinations: {},
            modes: { normal: 0, wheelchair: 0, emergency: 0 },
            eventVenues: {},
            tours: {},
            totalNavigations: 0,
            lastUpdated: new Date().toISOString()
        };
    }

    saveData() {
        this.data.lastUpdated = new Date().toISOString();
        localStorage.setItem('safegrid_analytics', JSON.stringify(this.data));
    }

    trackSearch(query) {
        this.data.searches[query] = (this.data.searches[query] || 0) + 1;
        this.saveData();
    }

    trackRoute(from, to) {
        const routeKey = `${from}-${to}`;
        this.data.routes[routeKey] = (this.data.routes[routeKey] || 0) + 1;
        this.saveData();
    }

    trackDestination(nodeId) {
        this.data.destinations[nodeId] = (this.data.destinations[nodeId] || 0) + 1;
        this.saveData();
    }

    trackMode(mode) {
        this.data.modes[mode]++;
        this.saveData();
    }

    trackEventVenue(venue) {
        this.data.eventVenues[venue] = (this.data.eventVenues[venue] || 0) + 1;
        this.saveData();
    }

    trackTour(tourId) {
        this.data.tours[tourId] = (this.data.tours[tourId] || 0) + 1;
        this.saveData();
    }

    trackNavigation() {
        this.data.totalNavigations++;
        this.saveData();
    }

    getTopSearches(limit = 10) {
        return Object.entries(this.data.searches)
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit);
    }

    getTopDestinations(limit = 10) {
        return Object.entries(this.data.destinations)
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit);
    }

    getTopRoutes(limit = 10) {
        return Object.entries(this.data.routes)
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit);
    }

    getModeUsage() {
        return this.data.modes;
    }

    exportCSV() {
        let csv = 'SAFEGRID Usage Analytics\\n\\n';
        
        csv += 'Total Navigations,' + this.data.totalNavigations + '\\n\\n';
        
        csv += 'Top Searches\\n';
        csv += 'Query,Count\\n';
        this.getTopSearches().forEach(([query, count]) => {
            csv += `"${query}",${count}\\n`;
        });
        
        csv += '\\nTop Destinations\\n';
        csv += 'Location,Count\\n';
        this.getTopDestinations().forEach(([dest, count]) => {
            csv += `"${dest}",${count}\\n`;
        });
        
        csv += '\\nMode Usage\\n';
        csv += 'Mode,Count\\n';
        Object.entries(this.data.modes).forEach(([mode, count]) => {
            csv += `${mode},${count}\\n`;
        });
        
        return csv;
    }

    downloadCSV() {
        const csv = this.exportCSV();
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `safegrid-analytics-${new Date().toISOString().split('T')[0]}.csv`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
    }

    getSummary() {
        return {
            totalNavigations: this.data.totalNavigations,
            topSearch: this.getTopSearches(1)[0],
            topDestination: this.getTopDestinations(1)[0],
            mostUsedMode: Object.entries(this.data.modes).sort((a, b) => b[1] - a[1])[0],
            lastUpdated: this.data.lastUpdated
        };
    }
}
