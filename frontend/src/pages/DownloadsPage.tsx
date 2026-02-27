import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Download, Smartphone, Users, Wrench, Shield, CheckCircle2, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function DownloadsPage() {
  const baseUrl = window.location.origin;

  const apps = [
    {
      name: 'AskFix Customer',
      description: 'Browse and book trusted local technicians for home appliance repair and maintenance',
      icon: '/assets/generated/customer-app-icon.dim_200x200.png',
      color: 'blue',
      downloadUrl: `${baseUrl}/?mode=customer`,
      features: [
        'Browse service categories',
        'Book appointments with verified technicians',
        'Track booking status in real-time',
        'View booking history',
        'Rate and review service providers',
      ],
      theme: 'Blue theme optimized for customers',
    },
    {
      name: 'AskFix Technician',
      description: 'Manage your service jobs, update status, and track assignments',
      icon: '/assets/generated/technician-app-icon.dim_200x200.png',
      color: 'orange',
      downloadUrl: `${baseUrl}/?mode=technician`,
      features: [
        'View assigned bookings automatically',
        'Update job status (Pending, In Progress, Completed)',
        'Manage technician profile and specializations',
        'Track job assignments',
        'Requires admin approval to access',
      ],
      theme: 'Orange theme optimized for field work',
    },
    {
      name: 'AskFix Admin',
      description: 'Oversee all operations, manage bookings, and assign technicians',
      icon: '/assets/generated/admin-app-icon.dim_200x200.png',
      color: 'purple',
      downloadUrl: `${baseUrl}/?mode=admin`,
      features: [
        'Real-time view of all service leads',
        'Approve or reject technician registrations',
        'Assign technicians to bookings',
        'Manage service listings',
        'System-wide booking management',
      ],
      theme: 'Purple theme for administrative control',
    },
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Smartphone className="h-12 w-12 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold">Download AskFix Apps</h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Three specialized Android applications connected to the same backend for seamless real-time synchronization
          </p>
        </div>

        {/* Installation Instructions */}
        <Alert className="mb-12 max-w-4xl mx-auto border-primary/20">
          <Download className="h-5 w-5" />
          <AlertTitle className="text-lg font-semibold mb-2">How to Install on Android</AlertTitle>
          <AlertDescription>
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>Open the app link below in <strong>Chrome browser</strong> on your Android device</li>
              <li>Tap the <strong>menu icon (⋮)</strong> in the top-right corner</li>
              <li>Select <strong>"Add to Home screen"</strong> or <strong>"Install app"</strong></li>
              <li>Confirm the installation and the app will appear on your home screen</li>
              <li>All three apps connect to the same backend with real-time data sync</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* App Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {apps.map((app) => (
            <Card key={app.name} className="flex flex-col hover:shadow-xl transition-shadow">
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  <div className="relative">
                    <img
                      src={app.icon}
                      alt={`${app.name} icon`}
                      className="w-24 h-24 rounded-2xl shadow-lg"
                    />
                    <Badge
                      className="absolute -bottom-2 -right-2"
                      variant={app.color === 'blue' ? 'default' : 'secondary'}
                    >
                      {app.color === 'blue' && 'Customer'}
                      {app.color === 'orange' && 'Technician'}
                      {app.color === 'purple' && 'Admin'}
                    </Badge>
                  </div>
                </div>
                <CardTitle className="text-2xl">{app.name}</CardTitle>
                <CardDescription className="text-base">{app.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <div className="space-y-4 flex-1">
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      Key Features
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {app.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground italic">{app.theme}</p>
                  </div>
                </div>
                <div className="space-y-2 mt-6">
                  <Button
                    className="w-full gap-2"
                    size="lg"
                    onClick={() => window.open(app.downloadUrl, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open App Link
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    size="sm"
                    onClick={() => copyToClipboard(app.downloadUrl)}
                  >
                    Copy Link
                  </Button>
                  <code className="block text-xs bg-muted px-2 py-1 rounded overflow-x-auto">
                    {app.downloadUrl}
                  </code>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Technical Details */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Technical Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Synchronized Backend
                </h4>
                <p className="text-sm text-muted-foreground">
                  All three apps connect to the same Internet Computer backend canister, ensuring real-time data
                  synchronization across customer bookings, technician assignments, and admin operations.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-primary" />
                  Progressive Web Apps
                </h4>
                <p className="text-sm text-muted-foreground">
                  Built as PWAs (Progressive Web Apps), these applications work offline, receive updates automatically,
                  and provide a native app-like experience on Android devices.
                </p>
              </div>
            </div>
            <Alert>
              <AlertDescription className="text-sm">
                <strong>Note:</strong> These are web-based applications that can be installed on your Android device.
                They provide the same functionality as native apps while being instantly accessible through your browser.
                No Google Play Store installation required.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Support Section */}
        <div className="text-center mt-12 text-sm text-muted-foreground">
          <p>
            Need help? Contact support or visit our documentation for detailed installation guides.
          </p>
        </div>
      </div>
    </div>
  );
}
