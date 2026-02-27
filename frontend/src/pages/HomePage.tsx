import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, Wind, Droplets, Refrigerator, Waves, Flame, Microwave, Smartphone, Download } from 'lucide-react';
import type { AppView, AppMode } from '../App';
import { ServiceCategory } from '../backend';

interface HomePageProps {
  onNavigate: (view: AppView) => void;
  appMode?: AppMode;
}

const categories = [
  {
    name: 'AC Repair',
    description: 'Professional air conditioning repair and maintenance services',
    icon: Wind,
    image: '/assets/generated/ac-repair-hero.dim_800x600.jpg',
    category: ServiceCategory.acRepair,
  },
  {
    name: 'Washing Machine',
    description: 'Expert washing machine repair and servicing',
    icon: Droplets,
    image: '/assets/generated/washing-machine-service.dim_400x300.jpg',
    category: ServiceCategory.washingMachine,
  },
  {
    name: 'Refrigerator',
    description: 'Refrigerator repair and maintenance services',
    icon: Refrigerator,
    image: '/assets/generated/refrigerator-service.dim_400x300.jpg',
    category: ServiceCategory.refrigerator,
  },
  {
    name: 'RO (Water Purifier)',
    description: 'RO water purifier installation and repair',
    icon: Waves,
    image: '/assets/generated/ro-water-purifier-service.dim_400x300.jpg',
    category: ServiceCategory.ro,
  },
  {
    name: 'Geyser',
    description: 'Geyser installation, repair and maintenance',
    icon: Flame,
    image: '/assets/generated/geyser-service.dim_400x300.jpg',
    category: ServiceCategory.geyser,
  },
  {
    name: 'Microwave',
    description: 'Microwave oven repair and servicing',
    icon: Microwave,
    image: '/assets/generated/microwave-service.dim_400x300.jpg',
    category: ServiceCategory.microwave,
  },
];

export default function HomePage({ onNavigate, appMode }: HomePageProps) {
  const getAppDownloadUrl = () => {
    const baseUrl = window.location.origin;
    if (appMode === 'customer') return `${baseUrl}/?mode=customer`;
    if (appMode === 'technician') return `${baseUrl}/?mode=technician`;
    if (appMode === 'admin') return `${baseUrl}/?mode=admin`;
    return baseUrl;
  };

  const getAppName = () => {
    if (appMode === 'customer') return 'AskFix Customer';
    if (appMode === 'technician') return 'AskFix Technician';
    if (appMode === 'admin') return 'AskFix Admin';
    return 'AskFix';
  };

  return (
    <div className="min-h-screen">
      {/* Mobile App Notice with Download Instructions */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border-b">
        <div className="container mx-auto px-4 py-3">
          <Alert className="border-primary/20 bg-background/50">
            <Smartphone className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">
                    Install {getAppName()} on Android
                  </span>
                  <Download className="h-4 w-4 text-primary flex-shrink-0" />
                </div>
                <p className="text-xs text-muted-foreground">
                  Open this link in Chrome on your Android device, tap the menu (⋮), then select "Add to Home screen" or "Install app"
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <code className="text-xs bg-muted px-2 py-1 rounded flex-1 overflow-x-auto">
                    {getAppDownloadUrl()}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(getAppDownloadUrl());
                    }}
                  >
                    Copy
                  </Button>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Find Trusted{' '}
                <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  Local Technicians
                </span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground">
                Connect with verified service professionals for all your home appliance needs. Fast, reliable, and
                affordable.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="gap-2" onClick={() => onNavigate('bookings')}>
                  Get Started
                  <ArrowRight className="h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => onNavigate('downloads' as any)}>
                  Download Apps
                </Button>
              </div>
            </div>
            <div className="relative">
              <img
                src="/assets/generated/ac-repair-hero.dim_800x600.jpg"
                alt="Professional technician"
                className="rounded-2xl shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Services</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Browse our service categories and find the perfect technician for your appliance needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Card
                  key={category.name}
                  className="group cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1"
                  onClick={() => onNavigate({ view: 'category', category: category.name })}
                >
                  <CardHeader className="p-0">
                    <div className="relative h-48 overflow-hidden rounded-t-lg">
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover transition-transform group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="flex items-center gap-2 text-white">
                          <Icon className="h-6 w-6" />
                          <h3 className="text-xl font-bold">{category.name}</h3>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <CardDescription className="mb-4">{category.description}</CardDescription>
                    <Button variant="ghost" className="w-full gap-2 group-hover:gap-3 transition-all">
                      Browse Services
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose AskFix?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We make it easy to find and book trusted service professionals
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Wind className="h-5 w-5 text-primary" />
                  </div>
                  Verified Professionals
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  All technicians are thoroughly vetted and verified to ensure quality service
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Droplets className="h-5 w-5 text-primary" />
                  </div>
                  Fast Booking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Book services in minutes with our streamlined booking process
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Refrigerator className="h-5 w-5 text-primary" />
                  </div>
                  Transparent Pricing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Know exactly what you'll pay before booking - no hidden fees</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
