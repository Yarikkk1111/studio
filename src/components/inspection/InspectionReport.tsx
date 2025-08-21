
'use client';

import type { Inspection } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Printer, Share2, Car, Wrench, CheckCircle, AlertTriangle, XCircle, Image as ImageIcon, MessageSquare, Paintbrush, GlassWater, FileText, Lightbulb } from 'lucide-react';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';


interface InspectionReportProps {
  inspection: Inspection;
}

const getBadgeVariant = (assessment: string) => {
  switch (assessment) {
    case 'Отличное':
    case 'Excellent':
    case 'Ausgezeichnet':
    case 'Хорошее':
    case 'Good':
    case 'Gut':
      return 'default';
    case 'Требуется ремонта':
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

const getConditionIcon = (condition: string) => {
    switch (condition) {
        case 'Отличное':
        case 'Хорошее':
        case 'Excellent':
        case 'Good':
        case 'Ausgezeichnet':
        case 'Gut':
            return <CheckCircle className="h-5 w-5 text-green-600" />;
        case 'Требуется внимание':
        case 'Needs Attention':
            return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
        case 'Требуется замена':
        case 'Needs Replacement':
        case 'Слышен шум от двигателя':
        case 'Engine Noise':
            return <XCircle className="h-5 w-5 text-red-600" />;
        default:
            return null;
    }
}

const getPaintThicknessIndicator = (valueStr: string) => {
    const value = parseInt(valueStr, 10);
    if (isNaN(value) || value < 0) return null; // Ignore non-numeric or negative values
    
    let colorClass = '';
    if (value <= 150) {
      colorClass = 'bg-green-500'; // Normal
    } else if (value <= 250) {
      colorClass = 'bg-yellow-500'; // Repainted (second layer)
    } else {
      colorClass = 'bg-red-500'; // Repaired with filler
    }
    return <span className={cn("inline-block w-3 h-3 rounded-full", colorClass)} />;
};

export function InspectionReport({ inspection }: InspectionReportProps) {
  const { toast } = useToast();
  const { t } = useLanguage();
  
  const paintMeasurements = Array.isArray(inspection.paintMeasurements) 
    ? inspection.paintMeasurements 
    : [];

  const handlePrint = () => {
    window.print();
  };
  
  const handleShare = async () => {
    const shareData = {
      title: `Отчет об осмотре ${inspection.make} ${inspection.model}`,
      text: `Подробный отчет об осмотре автомобиля ${inspection.make} ${inspection.model} ${inspection.year} г.в. (VIN: ${inspection.vin}). Итоговая оценка: ${inspection.report.overallAssessment}.`,
      url: window.location.href,
    };
    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            await navigator.clipboard.writeText(shareData.url);
            toast({
                title: "Ссылка скопирована!",
                description: "Ссылка на отчет скопирована в буфер обмена.",
            });
        }
    } catch (err) {
      console.error("Ошибка при попытке поделиться:", err);
      if ((err as Error).name !== 'AbortError') {
        toast({
            variant: "destructive",
            title: "Ошибка",
            description: "Не удалось поделиться отчетом.",
        });
      }
    }
  };


  return (
    <div className="max-w-4xl mx-auto bg-card p-4 sm:p-6 lg:p-8 rounded-lg shadow-lg print:shadow-none print:bg-white" id="report-content">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold font-headline">{inspection.make} {inspection.model}</h1>
          <p className="text-muted-foreground">{inspection.year} г.в.</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <Button variant="outline" onClick={handleShare}><Share2 className="mr-2 h-4 w-4" /> Поделиться</Button>
          <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Распечатать</Button>
        </div>
      </div>
      
      <Separator className="my-6" />

      <Card className="mb-6 print:border-none print:shadow-none">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Car className="h-5 w-5 text-primary" /> Основная информация</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
                <p className="text-muted-foreground">VIN</p>
                <p className="font-medium">{inspection.vin}</p>
            </div>
             <div>
                <p className="text-muted-foreground">Пробег</p>
                <p className="font-medium">{inspection.mileage.toLocaleString('ru-RU')} км</p>
            </div>
            <div>
                <p className="text-muted-foreground">Дата осмотра</p>
                <p className="font-medium">{new Date(inspection.date).toLocaleDateString('ru-RU')}</p>
            </div>
        </CardContent>
      </Card>
      
      <Card className="mb-6 print:border-none print:shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Paintbrush className="h-5 w-5 text-primary" /> Детальная проверка кузова</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between items-center"><span>Общее состояние кузова:</span> <span className="flex items-center gap-2 font-medium">{getConditionIcon(inspection.bodyCondition)} {inspection.bodyCondition}</span></div>
            {paintMeasurements.length > 0 && (
              <div>
                <h4 className="font-medium mb-2 mt-4">Измерение толщины ЛКП (микрон):</h4>
                <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead className="w-[50%]">Деталь</TableHead>
                          <TableHead className="text-right">Толщина</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {paintMeasurements.filter(m => m.value.trim() !== '').map((m) => (
                          <TableRow key={m.part}>
                              <TableCell>{m.part}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  {getPaintThicknessIndicator(m.value)}
                                  <span>{m.value} µm</span>
                                </div>
                              </TableCell>
                          </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card className="print:border-none print:shadow-none">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5 text-primary" /> Состояние узлов</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between items-center"><span>{t('interior_label')}:</span> <span className="flex items-center gap-2 font-medium">{getConditionIcon(inspection.interiorCondition)} {inspection.interiorCondition}</span></div>
                <div className="flex justify-between items-center"><span>{t('tires_label')}:</span> <span className="flex items-center gap-2 font-medium">{getConditionIcon(inspection.tireCondition)} {inspection.tireCondition}</span></div>
                <div className="flex justify-between items-center"><span>{t('brakes_label')}:</span> <span className="flex items-center gap-2 font-medium">{getConditionIcon(inspection.brakeCondition)} {inspection.brakeCondition}</span></div>
                <div className="flex justify-between items-center"><span>{t('main_components_label')}:</span> <span className="flex items-center gap-2 font-medium">{getConditionIcon(inspection.mainComponentsCondition)} {inspection.mainComponentsCondition}</span></div>
            </CardContent>
        </Card>
        <Card className="print:border-none print:shadow-none">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><GlassWater className="h-5 w-5 text-primary" /> Стекла, освещение и документы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between items-center"><span>{t('glass_and_lighting_label')}:</span> <span className="font-medium text-right">{inspection.glassAndLighting}</span></div>
                <div className="flex justify-between items-center"><span>{t('documents_label')}:</span> <span className="font-medium text-right">{inspection.documents}</span></div>
            </CardContent>
        </Card>
      </div>

       <Card className="mb-6 print:border-none print:shadow-none">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-primary" /> Итоговый отчет</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div>
                    <h3 className="font-semibold mb-2">{t('detailed_issues_label')}:</h3>
                    <p className="text-sm text-muted-foreground break-words">{inspection.identifiedIssues}</p>
                </div>
                <Separator />
                <div>
                    <h3 className="font-semibold mb-2">Краткое резюме:</h3>
                    <p className="text-sm text-muted-foreground break-words">{inspection.report.summary}</p>
                </div>
                 <Separator />
                <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2"><Lightbulb className="h-4 w-4" /> Рекомендации:</h3>
                    <p className="text-sm text-muted-foreground break-words">{inspection.report.recommendations}</p>
                </div>
                 <Separator />
                <div className="flex justify-between items-center pt-4">
                    <h3 className="font-semibold text-lg">Общая оценка:</h3>
                    <Badge variant={getBadgeVariant(inspection.report.overallAssessment)} className="text-base px-4 py-1.5">
                      {inspection.report.overallAssessment}
                    </Badge>
                </div>
            </CardContent>
        </Card>

      {inspection.photos && inspection.photos.length > 0 && (
        <Card className="print:border-none print:shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ImageIcon className="h-5 w-5 text-primary" /> Фотографии</CardTitle>
          </Header>
          <CardContent>
             <Carousel className="w-full max-w-full no-print">
                <CarouselContent>
                    {inspection.photos.map((photo) => (
                    <CarouselItem key={photo.id} className="md:basis-1/2 lg:basis-1/3">
                        <div className="p-1">
                        <Card>
                            <CardContent className="flex flex-col aspect-video items-center justify-center p-0 overflow-hidden rounded-lg">
                                <Image
                                    src={photo.url}
                                    alt={photo.comment}
                                    width={600}
                                    height={400}
                                    className="object-cover w-full h-full"
                                    data-ai-hint={photo['data-ai-hint']}
                                />
                            </CardContent>
                             <div className="p-4 text-sm min-h-[64px]">
                                <p className="flex items-start gap-2 text-muted-foreground">
                                    <MessageSquare className="h-4 w-4 mt-1 shrink-0" />
                                    <span className="break-words">{photo.comment}</span>
                                </p>
                             </div>
                        </Card>
                        </div>
                    </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
             <div className="print-only grid grid-cols-2 gap-4">
                {inspection.photos.map((photo) => (
                    <div key={photo.id} className="p-1 border rounded-lg">
                        <img src={photo.url} alt={photo.comment} className="w-full h-auto object-cover" />
                        <p className="mt-2 text-sm">{photo.comment}</p>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

    