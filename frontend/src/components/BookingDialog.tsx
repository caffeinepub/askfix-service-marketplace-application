import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { useBookService } from '../hooks/useQueries';
import type { ServiceListing, ServiceProviderProfile } from '../backend';
import { Principal } from '@dfinity/principal';
import { DollarSign, User, Star } from 'lucide-react';

interface BookingDialogProps {
  service: ServiceListing;
  provider: ServiceProviderProfile;
  open: boolean;
  onClose: () => void;
}

export default function BookingDialog({ service, provider, open, onClose }: BookingDialogProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const { mutate: bookService, isPending } = useBookService();

  const handleBook = () => {
    if (!selectedDate) return;

    // Convert date to nanoseconds timestamp
    const timestamp = BigInt(selectedDate.getTime() * 1000000);

    bookService(
      {
        serviceId: service.id,
        provider: Principal.fromText(provider.contact.email), // Using a placeholder - in real app would use actual principal
        scheduledTime: timestamp,
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Book Service</DialogTitle>
          <DialogDescription>Schedule your appointment with {provider.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Service Details */}
          <div className="space-y-2">
            <h3 className="font-semibold">Service Details</h3>
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <p className="font-medium">{service.name}</p>
              <p className="text-sm text-muted-foreground">{service.description}</p>
              <div className="flex items-center gap-2 text-lg font-bold">
                <DollarSign className="h-5 w-5 text-primary" />
                ${service.price.toString()}
              </div>
            </div>
          </div>

          {/* Provider Details */}
          <div className="space-y-2">
            <h3 className="font-semibold">Technician</h3>
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  <span className="font-medium">{provider.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{provider.rating.toFixed(1)}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{provider.bio}</p>
              <p className="text-sm">
                <span className="font-medium">{provider.experience.toString()}</span> years experience
              </p>
            </div>
          </div>

          {/* Date Selection */}
          <div className="space-y-2">
            <Label>Select Date</Label>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => date < new Date()}
              className="rounded-md border"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleBook} disabled={!selectedDate || isPending} className="flex-1">
              {isPending ? 'Booking...' : 'Confirm Booking'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
