import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Text "mo:core/Text";

import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import UserApproval "user-approval/approval";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

// Specify the data migration function in with-clause

actor {
  // Initialize the authorization system state.
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Extend persistent storage with approval state
  let approvalState = UserApproval.initState(accessControlState);

  // Types
  // 20s initialize persistent storage
  type BookingStatus = { #pending; #inProgress; #completed };
  type Address = { street : Text; city : Text; state : Text; zip : Text };
  type ContactInfo = { phone : Text; email : Text };
  type TimeSlot = { start : Time.Time; end : Time.Time };

  public type UserProfile = {
    name : Text;
    address : Address;
    contact : ContactInfo;
  };

  public type ServiceProviderProfile = {
    name : Text;
    bio : Text;
    experience : Nat;
    hourlyRate : Nat;
    specializations : [ServiceCategory];
    address : Address;
    contact : ContactInfo;
    availability : [TimeSlot];
    verified : Bool;
    isActive : Bool;
    createdAt : Time.Time;
    rating : Float;
    reviews : [Text];
  };

  public type ServiceListing = {
    id : Nat;
    name : Text;
    category : ServiceCategory;
    description : Text;
    price : Nat;
  };

  public type Booking = {
    id : Nat;
    user : Principal;
    provider : Principal;
    service : Nat;
    status : BookingStatus;
    scheduledTime : Time.Time;
    createdAt : Time.Time;
    price : Nat;
  };

  public type ServiceCategory = {
    #acRepair;
    #washingMachine;
    #refrigerator;
    #ro;
    #geyser;
    #microwave;
  };

  // Persistent Storage
  var nextServiceId = 0;
  var nextBookingId = 0;

  let userProfiles = Map.empty<Principal, UserProfile>();
  let serviceProviders = Map.empty<Principal, ServiceProviderProfile>();
  let userBookings = Map.empty<Nat, Booking>();
  let availableServices = Map.empty<Nat, ServiceListing>();

  // Category Storage
  let categoryServices = Map.empty<ServiceCategory, Set.Set<Nat>>();

  // Category Comparison Module
  module Category {
    public func compare(a : ServiceCategory, b : ServiceCategory) : Order.Order {
      func categoryToNumber(cat : ServiceCategory) : Nat {
        switch (cat) {
          case (#acRepair) { 0 };
          case (#washingMachine) { 1 };
          case (#refrigerator) { 2 };
          case (#ro) { 3 };
          case (#geyser) { 4 };
          case (#microwave) { 5 };
        };
      };

      let aNum = categoryToNumber(a);
      let bNum = categoryToNumber(b);

      Nat.compare(aNum, bNum);
    };
  };

  // User Approval REQUIRED Interactions (must not be removed)
  public query ({ caller }) func isCallerApproved() : async Bool {
    AccessControl.hasPermission(accessControlState, caller, #admin) or UserApproval.isApproved(approvalState, caller);
  };

  public shared ({ caller }) func requestApproval() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can request approval");
    };
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.setApproval(approvalState, user, status);
    
    // When approving a provider, automatically set verified and isActive to true
    if (status == #approved) {
      switch (serviceProviders.get(user)) {
        case (?profile) {
          let updatedProfile : ServiceProviderProfile = {
            profile with
            verified = true;
            isActive = true;
          };
          serviceProviders.add(user, updatedProfile);
        };
        case (null) { /* Provider profile doesn't exist yet, that's ok */ };
      };
    };
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can list approvals");
    };
    UserApproval.listApprovals(approvalState);
  };
  // END of REQUIRED User Approval Interactions

  // User Profile Management (Required by Frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Service Provider Profile Management
  public shared ({ caller }) func registerAsServiceProvider(profile : ServiceProviderProfile) : async () {
    // Any authenticated user can register as a provider (approval comes later)
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register as service providers");
    };

    let providerProfile : ServiceProviderProfile = {
      profile with
      verified = false;
      isActive = false;
      createdAt = Time.now();
      rating = 0.0;
      reviews = [];
    };

    serviceProviders.add(caller, providerProfile);
    
    // Automatically request approval when registering as provider
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func updateServiceProviderProfile(profile : ServiceProviderProfile) : async () {
    // Provider must be authenticated
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update profiles");
    };

    switch (serviceProviders.get(caller)) {
      case (?existingProfile) {
        // Non-admin providers can only update if approved
        if (not UserApproval.isApproved(approvalState, caller) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only approved providers can update their profiles");
        };
        
        let updatedProfile : ServiceProviderProfile = {
          profile with
          verified = existingProfile.verified;
          createdAt = existingProfile.createdAt;
          rating = existingProfile.rating;
          reviews = existingProfile.reviews;
        };
        serviceProviders.add(caller, updatedProfile);
      };
      case (null) { Runtime.trap("Service provider profile not found") };
    };
  };

  public query ({ caller }) func getServiceProviderProfile(provider : Principal) : async ?ServiceProviderProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view provider profiles");
    };
    
    // Admins can see all providers, regular users can only see approved providers
    if (AccessControl.isAdmin(accessControlState, caller) or caller == provider) {
      serviceProviders.get(provider);
    } else {
      // Regular users can only see approved providers
      switch (serviceProviders.get(provider)) {
        case (?profile) {
          if (UserApproval.isApproved(approvalState, provider) and profile.verified and profile.isActive) {
            ?profile;
          } else {
            null;
          };
        };
        case (null) { null };
      };
    };
  };

  public query ({ caller }) func getCallerServiceProviderProfile() : async ?ServiceProviderProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their provider profile");
    };
    serviceProviders.get(caller);
  };

  public query ({ caller }) func getAllServiceProviders() : async [ServiceProviderProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can browse providers");
    };
    
    // Admins see all providers, regular users only see approved and active providers
    if (AccessControl.isAdmin(accessControlState, caller)) {
      serviceProviders.values().toArray();
    } else {
      serviceProviders.entries().filter(func((principal, profile)) {
        UserApproval.isApproved(approvalState, principal) and profile.verified and profile.isActive
      }).map(func((_, profile)) { profile }).toArray();
    };
  };

  // Booking Functions
  public shared ({ caller }) func bookService(serviceId : Nat, provider : Principal, scheduledTime : Time.Time) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can book services");
    };

    // Verify provider is approved and active
    if (not UserApproval.isApproved(approvalState, provider)) {
      Runtime.trap("Provider is not approved to receive bookings");
    };

    switch (availableServices.get(serviceId)) {
      case (null) { Runtime.trap("Service does not exist") };
      case (?service) {
        // Verify provider exists and is active
        switch (serviceProviders.get(provider)) {
          case (null) { Runtime.trap("Service provider does not exist") };
          case (?providerProfile) {
            if (not providerProfile.isActive or not providerProfile.verified) {
              Runtime.trap("Service provider is not available for bookings");
            };
            
            let booking : Booking = {
              id = nextBookingId;
              user = caller;
              provider;
              service = serviceId;
              status = #pending;
              scheduledTime;
              createdAt = Time.now();
              price = service.price;
            };
            userBookings.add(nextBookingId, booking);
            nextBookingId += 1;
            booking.id;
          };
        };
      };
    };
  };

  public shared ({ caller }) func updateBookingStatus(bookingId : Nat, status : BookingStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update booking status");
    };

    switch (userBookings.get(bookingId)) {
      case (?booking) {
        // Only the provider assigned to this booking or admin can update status
        if (booking.provider != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the assigned provider can update booking status");
        };
        
        // Provider must be approved (unless admin)
        if (booking.provider == caller and not UserApproval.isApproved(approvalState, caller) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only approved providers can update booking status");
        };

        let updatedBooking : Booking = {
          booking with
          status
        };
        userBookings.add(bookingId, updatedBooking);
      };
      case (null) { Runtime.trap("Booking not found") };
    };
  };

  public shared ({ caller }) func providerUpdateBookingStatus(bookingId : Nat, status : BookingStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update booking status");
    };

    if (not UserApproval.isApproved(approvalState, caller) and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only approved providers or admins can update booking status");
    };

    switch (userBookings.get(bookingId)) {
      case (?booking) {
        if (booking.provider != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You are not assigned to this job");
        };

        let updatedBooking : Booking = {
          booking with
          status
        };
        userBookings.add(bookingId, updatedBooking);
      };
      case (null) { Runtime.trap("Booking not found") };
    };
  };

  public query ({ caller }) func getUserBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access bookings");
    };

    userBookings.values().toArray().filter(func(booking) { booking.user == caller });
  };

  public query ({ caller }) func getProviderBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can access bookings");
    };
    
    // Provider must be approved to view their bookings (unless admin)
    if (not UserApproval.isApproved(approvalState, caller) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only approved providers can view their bookings");
    };

    userBookings.values().toArray().filter(func(booking) { booking.provider == caller });
  };

  public query ({ caller }) func getBookingsByStatus(status : BookingStatus) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all bookings by status");
    };

    userBookings.values().toArray().filter(func(booking) { booking.status == status });
  };

  public query ({ caller }) func getUserBookingsByStatus(status : BookingStatus) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access bookings");
    };

    userBookings.values().toArray().filter(func(booking) { booking.user == caller and booking.status == status });
  };

  public shared ({ caller }) func completeBookingAsUser(bookingId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can complete bookings");
    };

    switch (userBookings.get(bookingId)) {
      case (?booking) {
        if (booking.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You do not own this booking");
        };

        let updatedBooking : Booking = {
          booking with
          status = #completed;
        };
        userBookings.add(bookingId, updatedBooking);
      };
      case (null) { Runtime.trap("Booking not found") };
    };
  };

  public shared ({ caller }) func completeBookingAsProvider(bookingId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can complete bookings");
    };

    if (not UserApproval.isApproved(approvalState, caller) and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only approved providers or admins can complete bookings");
    };

    switch (userBookings.get(bookingId)) {
      case (?booking) {
        if (booking.provider != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You are not assigned to this job");
        };

        let updatedBooking : Booking = {
          booking with
          status = #completed;
        };
        userBookings.add(bookingId, updatedBooking);
      };
      case (null) { Runtime.trap("Booking does not exist") };
    };
  };

  public shared ({ caller }) func cancelBooking(bookingId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel bookings");
    };

    switch (userBookings.get(bookingId)) {
      case (?booking) {
        if (booking.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You do not own this booking");
        };

        userBookings.remove(bookingId);
      };
      case (null) { Runtime.trap("Booking does not exist") };
    };
  };

  public shared ({ caller }) func cancelBookingAsProvider(bookingId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can cancel bookings");
    };

    if (not UserApproval.isApproved(approvalState, caller) and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only approved providers or admins can cancel bookings");
    };

    switch (userBookings.get(bookingId)) {
      case (?booking) {
        if (booking.provider != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You are not assigned to this job");
        };

        userBookings.remove(bookingId);
      };
      case (null) { Runtime.trap("Booking does not exist") };
    };
  };

  public query ({ caller }) func getAvailableTimeSlotsProvider(provider : Principal) : async [TimeSlot] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view provider availability");
    };
    
    // Only show availability for approved providers (unless admin or the provider themselves)
    if (not AccessControl.isAdmin(accessControlState, caller) and caller != provider) {
      if (not UserApproval.isApproved(approvalState, provider)) {
        Runtime.trap("Provider availability not accessible");
      };
    };
    
    switch (serviceProviders.get(provider)) {
      case (?profile) { profile.availability };
      case (null) { Runtime.trap("Provider not found") };
    };
  };

  public query ({ caller }) func getAvailableTimeSlots() : async [TimeSlot] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: User must be authenticated");
    };

    // Provider must be approved to view their own availability (unless admin)
    if (not UserApproval.isApproved(approvalState, caller) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only approved providers can view their availability");
    };

    switch (serviceProviders.get(caller)) {
      case (?profile) { profile.availability };
      case (null) { Runtime.trap("Provider profile not found") };
    };
  };

  // Service Management
  public shared ({ caller }) func addService(name : Text, category : ServiceCategory, description : Text, price : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add services");
    };

    let service : ServiceListing = {
      id = nextServiceId;
      name;
      category;
      description;
      price;
    };
    availableServices.add(nextServiceId, service);

    // Add to category-specific services
    switch (categoryServices.get(category)) {
      case (?existingServices) {
        existingServices.add(nextServiceId);
        categoryServices.add(category, existingServices);
      };
      case (null) {
        let newServices = Set.singleton<Nat>(nextServiceId);
        categoryServices.add(category, newServices);
      };
    };

    nextServiceId += 1;
    service.id;
  };

  public query ({ caller }) func getServicesByCategory(category : ServiceCategory) : async [ServiceListing] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can browse services");
    };
    switch (categoryServices.get(category)) {
      case (?serviceIds) {
        serviceIds.values().flatMap(func(id) { switch (availableServices.get(id)) { case (null) { [].vals() }; case (?service) { [service].vals() } } }).toArray();
      };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getAllCategories() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view categories");
    };
    [
      "AC Repair",
      "Washing Machine",
      "Refrigerator",
      "RO (Water Purifier)",
      "Geyser",
      "Microwave",
    ];
  };

  public query ({ caller }) func getPopularCategories() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view popular categories");
    };
    [
      "AC Repair",
      "Washing Machine",
      "Refrigerator",
      "RO (Water Purifier)",
      "Geyser",
      "Microwave",
    ];
  };

  public shared ({ caller }) func updateProviderRating(provider : Principal, rating : Float) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: User must be authenticated to rate providers");
    };

    // Only approved providers can be rated
    if (not UserApproval.isApproved(approvalState, provider)) {
      Runtime.trap("Cannot rate unapproved providers");
    };

    let ratingText = rating.toText();
    if (ratingText.size() > 20) {
      Runtime.trap("Rating value too long (cannot be longer than 20 characters)");
    };

    switch (serviceProviders.get(provider)) {
      case (?profile) {
        let newRating = (profile.rating + rating) / 2.0;
        let updatedProfile : ServiceProviderProfile = {
          profile with
          rating = newRating;
          reviews = profile.reviews.concat(["Rating: " # ratingText]);
        };
        serviceProviders.add(provider, updatedProfile);
      };
      case (null) { Runtime.trap("Service provider does not exist") };
    };
  };

  public query ({ caller }) func getBooking(bookingId : Nat) : async ?Booking {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    switch (userBookings.get(bookingId)) {
      case (?booking) {
        if (booking.user == caller or booking.provider == caller or AccessControl.isAdmin(accessControlState, caller)) {
          ?booking;
        } else {
          Runtime.trap("Unauthorized: You do not have access to this booking");
        };
      };
      case (null) { null };
    };
  };

  public query ({ caller }) func getAllServices() : async [ServiceListing] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can browse all services");
    };
    availableServices.values().toArray();
  };
};
