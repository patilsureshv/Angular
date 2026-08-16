import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { MapComponent } from './components/map/map.component';
import { BookingComponent } from './components/booking/booking.component';
import { RideStatusComponent } from './components/ride-status/ride-status.component';
import { DriverDashboardComponent } from './components/driver-dashboard/driver-dashboard.component';
import { WalletComponent } from './components/wallet/wallet.component';
import { HistoryComponent } from './components/history/history.component';

@NgModule({
  declarations: [
    AppComponent,
    MapComponent,
    BookingComponent,
    RideStatusComponent,
    DriverDashboardComponent,
    WalletComponent,
    HistoryComponent
  ],
  imports: [
    BrowserModule,
    FormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
