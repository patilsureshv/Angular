import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Location, RideOption, Driver, PaymentMethod, RideRequest, RideStatus, PastRide } from '../models/ride.model';

@Injectable({
  providedIn: 'root'
})
export class RideService {

  // Preset City Locations (e.g. San Francisco style grid)
  readonly PRESET_LOCATIONS: Location[] = [
    { id: 'loc-1', name: 'Downtown Financial District', address: 'Market St & Montgomery St', x: 250, y: 180 },
    { id: 'loc-2', name: 'Union Square Shopping', address: 'Powell St & Geary St', x: 320, y: 220 },
    { id: 'loc-3', name: 'Fisherman Wharf Waterfront', address: 'Embarcadero & Beach St', x: 280, y: 80 },
    { id: 'loc-4', name: 'SFO Airport Terminal 2', address: 'San Francisco Int Airport', x: 800, y: 520 },
    { id: 'loc-5', name: 'Golden Gate Park Hub', address: 'Fulton St & 10th Ave', x: 120, y: 300 },
    { id: 'loc-6', name: 'SoMa Tech Campus', address: 'Howard St & 4th St', x: 420, y: 290 },
    { id: 'loc-7', name: 'Mission District Eats', address: 'Valencia St & 18th St', x: 350, y: 400 },
    { id: 'loc-8', name: 'Salesforce Transit Center', address: 'First St & Mission St', x: 450, y: 200 }
  ];

  // Available Ride Tier Options
  readonly RIDE_OPTIONS: RideOption[] = [
    {
      id: 'opt-uberx',
      name: 'UberX',
      category: 'UberX',
      icon: 'fa-car',
      basePrice: 5.0,
      perMileRate: 1.8,
      capacity: 4,
      etaMinutes: 3,
      description: 'Affordable, everyday rides'
    },
    {
      id: 'opt-comfort',
      name: 'Comfort',
      category: 'Comfort',
      icon: 'fa-car-side',
      basePrice: 8.0,
      perMileRate: 2.3,
      capacity: 4,
      etaMinutes: 4,
      description: 'Newer cars with extra legroom'
    },
    {
      id: 'opt-xl',
      name: 'UberXL',
      category: 'UberXL',
      icon: 'fa-van-shuttle',
      basePrice: 12.0,
      perMileRate: 3.1,
      capacity: 6,
      etaMinutes: 5,
      description: 'Affordable rides for groups up to 6'
    },
    {
      id: 'opt-black',
      name: 'Uber Black',
      category: 'Black',
      icon: 'fa-car-rear',
      basePrice: 20.0,
      perMileRate: 4.5,
      capacity: 4,
      etaMinutes: 6,
      description: 'Premium rides in luxury vehicles'
    },
    {
      id: 'opt-bike',
      name: 'Uber Bike / Scooter',
      category: 'Bike',
      icon: 'fa-bicycle',
      basePrice: 2.5,
      perMileRate: 0.8,
      capacity: 1,
      etaMinutes: 2,
      description: 'Quick micro-mobility electric bikes'
    }
  ];

  // Available Drivers Simulation Pool
  private drivers: Driver[] = [
    {
      id: 'drv-1',
      name: 'Marcus Vance',
      rating: 4.94,
      totalTrips: 3420,
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      vehicleModel: 'Toyota Camry Hybrid (Silver)',
      licensePlate: '7XYZ890',
      carColor: 'Silver',
      phone: '(415) 892-1029',
      currentX: 200,
      currentY: 150
    },
    {
      id: 'drv-2',
      name: 'Elena Rostova',
      rating: 4.98,
      totalTrips: 1890,
      photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
      vehicleModel: 'Tesla Model 3 (Black)',
      licensePlate: '9EV102',
      carColor: 'Black',
      phone: '(415) 304-8812',
      currentX: 300,
      currentY: 250
    },
    {
      id: 'drv-3',
      name: 'David Chen',
      rating: 4.88,
      totalTrips: 5100,
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      vehicleModel: 'Honda CR-V (Blue)',
      licensePlate: '6SUV334',
      carColor: 'Blue',
      phone: '(415) 991-2300',
      currentX: 400,
      currentY: 180
    }
  ];

  // Payment Methods
  private paymentMethods: PaymentMethod[] = [
    { id: 'pm-1', type: 'card', label: 'Visa', details: '•••• 4242', isDefault: true },
    { id: 'pm-2', type: 'uber_cash', label: 'Uber Cash', details: '$45.50 balance', isDefault: false },
    { id: 'pm-3', type: 'apple_pay', label: 'Apple Pay', details: 'Connected', isDefault: false }
  ];

  // Driver Mode State
  private isDriverOnlineSubject = new BehaviorSubject<boolean>(false);
  isDriverOnline$ = this.isDriverOnlineSubject.asObservable();

  private incomingDriverRideSubject = new BehaviorSubject<RideRequest | null>(null);
  incomingDriverRide$ = this.incomingDriverRideSubject.asObservable();

  private driverEarningsSubject = new BehaviorSubject<number>(184.50);
  driverEarnings$ = this.driverEarningsSubject.asObservable();

  // Active User Ride State
  private currentRideSubject = new BehaviorSubject<RideRequest | null>(null);
  currentRide$ = this.currentRideSubject.asObservable();

  // Wallet Balance
  private uberCashBalanceSubject = new BehaviorSubject<number>(45.50);
  uberCashBalance$ = this.uberCashBalanceSubject.asObservable();

  // Ride History
  private rideHistorySubject = new BehaviorSubject<PastRide[]>([
    {
      id: 'trip-902',
      date: new Date(Date.now() - 86400000 * 2),
      pickupName: 'Union Square Shopping',
      dropoffName: 'SFO Airport Terminal 2',
      driverName: 'Elena Rostova',
      fare: 38.50,
      rideType: 'UberX',
      status: 'Completed'
    },
    {
      id: 'trip-841',
      date: new Date(Date.now() - 86400000 * 5),
      pickupName: 'Downtown Financial District',
      dropoffName: 'SoMa Tech Campus',
      driverName: 'Marcus Vance',
      fare: 14.20,
      rideType: 'Comfort',
      status: 'Completed'
    }
  ]);
  rideHistory$ = this.rideHistorySubject.asObservable();

  private tripInterval: any = null;

  constructor() {}

  // Calculate fare given pickup & dropoff
  calculateFare(pickup: Location, dropoff: Location, option: RideOption, promoCode?: string): { fare: number; discount: number; finalFare: number } {
    const distance = Math.hypot(dropoff.x - pickup.x, dropoff.y - pickup.y) / 10; // scaled miles
    const fare = +(option.basePrice + (distance * option.perMileRate)).toFixed(2);
    let discount = 0;
    if (promoCode && promoCode.toUpperCase() === 'UBER50') {
      discount = +(fare * 0.5).toFixed(2);
    } else if (promoCode && promoCode.toUpperCase() === 'RIDEFREE') {
      discount = Math.min(fare, 15);
    }
    const finalFare = +(fare - discount).toFixed(2);
    return { fare, discount, finalFare };
  }

  // Request a Ride
  requestRide(pickup: Location, dropoff: Location, option: RideOption, paymentMethod: PaymentMethod, promoCode?: string): RideRequest {
    const { fare, discount, finalFare } = this.calculateFare(pickup, dropoff, option, promoCode);

    const newRide: RideRequest = {
      id: 'RIDE-' + Math.floor(100000 + Math.random() * 900000),
      pickup,
      dropoff,
      selectedOption: option,
      fare,
      promoApplied: promoCode ? promoCode.toUpperCase() : undefined,
      discount,
      finalFare,
      paymentMethod,
      status: 'SEARCHING',
      progressPercentage: 0
    };

    this.currentRideSubject.next(newRide);

    // Simulate driver matching after 3 seconds
    setTimeout(() => {
      if (this.currentRideSubject.value?.id === newRide.id && this.currentRideSubject.value.status === 'SEARCHING') {
        const assignedDriver = { ...this.drivers[Math.floor(Math.random() * this.drivers.length)] };
        // Place driver near pickup
        assignedDriver.currentX = pickup.x - 40;
        assignedDriver.currentY = pickup.y - 40;

        const updatedRide: RideRequest = {
          ...newRide,
          status: 'DRIVER_ACCEPTED',
          driver: assignedDriver
        };
        this.currentRideSubject.next(updatedRide);

        // Transition to Driver Arriving
        setTimeout(() => {
          if (this.currentRideSubject.value?.id === newRide.id) {
            this.updateRideStatus('DRIVER_ARRIVING');
            this.startTripSimulation();
          }
        }, 3000);
      }
    }, 3000);

    return newRide;
  }

  // Update Ride Status
  updateRideStatus(status: RideStatus) {
    const current = this.currentRideSubject.value;
    if (current) {
      this.currentRideSubject.next({
        ...current,
        status
      });
    }
  }

  // Start animated trip simulation
  private startTripSimulation() {
    if (this.tripInterval) clearInterval(this.tripInterval);

    let progress = 0;
    this.tripInterval = setInterval(() => {
      const current = this.currentRideSubject.value;
      if (!current || current.status === 'CANCELLED' || current.status === 'COMPLETED') {
        clearInterval(this.tripInterval);
        return;
      }

      if (current.status === 'DRIVER_ARRIVING') {
        progress += 10;
        if (progress >= 100) {
          progress = 0;
          this.updateRideStatus('IN_PROGRESS');
        }
      } else if (current.status === 'IN_PROGRESS') {
        progress += 5;
        this.currentRideSubject.next({
          ...current,
          progressPercentage: Math.min(progress, 100)
        });

        if (progress >= 100) {
          clearInterval(this.tripInterval);
          this.completeRide();
        }
      }
    }, 1000);
  }

  // Cancel Current Ride
  cancelRide() {
    if (this.tripInterval) clearInterval(this.tripInterval);
    const current = this.currentRideSubject.value;
    if (current) {
      const history = this.rideHistorySubject.value;
      this.rideHistorySubject.next([
        {
          id: current.id,
          date: new Date(),
          pickupName: current.pickup.name,
          dropoffName: current.dropoff.name,
          driverName: current.driver ? current.driver.name : 'Unassigned',
          fare: 0,
          rideType: current.selectedOption.name,
          status: 'Cancelled'
        },
        ...history
      ]);
      this.currentRideSubject.next({
        ...current,
        status: 'CANCELLED'
      });
    }
  }

  // Complete Ride & Add to History
  completeRide() {
    const current = this.currentRideSubject.value;
    if (current) {
      const completedRide: RideRequest = {
        ...current,
        status: 'COMPLETED',
        endTime: new Date(),
        progressPercentage: 100
      };
      this.currentRideSubject.next(completedRide);

      const history = this.rideHistorySubject.value;
      this.rideHistorySubject.next([
        {
          id: current.id,
          date: new Date(),
          pickupName: current.pickup.name,
          dropoffName: current.dropoff.name,
          driverName: current.driver?.name || 'Uber Driver',
          fare: current.finalFare,
          rideType: current.selectedOption.name,
          status: 'Completed'
        },
        ...history
      ]);
    }
  }

  // Submit Driver Rating & Tip
  submitRatingAndTip(rating: number, tip: number) {
    const current = this.currentRideSubject.value;
    if (current) {
      this.currentRideSubject.next({
        ...current,
        rating,
        tip
      });
      // Deduct tip if added
      if (tip > 0) {
        this.uberCashBalanceSubject.next(Math.max(0, this.uberCashBalanceSubject.value - tip));
      }
    }
  }

  // Reset to Idle
  resetRide() {
    if (this.tripInterval) clearInterval(this.tripInterval);
    this.currentRideSubject.next(null);
  }

  // Driver Mode Actions
  toggleDriverStatus(online: boolean) {
    this.isDriverOnlineSubject.next(online);
    if (online) {
      // Trigger mock incoming ride after 4s
      setTimeout(() => {
        if (this.isDriverOnlineSubject.value && !this.incomingDriverRideSubject.value) {
          const mockRequest: RideRequest = {
            id: 'DISPATCH-' + Math.floor(Math.random() * 9000),
            pickup: this.PRESET_LOCATIONS[1],
            dropoff: this.PRESET_LOCATIONS[3],
            selectedOption: this.RIDE_OPTIONS[0],
            fare: 28.50,
            discount: 0,
            finalFare: 28.50,
            paymentMethod: this.paymentMethods[0],
            status: 'SEARCHING',
            progressPercentage: 0
          };
          this.incomingDriverRideSubject.next(mockRequest);
        }
      }, 4000);
    } else {
      this.incomingDriverRideSubject.next(null);
    }
  }

  acceptDriverRide() {
    const ride = this.incomingDriverRideSubject.value;
    if (ride) {
      this.incomingDriverRideSubject.next({
        ...ride,
        status: 'IN_PROGRESS'
      });
    }
  }

  declineDriverRide() {
    this.incomingDriverRideSubject.next(null);
  }

  finishDriverRide() {
    const ride = this.incomingDriverRideSubject.value;
    if (ride) {
      this.driverEarningsSubject.next(+(this.driverEarningsSubject.value + ride.finalFare).toFixed(2));
      this.incomingDriverRideSubject.next(null);
    }
  }

  // Wallet Top-up
  addUberCash(amount: number) {
    this.uberCashBalanceSubject.next(+(this.uberCashBalanceSubject.value + amount).toFixed(2));
  }

  getPaymentMethods(): PaymentMethod[] {
    return this.paymentMethods;
  }
}
