import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { RideRequest } from '../../models/ride.model';
import { RideService } from '../../services/ride.service';

@Component({
  selector: 'app-driver-dashboard',
  templateUrl: './driver-dashboard.component.html',
  styleUrls: ['./driver-dashboard.component.css']
})
export class DriverDashboardComponent implements OnInit, OnDestroy {
  isOnline = false;
  incomingRide: RideRequest | null = null;
  earnings = 0;

  private sub: Subscription = new Subscription();

  constructor(private rideService: RideService) {}

  ngOnInit(): void {
    this.sub.add(
      this.rideService.isDriverOnline$.subscribe(online => {
        this.isOnline = online;
      })
    );

    this.sub.add(
      this.rideService.incomingDriverRide$.subscribe(ride => {
        this.incomingRide = ride;
      })
    );

    this.sub.add(
      this.rideService.driverEarnings$.subscribe(amount => {
        this.earnings = amount;
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  toggleOnline() {
    this.rideService.toggleDriverStatus(!this.isOnline);
  }

  acceptRide() {
    this.rideService.acceptDriverRide();
  }

  declineRide() {
    this.rideService.declineDriverRide();
  }

  finishRide() {
    this.rideService.finishDriverRide();
  }
}
