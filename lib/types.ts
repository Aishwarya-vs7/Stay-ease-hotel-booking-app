export type CurrencyCode = 'INR' | 'USD';

export type AppView =
  | 'explore'
  | 'search'
  | 'details'
  | 'checkout'
  | 'trips'
  | 'saved'
  | 'profile';

export type TripStatus = 'upcoming' | 'completed' | 'cancelled';

export interface SearchCriteria {
  destination: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  adults: number;
  children: number;
  rooms: number;
}

export interface RoomOption {
  id: string;
  name: string;
  image: string;
  boardType: 'Breakfast Included' | 'Room Only' | 'Half Board';
  bedInfo: string;
  sizeSqm: number;
  freeCancellation: boolean;
  priceInr: number;
  highlights: string[];
}

export interface HotelReview {
  id: string;
  author: string;
  date: string;
  rating: number;
  title: string;
  comment: string;
  tripType: string;
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  region: string;
  locationLabel: string;
  address: string;
  distanceLabel: string;
  starTier: number;
  rating: number;
  ratingLabel: string;
  reviewCount: number;
  dealBadge?: string;
  priceInr: number;
  originalPriceInr?: number;
  taxesInr: number;
  amenities: string[];
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  image: string;
  gallery: string[];
  description: string;
  coordinates: { x: number; y: number }; // percentage on stylized map
  rooms: RoomOption[];
  reviews: HotelReview[];
}

export interface DestinationItem {
  id: string;
  name: string;
  country: string;
  startingPriceInr: number;
  image: string;
  tagline: string;
}

export interface PromoOffer {
  id: string;
  code: string;
  badge: string;
  title: string;
  description: string;
  discountType: 'percent' | 'flatInr';
  discountValue: number;
  theme: 'primary' | 'secondary' | 'tertiary';
}

export interface GuestDetails {
  title: 'Mr.' | 'Ms.' | 'Mrs.' | 'Dr.';
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  specialRequests: string[];
}

export interface BookingRecord {
  id: string;
  hotelId: string;
  hotelName: string;
  hotelImage: string;
  location: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guestsLabel: string;
  totalInr: number;
  status: TripStatus;
  guestName: string;
  guestEmail: string;
  specialRequests: string[];
  promoCode?: string;
  paymentMethod: string;
  createdAt: string;
  checkInInstructions: string;
}
