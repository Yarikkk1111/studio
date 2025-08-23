
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Inspection } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Car, Calendar, Gauge, Trash2, Wrench } from 'lucide-react';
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
import { getInspections, deleteInspection } from '@/lib/storage';
import { useLanguage } from '@/hooks/use-language';
import { Skeleton } from '@/components/ui/skeleton';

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
  const [loading, setLoading] = useState(true);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [inspectionToDelete, setInspectionToDelete] = useState<string | null>(null);

  useEffect(() => {
    // Data is fetched only on the client-side
    setInspections(getInspections());
    setLoading(false);
  }, []);

  const sortedInspections = useMemo(() => {
    return [...inspections].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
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

  if (loading) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
                <Card key={i} className="h-full flex flex-col">
                    <div className="grid grid-cols-3">
                        <div className="col-span-1">
                            <Skeleton className="h-full w-full" />
                        </div>
                        <div className="col-span-2 flex flex-col p-4 space-y-2">
                             <Skeleton className="h-6 w-3/4" />
                             <Skeleton className="h-4 w-1/4" />
                             <Skeleton className="h-5 w-1/2 mt-2" />
                             <div className="space-y-2 pt-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                             </div>
                        </div>
                    </div>
                     <div className="p-4 border-t">
                        <Skeleton className="h-8 w-full" />
                    </div>
                </Card>
            ))}
        </div>
    )
  }

  if (sortedInspections.length === 0) {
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
        {sortedInspections.map((inspection) => (
          <div key={inspection.id} className="relative group">
            <Link href={`/inspection/${inspection.id}`} className="block">
              <Card className="h-full flex flex-col hover:shadow-lg hover:border-primary/50 transition-all duration-200 overflow-hidden">
                <div className="grid grid-cols-3">
                    <div className="col-span-1 relative">
                       <Image
                          src={inspection.avatarUrl || 'https://placehold.co/400x400.png'}
                          alt={`${inspection.make} ${inspection.model}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 33vw, (max-width: 1200px) 25vw, 20vw"
                          data-ai-hint="car side"
                        />
                    </div>
                    <div className="col-span-2 flex flex-col">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="font-headline text-xl group-hover:text-primary transition-colors pr-10">{inspection.make} {inspection.model}</CardTitle>
                          </div>
                          <CardDescription>{inspection.year}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow flex flex-col justify-between space-y-2 text-xs">
                          <div>
                            <Badge variant={getBadgeVariant(inspection.report.overallAssessment)}>
                              {inspection.report.overallAssessment}
                            </Badge>
                          </div>
                           <div className="text-muted-foreground space-y-1 pt-2">
                            <div className="flex items-center gap-2">
                              <Gauge className="h-3 w-3" />
                              <span>{inspection.mileage.toLocaleString(language === 'en' ? 'en-US' : 'ru-RU')} km</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="h-3 w-3" />
                              <span>{new Date(inspection.date).toLocaleDateString(language === 'en' ? 'en-US' : 'ru-RU')}</span>
                            </div>
                          </div>
                        </CardContent>
                    </div>
                </div>
                <div className="p-4 border-t text-sm">
                   <div className="flex items-start gap-2">
                    <Wrench className="h-4 w-4 mt-1 shrink-0 text-primary" />
                    <p className="line-clamp-2 text-foreground/80">{inspection.report.summary}</p>
                  </div>
                </div>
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
