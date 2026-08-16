import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Location, RideOption, PaymentMethod, RideRequest } from '../../models/ride.model';
import { RideService } from '../../services/ride.service';

@Component({
  selector: 'app-booking',
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.css']
})
export class BookingComponent implements OnInit, OnDestroy {
  locations: Location[] = [];
  rideOptions: RideOption[] = [];
  paymentMethods: PaymentMethod[] = [];

  pickupLocation: Location | null = null;
  dropoffLocation: Location | null = null;
  selectedOption: RideOption | null = null;
  selectedPayment: PaymentMethod | null = null;

  pickupSearch = '';
  dropoffSearch = '';
  promoCode = '';
  promoAppliedMessage = '';
  promoErrorMessage = '';

  showPickupDropdown = false;
  showDropoffDropdown = false;
  showPaymentModal = false;

  currentRide: RideRequest | null = null;
  private sub: Subscription = new Subscription();

  constructor(private rideService: RideService) {
    this.locations = this.rideService.PRESET_LOCATIONS;
    this.rideOptions = this.rideService.RIDE_OPTIONS;
    this.paymentMethods = this.rideService.getPaymentMethods();
    this.selectedOption = this.rideOptions[0];
    this.selectedPayment = this.paymentMethods[0];

    // Default locations
    this.pickupLocation = this.locations[0];
    this.pickupSearch = this.locations[0].name;
    this.dropoffLocation = this.locations[3];
    this.dropoffSearch = this.locations[3].name;
  }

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

  get filteredPickupLocations(): Location[] {
    if (!this.pickupSearch.trim()) return this.locations;
    return this.locations.filter(l => l.name.toLowerCase().includes(this.pickupSearch.toLowerCase()));
  }

  get filteredDropoffLocations(): Location[] {
    if (!this.dropoffSearch.trim()) return this.locations;
    return this.locations.filter(l => l.name.toLowerCase().includes(this.dropoffSearch.toLowerCase()));
  }

  hidePickupDropdownWithDelay() {
    setTimeout(() => this.showPickupDropdown = false, 200);
  }

  hideDropoffDropdownWithDelay() {
    setTimeout(() => this.showDropoffDropdown = false, 200);
  }

  selectPickup(loc: Location) {
    this.pickupLocation = loc;
    this.pickupSearch = loc.name;
    this.showPickupDropdown = false;
  }

  selectDropoff(loc: Location) {
    this.dropoffLocation = loc;
    this.dropoffSearch = loc.name;
    this.showDropoffDropdown = false;
  }

  swapLocations() {
    const tempLoc = this.pickupLocation;
    this.pickupLocation = this.dropoffLocation;
    this.dropoffLocation = tempLoc;

    const tempSearch = this.pickupSearch;
    this.pickupSearch = this.dropoffSearch;
    this.dropoffSearch = tempSearch;
  }

  selectOption(opt: RideOption) {
    this.selectedOption = opt;
  }

  applyPromo() {
    this.promoAppliedMessage = '';
    this.promoErrorMessage = '';

    if (this.promoCode.toUpperCase() === 'UBER50') {
      this.promoAppliedMessage = '50% Discount Applied!';
    } else if (this.promoCode.toUpperCase() === 'RIDEFREE') {
      this.promoAppliedMessage = '$15 Off Applied!';
    } else {
      this.promoErrorMessage = 'Invalid Promo Code. Try UBER50';
    }
  }

  getCalculatedFare(opt: RideOption): number {
    if (!this.pickupLocation || !this.dropoffLocation) return opt.basePrice;
    const { finalFare } = this.rideService.calculateFare(
      this.pickupLocation,
      this.dropoffLocation,
      opt,
      this.promoAppliedMessage ? this.promoCode : undefined
    );
    return finalFare;
  }

  requestRide() {
    if (!this.pickupLocation || !this.dropoffLocation || !this.selectedOption || !this.selectedPayment) {
      alert('Please select pickup and dropoff locations.');
      return;
    }

    this.rideService.requestRide(
      this.pickupLocation,
      this.dropoffLocation,
      this.selectedOption,
      this.selectedPayment,
      this.promoAppliedMessage ? this.promoCode : undefined
    );
  }

  selectPayment(pm: PaymentMethod) {
    this.selectedPayment = pm;
    this.showPaymentModal = false;
  }
}
