
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import type { Inspection } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Car, Calendar, Gauge, Trash2, Clock, Wrench } from 'lucide-react';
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
import { ru, enUS, de } from 'date-fns/locale';
import { getInspections, deleteInspection } from '@/lib/storage';
import { useLanguage } from '@/hooks/use-language';

const locales: { [key: string]: Locale } = { ru, en: enUS, de };

const getBadgeVariant = (assessment: string) => {
  switch (assessment) {
    case 'Отличное':
    case 'Excellent':
    case 'Ausgezeichnet':
    case 'Хорошее':
    case 'Good':
    case 'Gut':
      return 'default';
    case 'Требует ремонта':
    case 'Needs Repair':
    case 'Reparaturbedürftig':
      return 'secondary';
    case 'Не рекомендовано':
    case 'Not Recommended':
    case 'Nicht empfohlen':
      return 'destructive';
    default:
      return 'outline';
  }
};

export function InspectionHistory() {
  const { t, language } = useLanguage();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [inspectionToDelete, setInspectionToDelete] = useState<string | null>(null);

  useEffect(() => {
    setInspections(getInspections());
  }, []);

  const activeInspections = useMemo(() => {
    const now = new Date();
    return inspections.filter(inspection => {
      if (!inspection.deletionDate) return true; 
      try {
        const deletionDate = parseISO(inspection.deletionDate);
        return now < deletionDate;
      } catch (error) {
        console.error("Invalid deletion date for inspection:", inspection.id);
        return true; 
      }
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [inspections]);

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      setInspectionToDelete(id);
      setIsAlertOpen(true);
  };
  
  const confirmDelete = () => {
    if (inspectionToDelete) {
        deleteInspection(inspectionToDelete);
        setInspections(getInspections()); // Re-fetch inspections after deletion
    }
    setIsAlertOpen(false);
    setInspectionToDelete(null);
  }

  if (activeInspections.length === 0) {
    return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h2 className="text-xl font-semibold">{t('no_reports_title')}</h2>
            <p className="text-muted-foreground mt-2">{t('no_reports_desc')}</p>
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
                      <span>{inspection.mileage.toLocaleString(language === 'en' ? 'en-US' : 'ru-RU')} km</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(inspection.date).toLocaleDateString(language === 'en' ? 'en-US' : 'ru-RU')}</span>
                    </div>
                    {inspection.deletionDate && (
                       <div className="flex items-center gap-2 text-xs text-amber-600">
                          <Clock className="h-4 w-4" />
                          <span>{t('delete_in')} {formatDistanceToNow(parseISO(inspection.deletionDate), { locale: locales[language] })}</span>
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
                <span className="sr-only">{t('delete_button')}</span>
            </Button>
          </div>
        ))}
      </div>
       <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirm_delete_title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('confirm_delete_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setInspectionToDelete(null)}>{t('cancel_button')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>{t('delete_button')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
