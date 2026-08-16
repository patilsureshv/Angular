export interface Location {
  id: string;
  name: string;
  address: string;
  x: number; // SVG coordinate x (0 - 1000)
  y: number; // SVG coordinate y (0 - 600)
}

export interface RideOption {
  id: string;
  name: string;
  category: 'UberX' | 'Comfort' | 'UberXL' | 'Black' | 'Bike';
  icon: string;
  basePrice: number;
  perMileRate: number;
  capacity: number;
  etaMinutes: number;
  description: string;
}

export interface Driver {
  id: string;
  name: string;
  rating: number;
  totalTrips: number;
  photoUrl: string;
  vehicleModel: string;
  licensePlate: string;
  carColor: string;
  phone: string;
  currentX: number;
  currentY: number;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'uber_cash' | 'apple_pay';
  label: string;
  details: string;
  isDefault: boolean;
}

export type RideStatus = 'IDLE' | 'SEARCHING' | 'DRIVER_ACCEPTED' | 'DRIVER_ARRIVING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface RideRequest {
  id: string;
  pickup: Location;
  dropoff: Location;
  selectedOption: RideOption;
  fare: number;
  promoApplied?: string;
  discount: number;
  finalFare: number;
  paymentMethod: PaymentMethod;
  status: RideStatus;
  driver?: Driver;
  startTime?: Date;
  endTime?: Date;
  progressPercentage: number; // 0 to 100
  rating?: number;
  tip?: number;
}

export interface PastRide {
  id: string;
  date: Date;
  pickupName: string;
  dropoffName: string;
  driverName: string;
  fare: number;
  rideType: string;
  status: 'Completed' | 'Cancelled';
}
