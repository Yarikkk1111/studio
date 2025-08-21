import Link from 'next/link';
import { Car, Settings } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-card border-b sticky top-0 z-50 no-print">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary">
          <Car className="h-7 w-7" />
          <span className="font-headline">CarCheck Simplified</span>
        </Link>
        <Link href="/settings">
          <Settings className="h-6 w-6 text-muted-foreground hover:text-foreground transition-colors" />
          <span className="sr-only">Settings</span>
        </Link>
      </div>
    </header>
  );
}
