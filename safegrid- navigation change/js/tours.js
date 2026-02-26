// tours.js - Guided Tour Mode

export class GuidedTours {
    constructor() {
        this.tours = {
            freshers: {
                name: 'Freshers Orientation',
                description: 'Complete campus tour for new students',
                stops: ['entrance', 'reception', 'seminar1', 'chemical_lab1', 'bio_lab1', 'faculty_cabin', 'boys_toilet']
            },
            labs: {
                name: 'Laboratory Tour',
                description: 'Visit all major labs',
                stops: ['entrance', 'chemical_lab1', 'chemical_lab2', 'bio_lab1', 'bio_lab2', 'bio_lab3', 'bio_lab4']
            },
            facilities: {
                name: 'Facilities Tour',
                description: 'Essential campus facilities',
                stops: ['entrance', 'reception', 'boys_toilet', 'girls_toilet', 'courtyard', 'staff_club']
            }
        };
        this.currentTour = null;
        this.currentStop = 0;
    }

    getTour(tourId) {
        return this.tours[tourId];
    }

    getAllTours() {
        return Object.entries(this.tours).map(([id, tour]) => ({
            id,
            ...tour
        }));
    }

    startTour(tourId) {
        const tour = this.tours[tourId];
        if (!tour) return null;
        
        this.currentTour = tourId;
        this.currentStop = 0;
        return {
            tour,
            currentStop: tour.stops[0],
            nextStop: tour.stops[1],
            progress: `1/${tour.stops.length}`
        };
    }

    nextStop() {
        if (!this.currentTour) return null;
        
        const tour = this.tours[this.currentTour];
        this.currentStop++;
        
        if (this.currentStop >= tour.stops.length) {
            return { completed: true };
        }
        
        return {
            currentStop: tour.stops[this.currentStop],
            nextStop: tour.stops[this.currentStop + 1],
            progress: `${this.currentStop + 1}/${tour.stops.length}`,
            completed: false
        };
    }

    getCurrentProgress() {
        if (!this.currentTour) return null;
        
        const tour = this.tours[this.currentTour];
        return {
            tourName: tour.name,
            currentStop: this.currentStop + 1,
            totalStops: tour.stops.length,
            percentage: Math.round(((this.currentStop + 1) / tour.stops.length) * 100)
        };
    }

    endTour() {
        this.currentTour = null;
        this.currentStop = 0;
    }
}
