import Link from 'next/link';
import { Car } from 'lucide-react';
import { ThemeSwitcher } from './ThemeSwitcher';

export function Header() {
  return (
    <header className="bg-card border-b sticky top-0 z-50 no-print">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary">
          <Car className="h-7 w-7" />
          <span className="font-headline">CarCheck Simplified</span>
        </Link>
        <ThemeSwitcher />
      </div>
    </header>
  );
}
