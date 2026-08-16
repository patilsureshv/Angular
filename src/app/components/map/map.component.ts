import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Location, RideRequest, Driver } from '../../models/ride.model';
import { RideService } from '../../services/ride.service';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css']
})
export class MapComponent implements OnInit, OnDestroy {
  @Input() pickupLocation: Location | null = null;
  @Input() dropoffLocation: Location | null = null;

  locations: Location[] = [];
  currentRide: RideRequest | null = null;
  nearbyDrivers: { x: number; y: number; angle: number }[] = [];

  private sub: Subscription = new Subscription();
  private animationTimer: any;

  constructor(private rideService: RideService) {
    this.locations = this.rideService.PRESET_LOCATIONS;
  }

  ngOnInit(): void {
    this.sub.add(
      this.rideService.currentRide$.subscribe(ride => {
        this.currentRide = ride;
      })
    );

    // Generate nearby vehicles
    this.initNearbyDrivers();
    this.startVehicleAnimation();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    if (this.animationTimer) clearInterval(this.animationTimer);
  }

  private initNearbyDrivers() {
    this.nearbyDrivers = [
      { x: 260, y: 190, angle: 45 },
      { x: 310, y: 230, angle: 120 },
      { x: 290, y: 110, angle: 200 },
      { x: 410, y: 280, angle: 10 },
      { x: 340, y: 380, angle: 90 },
      { x: 440, y: 190, angle: 310 }
    ];
  }

  private startVehicleAnimation() {
    this.animationTimer = setInterval(() => {
      this.nearbyDrivers.forEach(d => {
        d.x += (Math.random() - 0.5) * 4;
        d.y += (Math.random() - 0.5) * 4;
      });
    }, 1000);
  }

  // Calculate position along route path for active ride
  getDriverPosition(): { x: number; y: number } {
    if (!this.currentRide || !this.currentRide.pickup || !this.currentRide.dropoff) {
      return { x: 0, y: 0 };
    }

    const p = this.currentRide.pickup;
    const d = this.currentRide.dropoff;

    if (this.currentRide.status === 'DRIVER_ACCEPTED' || this.currentRide.status === 'DRIVER_ARRIVING') {
      // Move driver toward pickup
      const startX = p.x - 60;
      const startY = p.y - 60;
      const progress = (this.currentRide.progressPercentage || 0) / 100;
      return {
        x: startX + (p.x - startX) * progress,
        y: startY + (p.y - startY) * progress
      };
    } else if (this.currentRide.status === 'IN_PROGRESS' || this.currentRide.status === 'COMPLETED') {
      // Move driver along pickup -> dropoff path
      const progress = (this.currentRide.progressPercentage || 0) / 100;
      return {
        x: p.x + (d.x - p.x) * progress,
        y: p.y + (d.y - p.y) * progress
      };
    }

    return { x: p.x, y: p.y };
  }

  getRoutePathD(): string {
    if (this.pickupLocation && this.dropoffLocation) {
      const p = this.pickupLocation;
      const d = this.dropoffLocation;
      const midX = (p.x + d.x) / 2 + 20;
      const midY = (p.y + d.y) / 2 - 20;
      return `M ${p.x} ${p.y} Q ${midX} ${midY} ${d.x} ${d.y}`;
    }
    return '';
  }
}
