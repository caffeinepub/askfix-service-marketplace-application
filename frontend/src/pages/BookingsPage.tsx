import { useGetUserBookings, useCancelBooking, useGetCallerServiceProviderProfile } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, DollarSign, User, X } from 'lucide-react';
import { BookingStatus } from '../backend';
import { useState } from 'react';
import ProviderRegistrationDialog from '../components/ProviderRegistrationDialog';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';

export default function BookingsPage() {
  const { data: bookings = [], isLoading } = useGetUserBookings();
  const { data: providerProfile } = useGetCallerServiceProviderProfile();
  const { mutate: cancelBooking } = useCancelBooking();
  const [showProviderDialog, setShowProviderDialog] = useState(false);
  const { identity } = useInternetIdentity();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">Please login to view your bookings</p>
            <Button onClick={() => toast.info('Click Login in the header to continue')}>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingBookings = bookings.filter((b) => b.status === BookingStatus.pending);
  const inProgressBookings = bookings.filter((b) => b.status === BookingStatus.inProgress);
  const completedBookings = bookings.filter((b) => b.status === BookingStatus.completed);

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.pending:
        return <Badge variant="secondary">Pending</Badge>;
      case BookingStatus.inProgress:
        return <Badge className="bg-blue-500">In Progress</Badge>;
      case BookingStatus.completed:
        return <Badge className="bg-green-500">Completed</Badge>;
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const handleCancel = (bookingId: bigint) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      cancelBooking(bookingId);
    }
  };

  const BookingCard = ({ booking }: { booking: any }) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Booking #{booking.id.toString()}</CardTitle>
            <CardDescription>Service ID: {booking.service.toString()}</CardDescription>
          </div>
          {getStatusBadge(booking.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span>{formatDate(booking.scheduledTime)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>{formatTime(booking.scheduledTime)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="truncate">Provider: {booking.provider.toString().slice(0, 20)}...</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <DollarSign className="h-4 w-4 text-primary" />
          <span>${booking.price.toString()}</span>
        </div>
        {booking.status === BookingStatus.pending && (
          <Button
            variant="destructive"
            size="sm"
            className="w-full gap-2"
            onClick={() => handleCancel(booking.id)}
          >
            <X className="h-4 w-4" />
            Cancel Booking
          </Button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">My Bookings</h1>
          <p className="text-lg text-muted-foreground">Manage your service appointments</p>
        </div>
        {!providerProfile && (
          <Button onClick={() => setShowProviderDialog(true)}>Become a Service Provider</Button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">You don't have any bookings yet</p>
            <Button>Browse Services</Button>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="upcoming">
              Upcoming ({pendingBookings.length + inProgressBookings.length})
            </TabsTrigger>
            <TabsTrigger value="in-progress">In Progress ({inProgressBookings.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedBookings.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {pendingBookings.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No upcoming bookings
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingBookings.map((booking) => (
                  <BookingCard key={booking.id.toString()} booking={booking} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="in-progress" className="space-y-4">
            {inProgressBookings.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No bookings in progress
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {inProgressBookings.map((booking) => (
                  <BookingCard key={booking.id.toString()} booking={booking} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completedBookings.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No completed bookings
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedBookings.map((booking) => (
                  <BookingCard key={booking.id.toString()} booking={booking} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      <ProviderRegistrationDialog open={showProviderDialog} onClose={() => setShowProviderDialog(false)} />
    </div>
  );
}
