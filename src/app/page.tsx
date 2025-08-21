
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InspectionHistory } from '@/components/inspection/InspectionHistory';

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-bold font-headline">История проверок</h1>
        <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href="/new-inspection">
            <PlusCircle className="mr-2 h-5 w-5" />
            Добавить отчет
          </Link>
        </Button>
      </div>
      <InspectionHistory />
    </div>
  );
}
