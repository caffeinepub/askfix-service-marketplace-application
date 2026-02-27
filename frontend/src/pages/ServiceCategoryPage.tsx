import { useGetServicesByCategory, useGetAllServiceProviders } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Star, Clock, DollarSign } from 'lucide-react';
import type { AppView } from '../App';
import { ServiceCategory, type ServiceListing, type ServiceProviderProfile } from '../backend';
import { useState } from 'react';
import BookingDialog from '../components/BookingDialog';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';

interface ServiceCategoryPageProps {
  category: string;
  onNavigate: (view: AppView) => void;
}

const categoryMap: Record<string, ServiceCategory> = {
  'AC Repair': ServiceCategory.acRepair,
  'Washing Machine': ServiceCategory.washingMachine,
  Refrigerator: ServiceCategory.refrigerator,
  'RO (Water Purifier)': ServiceCategory.ro,
  Geyser: ServiceCategory.geyser,
  Microwave: ServiceCategory.microwave,
};

export default function ServiceCategoryPage({ category, onNavigate }: ServiceCategoryPageProps) {
  const serviceCategory = categoryMap[category];
  const { data: services = [], isLoading: servicesLoading } = useGetServicesByCategory(serviceCategory);
  const { data: providers = [], isLoading: providersLoading } = useGetAllServiceProviders();
  const [selectedService, setSelectedService] = useState<ServiceListing | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<ServiceProviderProfile | null>(null);
  const { identity } = useInternetIdentity();

  const isAuthenticated = !!identity;

  // Filter providers by specialization
  const categoryProviders = providers.filter((p) =>
    p.specializations.some((spec) => spec === serviceCategory)
  );

  const handleBookClick = (service: ServiceListing, provider: ServiceProviderProfile) => {
    if (!isAuthenticated) {
      toast.error('Please login to book a service');
      return;
    }
    setSelectedService(service);
    setSelectedProvider(provider);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" onClick={() => onNavigate('home')} className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
          <h1 className="text-4xl font-bold mb-2">{category}</h1>
          <p className="text-lg text-muted-foreground">
            Browse available services and book a qualified technician
          </p>
        </div>

        {/* Services List */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Available Services</h2>
          {servicesLoading ? (
            <div className="text-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            </div>
          ) : services.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No services available in this category yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Card key={service.id.toString()}>
                  <CardHeader>
                    <CardTitle>{service.name}</CardTitle>
                    <CardDescription>{service.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-lg font-bold">
                        <DollarSign className="h-5 w-5 text-primary" />
                        ${service.price.toString()}
                      </div>
                      <Badge variant="secondary">{category}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Providers List */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Available Technicians</h2>
          {providersLoading ? (
            <div className="text-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            </div>
          ) : categoryProviders.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No technicians available in this category yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categoryProviders.map((provider, idx) => (
                <Card key={idx} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{provider.name}</CardTitle>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{provider.rating.toFixed(1)}</span>
                          <span className="text-sm text-muted-foreground">
                            ({provider.reviews.length} reviews)
                          </span>
                        </div>
                      </div>
                      {provider.verified && <Badge variant="secondary">Verified</Badge>}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">{provider.bio}</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{provider.experience.toString()} years experience</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span>${provider.hourlyRate.toString()}/hour</span>
                      </div>
                    </div>
                    {services.length > 0 && (
                      <Button
                        className="w-full"
                        onClick={() => handleBookClick(services[0], provider)}
                        disabled={!isAuthenticated}
                      >
                        {isAuthenticated ? 'Book Now' : 'Login to Book'}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedService && selectedProvider && (
        <BookingDialog
          service={selectedService}
          provider={selectedProvider}
          open={!!selectedService}
          onClose={() => {
            setSelectedService(null);
            setSelectedProvider(null);
          }}
        />
      )}
    </div>
  );
}
