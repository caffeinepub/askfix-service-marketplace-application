import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  UserProfile,
  ServiceProviderProfile,
  ServiceListing,
  Booking,
  BookingStatus,
  ServiceCategory,
  TimeSlot,
  UserApprovalInfo,
  ApprovalStatus,
} from '../backend';
import { Principal } from '@dfinity/principal';
import { toast } from 'sonner';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

// Admin Queries
export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

// Approval Queries
export function useIsCallerApproved() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isApproved'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerApproved();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useListApprovals() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserApprovalInfo[]>({
    queryKey: ['approvals'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listApprovals();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10000, // Auto-refresh every 10 seconds
  });
}

export function useSetApproval() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, status }: { user: Principal; status: ApprovalStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setApproval(user, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['allProviders'] });
      toast.success('Provider approval status updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update approval: ${error.message}`);
    },
  });
}

// Service Provider Queries
export function useGetCallerServiceProviderProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ServiceProviderProfile | null>({
    queryKey: ['currentProviderProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerServiceProviderProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useRegisterAsServiceProvider() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: ServiceProviderProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerAsServiceProvider(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentProviderProfile'] });
      queryClient.invalidateQueries({ queryKey: ['isApproved'] });
      toast.success('Registration submitted! Awaiting admin approval.');
    },
    onError: (error: Error) => {
      toast.error(`Failed to register: ${error.message}`);
    },
  });
}

export function useUpdateServiceProviderProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: ServiceProviderProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateServiceProviderProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentProviderProfile'] });
      toast.success('Profile updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update profile: ${error.message}`);
    },
  });
}

export function useGetAllServiceProviders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ServiceProviderProfile[]>({
    queryKey: ['allProviders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllServiceProviders();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Service Queries
export function useGetAllServices() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ServiceListing[]>({
    queryKey: ['allServices'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllServices();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetServicesByCategory(category: ServiceCategory) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ServiceListing[]>({
    queryKey: ['services', category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getServicesByCategory(category);
    },
    enabled: !!actor && !actorFetching,
  });
}

// Booking Queries
export function useGetUserBookings() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Booking[]>({
    queryKey: ['userBookings'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserBookings();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10000, // Auto-refresh every 10 seconds
  });
}

export function useGetProviderBookings() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Booking[]>({
    queryKey: ['providerBookings'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProviderBookings();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10000, // Auto-refresh every 10 seconds
  });
}

export function useBookService() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      serviceId,
      provider,
      scheduledTime,
    }: {
      serviceId: bigint;
      provider: Principal;
      scheduledTime: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.bookService(serviceId, provider, scheduledTime);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBookings'] });
      queryClient.invalidateQueries({ queryKey: ['providerBookings'] });
      toast.success('Service booked successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to book service: ${error.message}`);
    },
  });
}

export function useUpdateBookingStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: bigint; status: BookingStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateBookingStatus(bookingId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBookings'] });
      queryClient.invalidateQueries({ queryKey: ['providerBookings'] });
      toast.success('Booking status updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });
}

export function useProviderUpdateBookingStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: bigint; status: BookingStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.providerUpdateBookingStatus(bookingId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['providerBookings'] });
      queryClient.invalidateQueries({ queryKey: ['userBookings'] });
      toast.success('Job status updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });
}

export function useCancelBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.cancelBooking(bookingId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBookings'] });
      queryClient.invalidateQueries({ queryKey: ['providerBookings'] });
      toast.success('Booking cancelled');
    },
    onError: (error: Error) => {
      toast.error(`Failed to cancel booking: ${error.message}`);
    },
  });
}

export function useGetServiceProviderProfile(provider: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ServiceProviderProfile | null>({
    queryKey: ['providerProfile', provider?.toString()],
    queryFn: async () => {
      if (!actor || !provider) return null;
      return actor.getServiceProviderProfile(provider);
    },
    enabled: !!actor && !actorFetching && !!provider,
  });
}
