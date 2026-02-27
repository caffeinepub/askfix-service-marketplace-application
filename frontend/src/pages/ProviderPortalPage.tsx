import {
  useGetCallerServiceProviderProfile,
  useGetProviderBookings,
  useProviderUpdateBookingStatus,
  useIsCallerApproved,
} from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, DollarSign, User, CheckCircle, PlayCircle, AlertCircle, Clock3 } from 'lucide-react';
import { BookingStatus } from '../backend';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';

export default function ProviderPortalPage() {
  const { data: providerProfile, isLoading: profileLoading } = useGetCallerServiceProviderProfile();
  const { data: isApproved, isLoading: approvalLoading } = useIsCallerApproved();
  const { data: bookings = [], isLoading: bookingsLoading } = useGetProviderBookings();
  const { mutate: updateStatus } = useProviderUpdateBookingStatus();
  const { identity } = useInternetIdentity();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">Please login to access the provider portal</p>
            <Button onClick={() => toast.info('Click Login in the header to continue')}>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (profileLoading || approvalLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        </div>
      </div>
    );
  }

  if (!providerProfile) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">
              You need to register as a service provider to access this portal
            </p>
            <Button>Register as Provider</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show pending approval message if not approved
  if (!isApproved) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="border-orange-500/20">
          <CardContent className="py-12 text-center">
            <Clock3 className="h-16 w-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Approval Pending</h2>
            <p className="text-lg text-muted-foreground mb-4">
              Your service provider registration is awaiting admin approval.
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              You will be able to access the provider portal and receive bookings once your application is approved.
            </p>
            <Badge variant="secondary" className="text-base px-4 py-2">
              <Clock3 className="h-4 w-4 mr-2" />
              Status: Pending Review
            </Badge>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingJobs = bookings.filter((b) => b.status === BookingStatus.pending);
  const inProgressJobs = bookings.filter((b) => b.status === BookingStatus.inProgress);
  const completedJobs = bookings.filter((b) => b.status === BookingStatus.completed);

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

  const handleStartJob = (bookingId: bigint) => {
    updateStatus({ bookingId, status: BookingStatus.inProgress });
  };

  const handleCompleteJob = (bookingId: bigint) => {
    updateStatus({ bookingId, status: BookingStatus.completed });
  };

  const JobCard = ({ booking }: { booking: any }) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Job #{booking.id.toString()}</CardTitle>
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
          <span className="truncate">Customer: {booking.user.toString().slice(0, 20)}...</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <DollarSign className="h-4 w-4 text-primary" />
          <span>${booking.price.toString()}</span>
        </div>
        <div className="flex gap-2">
          {booking.status === BookingStatus.pending && (
            <Button className="flex-1 gap-2" onClick={() => handleStartJob(booking.id)}>
              <PlayCircle className="h-4 w-4" />
              Start Job
            </Button>
          )}
          {booking.status === BookingStatus.inProgress && (
            <Button className="flex-1 gap-2" onClick={() => handleCompleteJob(booking.id)}>
              <CheckCircle className="h-4 w-4" />
              Complete Job
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Provider Stats */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">Provider Portal</h1>
            <p className="text-lg text-muted-foreground">Welcome back, {providerProfile.name}</p>
          </div>
          <Badge className="bg-green-500">
            <CheckCircle className="h-4 w-4 mr-2" />
            Approved
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Jobs</CardDescription>
              <CardTitle className="text-3xl">{bookings.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending</CardDescription>
              <CardTitle className="text-3xl">{pendingJobs.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>In Progress</CardDescription>
              <CardTitle className="text-3xl">{inProgressJobs.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-3xl">{completedJobs.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* Jobs List */}
      {bookingsLoading ? (
        <div className="text-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg text-muted-foreground">No jobs assigned yet</p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="pending">Pending ({pendingJobs.length})</TabsTrigger>
            <TabsTrigger value="in-progress">In Progress ({inProgressJobs.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedJobs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            {pendingJobs.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">No pending jobs</CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingJobs.map((booking) => (
                  <JobCard key={booking.id.toString()} booking={booking} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="in-progress" className="space-y-4">
            {inProgressJobs.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">No jobs in progress</CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {inProgressJobs.map((booking) => (
                  <JobCard key={booking.id.toString()} booking={booking} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completedJobs.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">No completed jobs</CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedJobs.map((booking) => (
                  <JobCard key={booking.id.toString()} booking={booking} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
