
'use client';

import type { Inspection, Photo, TrafficLightState, AssessmentCategory } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Printer, Share2, Car, Wrench, CheckCircle, AlertTriangle, XCircle, ImageIcon, MessageSquare, Paintbrush, Download, Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';
import LZString from 'lz-string';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import dynamic from 'next/dynamic';
import { PaintScheme } from './PaintScheme';

const PhotoWithDefects = dynamic(() => import('./ClientPhotoComponents').then(mod => mod.PhotoWithDefectsClient), {
    ssr: false,
    loading: () => <div className="aspect-video w-full bg-muted animate-pulse rounded-lg" />
});

interface InspectionReportProps {
  inspection: Inspection;
}

export function InspectionReport({ inspection }: InspectionReportProps) {
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState<Photo | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const openModal = (photo: Photo) => {
    setModalImage(photo);
    setIsModalOpen(true);
  }

  const groupedPhotos = useMemo(() => {
    if (!inspection.photos) return {};
    return inspection.photos.reduce((acc, photo) => {
      const category = photo.category || 'general';
      if (!acc[category]) {
        acc[category] = {
            label: photo.categoryLabel || t(`photo_cat_${category}`) || category,
            photos: [],
        };
      }
      acc[category].photos.push(photo);
      return acc;
    }, {} as Record<string, { label: string; photos: Photo[] }>);
  }, [inspection.photos, t]);

  const parsedPaintMeasurements = useMemo(() => {
    if (!inspection.paintworkThickness) return [];
    
    const measurements = [];
    const partMappings: Record<string, string> = {
        [t('part_hood').toLowerCase()]: 'Hood',
        [t('part_roof').toLowerCase()]: 'Roof',
        [t('part_trunk_lid').toLowerCase()]: 'Trunk Lid',
        [t('part_front_left_fender').toLowerCase()]: 'Front Left Fender',
        [t('part_front_left_door').toLowerCase()]: 'Front Left Door',
        [t('part_rear_left_door').toLowerCase()]: 'Rear Left Door',
        [t('part_rear_left_fender').toLowerCase()]: 'Rear Left Fender',
        [t('part_front_right_fender').toLowerCase()]: 'Front Right Fender',
        [t('part_front_right_door').toLowerCase()]: 'Front Right Door',
        [t('part_rear_right_door').toLowerCase()]: 'Rear Right Door',
        [t('part_rear_right_fender').toLowerCase()]: 'Rear Right Fender',
    };
    
    const partNames = Object.keys(partMappings).join('|');
    const regex = new RegExp(`(${partNames})\\s*[:\\-]?\\s*(\\d+)`, 'gi');
    
    let match;
    while ((match = regex.exec(inspection.paintworkThickness)) !== null) {
      const partKey = match[1].trim().toLowerCase();
      const partName = partMappings[partKey];
      const value = match[2].trim();
      if (partName) {
         measurements.push({ part: partName, value });
      }
    }
    
    return measurements;
  }, [inspection.paintworkThickness, t]);

  if (!inspection) {
    return null;
  }
  
  const getBadgeVariant = (assessment?: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    if (!assessment) return 'outline';
    const lowerCaseAssessment = assessment.toLowerCase();
  
    const good = ['отличное', 'excellent', 'ausgezeichnet', 'хорошее', 'good', 'gut'];
    const needsRepair = ['требует ремонта', 'needs repair', 'reparaturbedürftig'];
    const notRecommended = ['не рекомендовано', 'not recommended', 'nicht empfohlen'];
  
    if (good.some(term => lowerCaseAssessment.includes(term))) return 'default';
    if (needsRepair.some(term => lowerCaseAssessment.includes(term))) return 'secondary';
    if (notRecommended.some(term => lowerCaseAssessment.includes(term))) return 'destructive';
    
    return 'outline';
  };
  
  const getPaintThicknessIndicator = (valueStr?: string) => {
    if (!valueStr) return { icon: null, color: '' };
    const value = parseInt(valueStr, 10);
    if (isNaN(value) || value < 0) return { icon: null, color: '' };

    if (value <= 150) {
      return { icon: <CheckCircle className="h-4 w-4 text-green-500" />, color: 'text-green-500' };
    } else if (value <= 250) {
      return { icon: <AlertTriangle className="h-4 w-4 text-yellow-500" />, color: 'text-yellow-500' };
    } else {
      return { icon: <AlertTriangle className="h-4 w-4 text-red-500" />, color: 'text-red-500' };
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = async () => {
    const reportElement = document.getElementById('report-content');
    if (!reportElement) return;

    setIsExporting(true);

    try {
        document.body.classList.add('exporting-pdf');

        const canvas = await html2canvas(reportElement, {
            scale: 2,
            useCORS: true,
            onclone: (document) => {
                const clonedReport = document.getElementById('report-content');
                if (clonedReport) {
                    clonedReport.classList.remove('print:shadow-none');
                    clonedReport.classList.remove('print:bg-white');
                }
            }
        });

        document.body.classList.remove('exporting-pdf');

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;
        const widthInPdf = pdfWidth;
        const heightInPdf = widthInPdf / ratio;
        
        let heightLeft = heightInPdf;
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, widthInPdf, heightInPdf);
        heightLeft -= pdfHeight;

        while (heightLeft > 0) {
            position = heightLeft - heightInPdf;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, widthInPdf, heightInPdf);
            heightLeft -= pdfHeight;
        }

        const fileName = `Inspection-Report-${inspection.make}-${inspection.model}-${new Date(inspection.date).toLocaleDateString('sv-SE')}.pdf`;
        pdf.save(fileName);
        
    } catch (error) {
        console.error("Error exporting to PDF:", error);
        toast({
            variant: "destructive",
            title: "PDF Export Error",
            description: "An error occurred while generating the PDF.",
        });
    } finally {
        setIsExporting(false);
    }
};

  const handleShare = async () => {
     try {
        const dataToCompress = { ...inspection, photos: inspection.photos.map(({ url, ...photo }) => photo) };
        if (inspection.avatarUrl) {
            dataToCompress.avatarUrl = inspection.avatarUrl;
        }
        
        const jsonString = JSON.stringify(dataToCompress);
        const compressed = LZString.compressToEncodedURIComponent(jsonString);
        
        const url = new URL(window.location.origin);
        url.pathname = '/shared-inspection';
        url.searchParams.set('data', compressed);

        if (url.toString().length > 8000) { 
             toast({
                variant: "destructive",
                title: t('share_error_title'),
                description: t('share_error_desc'),
            });
            return;
        }

        const shareData = {
            title: t('share_title', { make: inspection.make, model: inspection.model }),
            text: t('share_text', {
                make: inspection.make,
                model: inspection.model,
                year: inspection.year.toString(),
                vin: inspection.vin,
                assessment: inspection.report.overallAssessment || 'N/A',
                recommendations: inspection.report.recommendations || 'N/A'
            }),
            url: url.toString(),
        };

        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            await navigator.clipboard.writeText(url.toString());
            toast({
                title: t('share_copy_title'),
                description: t('share_copy_desc_url'),
            });
        }
    } catch (err) {
        console.error("Error sharing:", err);
        toast({
            variant: "destructive",
            title: t('share_error_title'),
            description: t('share_error_desc'),
        });
    }
  };

  const locale = language === 'en' ? 'en-US' : language === 'de' ? 'de-DE' : 'ru-RU';
  const report = inspection.report || {};
  const photos = inspection.photos || [];
  
  const assessmentCategories = [
    { key: 'paintwork', category: inspection.paintwork },
    { key: 'body', category: inspection.body },
    { key: 'interior', category: inspection.interior },
    { key: 'engineBay', category: inspection.engineBay },
    { key: 'underbody', category: inspection.underbody },
    { key: 'engineAndTech', category: inspection.engineAndTech },
    { key: 'glazing', category: inspection.glazing },
    { key: 'electrical', category: inspection.electrical },
    { key: 'driverAssistance', category: inspection.driverAssistance },
    { key: 'safety', category: inspection.safety },
    { key: 'documentsAndProofs', category: inspection.documentsAndProofs },
  ];

  const TrafficLightIndicator = ({ state }: { state: TrafficLightState }) => {
    const colorClasses = {
      green: 'bg-green-500',
      yellow: 'bg-yellow-500',
      red: 'bg-red-500',
    };
    return (
        <div className={cn("w-5 h-5 rounded-full shrink-0", colorClasses[state])} />
    );
  };
  

  return (
    <>
    <div className="max-w-4xl mx-auto bg-card p-4 sm:p-6 lg:p-8 rounded-lg shadow-lg print:shadow-none print:bg-white" id="report-content">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold font-headline">{inspection.make || ''} {inspection.model || ''}</h1>
          <p className="text-muted-foreground">{t('year_suffix', { year: inspection.year?.toString() || 'N/A' })}</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <Button variant="outline" onClick={handleShare}><Share2 className="mr-2 h-4 w-4" />{t('share_button')}</Button>
          <Button variant="outline" onClick={handleExportPdf} disabled={isExporting}>
            {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            {isExporting ? t('pdf_exporting') : t('pdf_export_button')}
          </Button>
          <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" />{t('print_button')}</Button>
        </div>
      </div>
      
      <Separator className="my-6" />

      <Card className="mb-6 print:border-none print:shadow-none">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Car className="h-5 w-5 text-primary" />{t('main_info_title')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="md:col-span-1">
                {inspection.avatarUrl && (
                    <Image
                        src={inspection.avatarUrl}
                        alt={`${inspection.make} ${inspection.model}`}
                        width={400}
                        height={300}
                        className="rounded-lg object-cover w-full aspect-[4/3]"
                        data-ai-hint="car side"
                    />
                )}
            </div>
            <div className="md:col-span-2 grid grid-cols-2 gap-4">
                <div>
                    <p className="text-muted-foreground">VIN</p>
                    <p className="font-medium break-all">{inspection.vin || '-'}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">{t('mileage_label')}</p>
                    <p className="font-medium">{(inspection.mileage || 0).toLocaleString(locale)} km</p>
                </div>
                <div>
                    <p className="text-muted-foreground">{t('inspection_date_label')}</p>
                    <p className="font-medium">{inspection.date ? new Date(inspection.date).toLocaleDateString(locale) : '-'}</p>
                </div>
                <div>
                    <p className="text-muted-foreground">{t('report_language_label')}</p>
                    <p className="font-medium uppercase">{inspection.language || '-'}</p>
                </div>
            </div>
        </CardContent>
      </Card>
      
      <Card className="mb-6 print:border-none print:shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5 text-primary" />{t('condition_assessment_title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {assessmentCategories.map(({ key, category }) => {
            if (!category) return null;
            return (
              <div key={key} className="grid grid-cols-12 gap-4 items-start pt-4 first:pt-0 border-t first:border-none">
                  <div className="col-span-12 md:col-span-4 flex items-center gap-3">
                    <TrafficLightIndicator state={category.state} />
                    <h4 className="font-semibold">{t(`cat_${key}`)}</h4>
                  </div>
                  <div className="col-span-12 md:col-span-8 space-y-1">
                    <p className="text-sm text-muted-foreground italic">{t(`cat_desc_${key}_${category.state}`)}</p>
                    {category.notes && <p className="text-sm font-medium"><strong>{t('notes_title')}:</strong> {category.notes}</p>}
                  </div>
              </div>
            )
          })}
        </CardContent>
      </Card>


      {parsedPaintMeasurements.length > 0 && (
        <Card className="mb-6 print:border-none print:shadow-none">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Paintbrush className="h-5 w-5 text-primary" />{t('paint_thickness_title')}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                    <div className='flex justify-center items-center'>
                        <PaintScheme measurements={parsedPaintMeasurements} />
                    </div>
                    <div>
                        <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[60%]">{t('part_header')}</TableHead>
                                <TableHead className="text-right">{t('thickness_header')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {parsedPaintMeasurements.map((m, index) => {
                                const indicator = getPaintThicknessIndicator(m.value);
                                return(
                                <TableRow key={index}>
                                    <TableCell>{t(`part_${m.part.toLowerCase().replace(/\s+/g, '_').replace(/-/g, '_')}`)}</TableCell>
                                    <TableCell className="text-right">
                                        <div className={cn("flex items-center justify-end gap-2 font-medium", indicator.color)}>
                                        <span>{m.value} µm</span>
                                        {indicator.icon}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )})}
                        </TableBody>
                        </Table>
                    </div>
                </div>
                 <div className="mt-6 border-t pt-4">
                    <h4 className="font-semibold mb-2">{t('legend_title')}</h4>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span>{t('legend_original')} (до 150 µm)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            <span>{t('legend_repaint')} (151-250 µm)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                             <span>{t('legend_filler')} (&gt; 250 µm)</span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
      )}


       <Card className="mb-6 print:border-none print:shadow-none">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-primary" />{t('final_report_title')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div>
                    <h3 className="font-semibold mb-2">{t('detailed_issues_label')}:</h3>
                    <p className="text-sm text-muted-foreground break-words">{inspection.identifiedIssues || '-'}</p>
                </div>
                {report && Object.keys(report).length > 0 && <>
                  <Separator />
                  <div>
                      <h3 className="font-semibold mb-2">{t('summary_label')}:</h3>
                      <p className="text-sm text-muted-foreground break-words">{report.summary || '-'}</p>
                  </div>
                  <Separator />
                  <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">{t('recommendations_label')}:</h3>
                      <p className="text-sm text-muted-foreground break-words">{report.recommendations || '-'}</p>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center pt-4">
                      <h3 className="font-semibold text-lg">{t('overall_assessment_label')}:</h3>
                      <Badge variant={getBadgeVariant(report.overallAssessment)} className="text-base px-4 py-1.5">
                        {report.overallAssessment || '-'}
                      </Badge>
                  </div>
                </>}
            </CardContent>
        </Card>

      {photos.length > 0 && (
        <Card className="print:border-none print:shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ImageIcon className="h-5 w-5 text-primary" />{t('photos_label')}</CardTitle>
          </CardHeader>
          <CardContent>
             <Tabs defaultValue={Object.keys(groupedPhotos)[0]} className="w-full no-print">
                <ScrollArea className="w-full whitespace-nowrap">
                    <TabsList className="inline-flex h-auto">
                        {Object.keys(groupedPhotos).map(catKey => (
                            <TabsTrigger key={catKey} value={catKey}>
                                {groupedPhotos[catKey].label} ({groupedPhotos[catKey].photos.length})
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </ScrollArea>
                {Object.keys(groupedPhotos).map(catKey => (
                    <TabsContent key={catKey} value={catKey} className="mt-4">
                        <Carousel className="w-full max-w-full" opts={{ loop: groupedPhotos[catKey].photos.length > 1 }}>
                            <CarouselContent>
                                {groupedPhotos[catKey].photos.map((photo) => (
                                    <CarouselItem key={photo.id} className="md:basis-1/2 lg:basis-1/3">
                                        <div className="p-1">
                                            <Card>
                                                <CardContent className="flex flex-col aspect-video items-center justify-center p-0 overflow-hidden rounded-lg cursor-pointer" onClick={() => openModal(photo)}>
                                                    <PhotoWithDefects photo={photo} onClick={() => openModal(photo)} />
                                                </CardContent>
                                                <div className="p-4 text-sm min-h-[64px]">
                                                    {photo.comment && (
                                                      <p className="flex items-start gap-2 text-muted-foreground">
                                                          <MessageSquare className="h-4 w-4 mt-0.5 shrink-0" />
                                                          <span className="break-words">{photo.comment}</span>
                                                      </p>
                                                    )}
                                                </div>
                                            </Card>
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                             {groupedPhotos[catKey].photos.length > 1 && <>
                                <CarouselPrevious />
                                <CarouselNext />
                             </>}
                        </Carousel>
                    </TabsContent>
                ))}
             </Tabs>
             <div className="print-only hidden">
                {Object.keys(groupedPhotos).map(catKey => (
                    <div key={`print-${catKey}`} className="mb-6 break-inside-avoid">
                        <h3 className="font-bold text-lg mb-2 border-b pb-2">{groupedPhotos[catKey].label}</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {groupedPhotos[catKey].photos.map((photo) => (
                                <div key={photo.id} className="p-1 border rounded-lg break-inside-avoid">
                                     <div className="relative w-full">
                                        <img src={photo.url} alt={photo.comment || 'Inspection photo'} className="w-full h-auto object-cover rounded-md" />
                                        {(photo.defects || []).length > 0 && (
                                            <div className="absolute inset-0">
                                                {(photo.defects || []).map((defect, i) => (
                                                    <div 
                                                        key={i}
                                                        className="absolute border-2 border-red-500 rounded-full"
                                                        style={{
                                                            left: `calc(${defect.x * 100}% - ${defect.radius}px)`,
                                                            top: `calc(${defect.y * 100}% - ${defect.radius}px)`,
                                                            width: `${defect.radius * 2}px`,
                                                            height: `${defect.radius * 2}px`,
                                                            backgroundColor: 'rgba(255,0,0,0.3)'
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                     </div>
                                    {photo.comment && <p className="mt-2 text-sm">{photo.comment}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl p-2 no-print">
            {modalImage && <img src={modalImage.url} alt={modalImage.comment || ''} className="max-h-[80vh] w-auto mx-auto"/>}
        </DialogContent>
    </Dialog>
    </>
  );
}

    