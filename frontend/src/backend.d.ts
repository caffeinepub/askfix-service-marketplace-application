import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    contact: ContactInfo;
    name: string;
    address: Address;
}
export interface TimeSlot {
    end: Time;
    start: Time;
}
export type Time = bigint;
export interface Address {
    zip: string;
    street: string;
    city: string;
    state: string;
}
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export interface ServiceListing {
    id: bigint;
    name: string;
    description: string;
    category: ServiceCategory;
    price: bigint;
}
export interface Booking {
    id: bigint;
    service: bigint;
    status: BookingStatus;
    provider: Principal;
    scheduledTime: Time;
    createdAt: Time;
    user: Principal;
    price: bigint;
}
export interface ContactInfo {
    email: string;
    phone: string;
}
export interface ServiceProviderProfile {
    bio: string;
    verified: boolean;
    contact: ContactInfo;
    reviews: Array<string>;
    name: string;
    createdAt: Time;
    hourlyRate: bigint;
    isActive: boolean;
    experience: bigint;
    availability: Array<TimeSlot>;
    address: Address;
    rating: number;
    specializations: Array<ServiceCategory>;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum BookingStatus {
    pending = "pending",
    completed = "completed",
    inProgress = "inProgress"
}
export enum ServiceCategory {
    ro = "ro",
    refrigerator = "refrigerator",
    microwave = "microwave",
    geyser = "geyser",
    washingMachine = "washingMachine",
    acRepair = "acRepair"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addService(name: string, category: ServiceCategory, description: string, price: bigint): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookService(serviceId: bigint, provider: Principal, scheduledTime: Time): Promise<bigint>;
    cancelBooking(bookingId: bigint): Promise<void>;
    cancelBookingAsProvider(bookingId: bigint): Promise<void>;
    completeBookingAsProvider(bookingId: bigint): Promise<void>;
    completeBookingAsUser(bookingId: bigint): Promise<void>;
    getAllCategories(): Promise<Array<string>>;
    getAllServiceProviders(): Promise<Array<ServiceProviderProfile>>;
    getAllServices(): Promise<Array<ServiceListing>>;
    getAvailableTimeSlots(): Promise<Array<TimeSlot>>;
    getAvailableTimeSlotsProvider(provider: Principal): Promise<Array<TimeSlot>>;
    getBooking(bookingId: bigint): Promise<Booking | null>;
    getBookingsByStatus(status: BookingStatus): Promise<Array<Booking>>;
    getCallerServiceProviderProfile(): Promise<ServiceProviderProfile | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPopularCategories(): Promise<Array<string>>;
    getProviderBookings(): Promise<Array<Booking>>;
    getServiceProviderProfile(provider: Principal): Promise<ServiceProviderProfile | null>;
    getServicesByCategory(category: ServiceCategory): Promise<Array<ServiceListing>>;
    getUserBookings(): Promise<Array<Booking>>;
    getUserBookingsByStatus(status: BookingStatus): Promise<Array<Booking>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    providerUpdateBookingStatus(bookingId: bigint, status: BookingStatus): Promise<void>;
    registerAsServiceProvider(profile: ServiceProviderProfile): Promise<void>;
    requestApproval(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    updateBookingStatus(bookingId: bigint, status: BookingStatus): Promise<void>;
    updateProviderRating(provider: Principal, rating: number): Promise<void>;
    updateServiceProviderProfile(profile: ServiceProviderProfile): Promise<void>;
}
