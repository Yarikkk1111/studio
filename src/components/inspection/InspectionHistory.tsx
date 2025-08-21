'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { Inspection } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Car, Calendar, Gauge, Wrench, Trash2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { formatDistanceToNow, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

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

export function InspectionHistory({ inspections: initialInspections }: InspectionHistoryProps) {
  const [inspections, setInspections] = useState(initialInspections);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [inspectionToDelete, setInspectionToDelete] = useState<string | null>(null);

  const activeInspections = useMemo(() => {
    const now = new Date();
    return inspections.filter(inspection => {
      if (!inspection.deletionDate) return true; // Keep manual deletion reports
      return now < parseISO(inspection.deletionDate); // Keep non-expired reports
    });
  }, [inspections]);

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      setInspectionToDelete(id);
      setIsAlertOpen(true);
  };
  
  const confirmDelete = () => {
    if (inspectionToDelete) {
        setInspections(inspections.filter(i => i.id !== inspectionToDelete));
        // In a real app, you would also call an API to delete from the backend.
    }
    setIsAlertOpen(false);
    setInspectionToDelete(null);
  }

  if (activeInspections.length === 0) {
    return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h2 className="text-xl font-semibold">Отчетов пока нет</h2>
            <p className="text-muted-foreground mt-2">Создайте свой первый отчет об осмотре автомобиля.</p>
        </div>
    )
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {activeInspections.map((inspection) => (
          <div key={inspection.id} className="relative group">
            <Link href={`/inspection/${inspection.id}`} className="block">
              <Card className="h-full flex flex-col hover:shadow-lg hover:border-primary/50 transition-all duration-200">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="font-headline text-2xl group-hover:text-primary transition-colors pr-10">{inspection.make} {inspection.model}</CardTitle>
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
                    {inspection.deletionDate && (
                       <div className="flex items-center gap-2 text-xs text-amber-600">
                          <Clock className="h-4 w-4" />
                          <span>Удаление через {formatDistanceToNow(parseISO(inspection.deletionDate), { locale: ru })}</span>
                       </div>
                    )}
                  </div>
                  <div className="flex items-start gap-2 text-sm pt-2 border-t">
                    <Wrench className="h-4 w-4 mt-1 shrink-0 text-primary" />
                    <p className="line-clamp-2 text-foreground/80">{inspection.report.summary}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
             <Button 
                variant="destructive" 
                size="icon" 
                className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => handleDeleteClick(e, inspection.id)}
            >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Удалить отчет</span>
            </Button>
          </div>
        ))}
      </div>
       <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Вы уверены?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие необратимо. Отчет будет удален навсегда.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setInspectionToDelete(null)}>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
