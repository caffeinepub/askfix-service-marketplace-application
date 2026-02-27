import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Wrench, Shield } from 'lucide-react';
import type { AppMode } from '../App';

interface AppSelectorProps {
  onSelectMode: (mode: AppMode) => void;
}

export default function AppSelector({ onSelectMode }: AppSelectorProps) {
  const handleSelect = (mode: AppMode) => {
    if (mode) {
      localStorage.setItem('askfix-app-mode', mode);
      onSelectMode(mode);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img
              src="/assets/generated/askfix-logo-transparent.dim_200x200.png"
              alt="AskFix"
              className="h-16 w-16"
            />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              AskFix
            </h1>
          </div>
          <p className="text-xl text-muted-foreground">Select Your Application</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Customer App */}
          <Card className="group cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 border-2 hover:border-primary">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                <Users className="h-10 w-10 text-blue-500" />
              </div>
              <CardTitle className="text-2xl">Customer App</CardTitle>
              <CardDescription className="text-base">Browse and book services</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                <li>• Browse service categories</li>
                <li>• Book appointments</li>
                <li>• Track booking status</li>
                <li>• View booking history</li>
              </ul>
              <Button className="w-full" size="lg" onClick={() => handleSelect('customer')}>
                Open Customer App
              </Button>
            </CardContent>
          </Card>

          {/* Technician App */}
          <Card className="group cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 border-2 hover:border-primary">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-orange-500/10 flex items-center justify-center group-hover:bg-orange-500/20 transition-colors">
                <Wrench className="h-10 w-10 text-orange-500" />
              </div>
              <CardTitle className="text-2xl">Technician App</CardTitle>
              <CardDescription className="text-base">Manage jobs and assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                <li>• View assigned jobs</li>
                <li>• Update job status</li>
                <li>• Complete bookings</li>
                <li>• Manage availability</li>
              </ul>
              <Button className="w-full" size="lg" onClick={() => handleSelect('technician')}>
                Open Technician App
              </Button>
            </CardContent>
          </Card>

          {/* Admin App */}
          <Card className="group cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 border-2 hover:border-primary">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-purple-500/10 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                <Shield className="h-10 w-10 text-purple-500" />
              </div>
              <CardTitle className="text-2xl">Admin App</CardTitle>
              <CardDescription className="text-base">Oversee all operations</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                <li>• View all service leads</li>
                <li>• Assign technicians</li>
                <li>• Manage bookings</li>
                <li>• System oversight</li>
              </ul>
              <Button className="w-full" size="lg" onClick={() => handleSelect('admin')}>
                Open Admin App
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>All apps connect to the same backend with synchronized data</p>
        </div>
      </div>
    </div>
  );
}
