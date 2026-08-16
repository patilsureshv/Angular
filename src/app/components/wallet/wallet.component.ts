import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { PaymentMethod } from '../../models/ride.model';
import { RideService } from '../../services/ride.service';

@Component({
  selector: 'app-wallet',
  templateUrl: './wallet.component.html',
  styleUrls: ['./wallet.component.css']
})
export class WalletComponent implements OnInit, OnDestroy {
  balance = 0;
  paymentMethods: PaymentMethod[] = [];
  topupAmount = 25;
  topupSuccessMsg = '';

  private sub: Subscription = new Subscription();

  constructor(private rideService: RideService) {
    this.paymentMethods = this.rideService.getPaymentMethods();
  }

  ngOnInit(): void {
    this.sub.add(
      this.rideService.uberCashBalance$.subscribe(bal => {
        this.balance = bal;
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  addCash(amount: number) {
    this.rideService.addUberCash(amount);
    this.topupSuccessMsg = `$${amount} successfully added to Uber Cash!`;
    setTimeout(() => this.topupSuccessMsg = '', 3000);
  }
}
