import { useGetUserBookings, useIsCallerAdmin, useListApprovals, useSetApproval } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Calendar,
  Clock,
  DollarSign,
  User,
  TrendingUp,
  Briefcase,
  CheckCircle,
  AlertCircle,
  UserCheck,
  UserX,
  Clock3,
} from 'lucide-react';
import { BookingStatus, ApprovalStatus } from '../backend';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';

export default function AdminPortalPage() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminCheckLoading } = useIsCallerAdmin();
  const { data: allBookings = [], isLoading: bookingsLoading } = useGetUserBookings();
  const { data: approvals = [], isLoading: approvalsLoading } = useListApprovals();
  const { mutate: setApproval, isPending: isUpdatingApproval } = useSetApproval();
  const [refreshInterval, setRefreshInterval] = useState<number | null>(null);

  const isAuthenticated = !!identity;

  // Auto-refresh bookings every 10 seconds for real-time updates
  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      const interval = window.setInterval(() => {
        setRefreshInterval(Date.now());
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, isAdmin]);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">Please login to access the admin portal</p>
            <Button onClick={() => toast.info('Click Login in the header to continue')}>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (adminCheckLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <p className="text-lg text-muted-foreground mb-4">
              Access Denied: You do not have administrator privileges
            </p>
            <Button variant="outline" onClick={() => (window.location.href = '/')}>
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingBookings = allBookings.filter((b) => b.status === BookingStatus.pending);
  const inProgressBookings = allBookings.filter((b) => b.status === BookingStatus.inProgress);
  const completedBookings = allBookings.filter((b) => b.status === BookingStatus.completed);

  const pendingApprovals = approvals.filter((a) => a.status === ApprovalStatus.pending);
  const approvedProviders = approvals.filter((a) => a.status === ApprovalStatus.approved);
  const rejectedProviders = approvals.filter((a) => a.status === ApprovalStatus.rejected);

  const handleApprove = (principal: string) => {
    setApproval({ user: principal as any, status: ApprovalStatus.approved });
  };

  const handleReject = (principal: string) => {
    if (confirm('Are you sure you want to reject this provider?')) {
      setApproval({ user: principal as any, status: ApprovalStatus.rejected });
    }
  };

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

  const getApprovalBadge = (status: ApprovalStatus) => {
    switch (status) {
      case ApprovalStatus.pending:
        return <Badge variant="secondary">Pending</Badge>;
      case ApprovalStatus.approved:
        return <Badge className="bg-green-500">Approved</Badge>;
      case ApprovalStatus.rejected:
        return <Badge variant="destructive">Rejected</Badge>;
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
          <span className="truncate">Customer: {booking.user.toString().slice(0, 15)}...</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Briefcase className="h-4 w-4 text-muted-foreground" />
          <span className="truncate">Provider: {booking.provider.toString().slice(0, 15)}...</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <DollarSign className="h-4 w-4 text-primary" />
          <span>${booking.price.toString()}</span>
        </div>
      </CardContent>
    </Card>
  );

  const ApprovalCard = ({ approval }: { approval: any }) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">Provider Application</CardTitle>
            <CardDescription className="text-xs break-all">{approval.principal.toString()}</CardDescription>
          </div>
          {getApprovalBadge(approval.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {approval.status === ApprovalStatus.pending && (
          <div className="flex gap-2">
            <Button
              size="sm"
              className="flex-1 gap-2"
              onClick={() => handleApprove(approval.principal.toString())}
              disabled={isUpdatingApproval}
            >
              <UserCheck className="h-4 w-4" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              className="flex-1 gap-2"
              onClick={() => handleReject(approval.principal.toString())}
              disabled={isUpdatingApproval}
            >
              <UserX className="h-4 w-4" />
              Reject
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Admin Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-lg text-muted-foreground">System Overview & Management</p>
          </div>
          <Badge variant="outline" className="text-sm">
            <div className="h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse" />
            Live Updates
          </Badge>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Total Bookings</CardDescription>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </div>
              <CardTitle className="text-3xl">{allBookings.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Pending Leads</CardDescription>
                <AlertCircle className="h-4 w-4 text-yellow-500" />
              </div>
              <CardTitle className="text-3xl">{pendingBookings.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>In Progress</CardDescription>
                <Briefcase className="h-4 w-4 text-blue-500" />
              </div>
              <CardTitle className="text-3xl">{inProgressBookings.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardDescription>Pending Approvals</CardDescription>
                <Clock3 className="h-4 w-4 text-orange-500" />
              </div>
              <CardTitle className="text-3xl">{pendingApprovals.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* Provider Approvals Section */}
      <div className="mb-8">
        <Card className="border-orange-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock3 className="h-5 w-5 text-orange-500" />
              Provider Approvals
            </CardTitle>
            <CardDescription>Review and approve service provider registrations</CardDescription>
          </CardHeader>
          <CardContent>
            {approvalsLoading ? (
              <div className="text-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
              </div>
            ) : (
              <Tabs defaultValue="pending" className="space-y-4">
                <TabsList className="grid w-full max-w-md grid-cols-3">
                  <TabsTrigger value="pending">Pending ({pendingApprovals.length})</TabsTrigger>
                  <TabsTrigger value="approved">Approved ({approvedProviders.length})</TabsTrigger>
                  <TabsTrigger value="rejected">Rejected ({rejectedProviders.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="space-y-4">
                  {pendingApprovals.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No pending provider approvals</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {pendingApprovals.map((approval) => (
                        <ApprovalCard key={approval.principal.toString()} approval={approval} />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="approved" className="space-y-4">
                  {approvedProviders.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No approved providers</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {approvedProviders.map((approval) => (
                        <ApprovalCard key={approval.principal.toString()} approval={approval} />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="rejected" className="space-y-4">
                  {rejectedProviders.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No rejected providers</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {rejectedProviders.map((approval) => (
                        <ApprovalCard key={approval.principal.toString()} approval={approval} />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Service Leads Section */}
      <div className="mb-8">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Real-Time Service Leads
            </CardTitle>
            <CardDescription>New customer bookings appear here automatically</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingBookings.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No pending service leads at the moment</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingBookings.slice(0, 6).map((booking) => (
                  <BookingCard key={booking.id.toString()} booking={booking} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* All Bookings */}
      {bookingsLoading ? (
        <div className="text-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
        </div>
      ) : (
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="all">All ({allBookings.length})</TabsTrigger>
            <TabsTrigger value="pending">Pending ({pendingBookings.length})</TabsTrigger>
            <TabsTrigger value="in-progress">In Progress ({inProgressBookings.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedBookings.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {allBookings.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">No bookings yet</CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allBookings.map((booking) => (
                  <BookingCard key={booking.id.toString()} booking={booking} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            {pendingBookings.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">No pending bookings</CardContent>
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
                <CardContent className="py-8 text-center text-muted-foreground">No bookings in progress</CardContent>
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
                <CardContent className="py-8 text-center text-muted-foreground">No completed bookings</CardContent>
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
    </div>
  );
}
