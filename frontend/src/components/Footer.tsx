import { Heart } from 'lucide-react';
import type { AppMode } from '../App';

interface FooterProps {
  appMode: AppMode;
}

export default function Footer({ appMode }: FooterProps) {
  const getAppName = () => {
    switch (appMode) {
      case 'customer':
        return 'AskFix Customer';
      case 'technician':
        return 'AskFix Technician';
      case 'admin':
        return 'AskFix Admin';
      default:
        return 'AskFix';
    }
  };

  return (
    <footer className="border-t bg-muted/30 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-2">
            © 2025 {getAppName()}. Built with <Heart className="h-4 w-4 text-red-500 fill-red-500" /> using{' '}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
