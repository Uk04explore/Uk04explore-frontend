export const PERMISSION_MODULES = [
  'dashboard',
  'vehicles',
  'routes',
  'privateCab',
  'tourPackages',
  'religiousTours',
  'hotels',
  'bookings',
  'messages',
  'staff',
  'reports',
  'settings',
] as const;
export type PermissionModule = (typeof PERMISSION_MODULES)[number];

export interface Staff {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'superadmin' | 'staff';
  permissions: PermissionModule[];
  isActive: boolean;
  createdAt: string;
}

export interface Vehicle {
  _id: string;
  name: string;
  type: string;
  seatingCapacity: number;
  images: string[];
  pricePerKm: number;
  pricePerDay: number;
  features: string[];
  description: string;
  isActive: boolean;
}

export interface RouteItem {
  _id: string;
  from: string;
  to: string;
  departureTime: string;
  serviceType: 'Shared' | 'Seat Booking';
  vehicle?: Vehicle | string;
  totalSeats: number;
  pricePerSeat: number;
  distanceKm?: number;
  durationHrs?: number;
  isActive: boolean;
}

export interface TourPackage {
  _id: string;
  title: string;
  category: string;
  images: string[];
  nights: number;
  days: number;
  price: number;
  discountPrice?: number;
  destinations: string[];
  inclusions: string[];
  exclusions: string[];
  description: string;
  isFeatured: boolean;
  isActive: boolean;
}

export interface ReligiousTour {
  _id: string;
  title: string;
  images: string[];
  temples: string[];
  nights: number;
  days: number;
  price: number;
  discountPrice?: number;
  inclusions: string[];
  description: string;
  isFeatured: boolean;
  isActive: boolean;
}

export interface Hotel {
  _id: string;
  name: string;
  location: string;
  images: string[];
  pricePerNight: number;
  rating: number;
  amenities: string[];
  roomTypes: { name: string; pricePerNight: number; capacity: number }[];
  description: string;
  isActive: boolean;
}

export interface Booking {
  _id: string;
  bookingRef: string;
  bookingType: string;
  user: { _id: string; name: string; email: string; phone?: string };
  travelDate: string;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  status: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  createdAt: string;
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlanTripRequest {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  destinations: string[];
  travellers: number;
  budget?: number;
  status: string;
  message: string;
  createdAt: string;
}
