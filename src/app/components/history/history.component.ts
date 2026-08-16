import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { PastRide } from '../../models/ride.model';
import { RideService } from '../../services/ride.service';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.css']
})
export class HistoryComponent implements OnInit, OnDestroy {
  history: PastRide[] = [];
  selectedRide: PastRide | null = null;

  private sub: Subscription = new Subscription();

  constructor(private rideService: RideService) {}

  ngOnInit(): void {
    this.sub.add(
      this.rideService.rideHistory$.subscribe(list => {
        this.history = list;
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  viewReceipt(ride: PastRide) {
    this.selectedRide = ride;
  }

  closeReceipt() {
    this.selectedRide = null;
  }
}
