import { TestBed, async } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RideService } from './services/ride.service';
import { Component } from '@angular/core';

@Component({ selector: 'app-booking', template: '' })
class MockBookingComponent {}

@Component({ selector: 'app-driver-dashboard', template: '' })
class MockDriverDashboardComponent {}

@Component({ selector: 'app-wallet', template: '' })
class MockWalletComponent {}

@Component({ selector: 'app-history', template: '' })
class MockHistoryComponent {}

describe('AppComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        AppComponent,
        MockBookingComponent,
        MockDriverDashboardComponent,
        MockWalletComponent,
        MockHistoryComponent
      ],
      providers: [RideService]
    }).compileComponents();
  }));

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'Uber App'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app.title).toEqual('Uber App');
  });

  it('should switch tabs', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app.activeTab).toEqual('ride');
    app.setTab('driver');
    expect(app.activeTab).toEqual('driver');
  });
});

describe('RideService', () => {
  let service: RideService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RideService]
    });
    service = TestBed.inject(RideService);
  });

  it('should calculate fare correctly without promo', () => {
    const pickup = service.PRESET_LOCATIONS[0];
    const dropoff = service.PRESET_LOCATIONS[1];
    const option = service.RIDE_OPTIONS[0];

    const fareRes = service.calculateFare(pickup, dropoff, option);
    expect(fareRes.fare).toBeGreaterThan(0);
    expect(fareRes.discount).toBe(0);
    expect(fareRes.finalFare).toEqual(fareRes.fare);
  });

  it('should apply UBER50 promo discount', () => {
    const pickup = service.PRESET_LOCATIONS[0];
    const dropoff = service.PRESET_LOCATIONS[1];
    const option = service.RIDE_OPTIONS[0];

    const fareRes = service.calculateFare(pickup, dropoff, option, 'UBER50');
    expect(fareRes.discount).toEqual(+(fareRes.fare * 0.5).toFixed(2));
    expect(fareRes.finalFare).toEqual(+(fareRes.fare - fareRes.discount).toFixed(2));
  });

  it('should request a ride and update state', () => {
    const pickup = service.PRESET_LOCATIONS[0];
    const dropoff = service.PRESET_LOCATIONS[1];
    const option = service.RIDE_OPTIONS[0];
    const pm = service.getPaymentMethods()[0];

    const ride = service.requestRide(pickup, dropoff, option, pm);
    expect(ride.status).toEqual('SEARCHING');
  });
});
