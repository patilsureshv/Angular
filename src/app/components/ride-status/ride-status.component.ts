import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { RideRequest } from '../../models/ride.model';
import { RideService } from '../../services/ride.service';

@Component({
  selector: 'app-ride-status',
  templateUrl: './ride-status.component.html',
  styleUrls: ['./ride-status.component.css']
})
export class RideStatusComponent implements OnInit, OnDestroy {
  currentRide: RideRequest | null = null;
  selectedRating = 5;
  selectedTip = 0;
  ratingSubmitted = false;

  private sub: Subscription = new Subscription();

  constructor(private rideService: RideService) {}

  ngOnInit(): void {
    this.sub.add(
      this.rideService.currentRide$.subscribe(ride => {
        this.currentRide = ride;
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  cancelRide() {
    if (confirm('Are you sure you want to cancel this ride?')) {
      this.rideService.cancelRide();
    }
  }

  setRating(stars: number) {
    this.selectedRating = stars;
  }

  setTip(amount: number) {
    this.selectedTip = amount;
  }

  submitFeedback() {
    if (this.currentRide) {
      this.rideService.submitRatingAndTip(this.selectedRating, this.selectedTip);
      this.ratingSubmitted = true;
    }
  }

  resetRide() {
    this.ratingSubmitted = false;
    this.rideService.resetRide();
  }
}
