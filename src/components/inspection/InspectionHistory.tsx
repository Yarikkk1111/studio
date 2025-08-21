import Link from 'next/link';
import type { Inspection } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Car, Calendar, Gauge, Wrench } from 'lucide-react';

interface InspectionHistoryProps {
  inspections: Inspection[];
}

const getBadgeVariant = (assessment: string) => {
  switch (assessment) {
    case 'Отличное':
    case 'Хорошее':
      return 'default';
    case 'Требует ремонта':
      return 'secondary';
    case 'Не рекомендовано':
      return 'destructive';
    default:
      return 'outline';
  }
};

export function InspectionHistory({ inspections }: InspectionHistoryProps) {
  if (inspections.length === 0) {
    return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h2 className="text-xl font-semibold">Отчетов пока нет</h2>
            <p className="text-muted-foreground mt-2">Создайте свой первый отчет об осмотре автомобиля.</p>
        </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {inspections.map((inspection) => (
        <Link href={`/inspection/${inspection.id}`} key={inspection.id} className="block group">
          <Card className="h-full flex flex-col hover:shadow-lg hover:border-primary/50 transition-all duration-200">
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="font-headline text-2xl group-hover:text-primary transition-colors">{inspection.make} {inspection.model}</CardTitle>
                <Badge variant={getBadgeVariant(inspection.report.overallAssessment)}>
                  {inspection.report.overallAssessment}
                </Badge>
              </div>
              <CardDescription>{inspection.year}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-between space-y-4">
              <div className="text-sm text-muted-foreground space-y-2">
                <div className="flex items-center gap-2">
                  <Car className="h-4 w-4" />
                  <span>VIN: {inspection.vin}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Gauge className="h-4 w-4" />
                  <span>{inspection.mileage.toLocaleString('ru-RU')} км</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(inspection.date).toLocaleDateString('ru-RU')}</span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-sm pt-2 border-t">
                <Wrench className="h-4 w-4 mt-1 shrink-0 text-primary" />
                <p className="line-clamp-2 text-foreground/80">{inspection.report.summary}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
