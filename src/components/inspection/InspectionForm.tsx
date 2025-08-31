
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Send, Sparkles, ScanLine } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PhotoUploader } from './PhotoUploader';
import { generateReport } from '@/ai/flows/report-generator';
import { identifyCar } from '@/ai/flows/identify-car-flow';
import type { Inspection, Photo } from '@/lib/types';
import { saveInspection } from '@/lib/storage';
import { useLanguage } from '@/hooks/use-language';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AvatarUploader } from './AvatarUploader';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { VinScanner } from './VinScanner';

const photoSchema = z.object({
  file: z.any().refine(file => file instanceof File, "File is required.").optional(),
  comment: z.string().optional(),
  defects: z.array(z.object({
      x: z.number(),
      y: z.number(),
      radius: z.number(),
  })).optional()
});

const assessmentCategorySchema = z.object({
    state: z.enum(['green', 'yellow', 'red']),
    notes: z.string().optional(),
});

const formSchema = z.object({
  make: z.string().optional(),
  model: z.string().optional(),
  year: z.coerce.number().optional(),
  vin: z.string().optional(),
  mileage: z.coerce.number().optional(),
  
  paintwork: assessmentCategorySchema,
  body: assessmentCategorySchema,
  interior: assessmentCategorySchema,
  engineBay: assessmentCategorySchema,
  underbody: assessmentCategorySchema,
  engineAndTech: assessmentCategorySchema,
  glazing: assessmentCategorySchema,
  electrical: assessmentCategorySchema,
  driverAssistance: assessmentCategorySchema,
  safety: assessmentCategorySchema,
  documentsAndProofs: assessmentCategorySchema,

  paintworkThickness: z.string().optional(),
  identifiedIssues: z.string().optional(),
  language: z.string().optional(),
  avatarFile: z.any().optional(),
  photos: z.object({
    general: z.array(photoSchema).optional(),
    body: z.array(photoSchema).optional(),
    interior: z.array(photoSchema).optional(),
    tires: z.array(photoSchema).optional(),
    engine: z.array(photoSchema).optional(),
    brakes: z.array(photoSchema).optional(),
    suspension: z.array(photoSchema).optional(),
    documents: z.array(photoSchema).optional(),
  }).optional(),
});


export function InspectionForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [isVinScannerOpen, setIsVinScannerOpen] = useState(false);
  const { t, language } = useLanguage();

  const languageOptions = [
      { value: 'de', label: 'Deutsch' },
      { value: 'ru', label: 'Русский' },
      { value: 'en', label: 'English' },
  ]

  const photoCategories = [
    { value: 'general', label: t('photo_cat_general') },
    { value: 'body', label: t('photo_cat_body') },
    { value: 'interior', label: t('photo_cat_interior') },
    { value: 'tires', label: t('photo_cat_tires') },
    { value: 'engine', label: t('photo_cat_engine') },
    { value: 'brakes', label: t('photo_cat_brakes') },
    { value: 'suspension', label: t('photo_cat_suspension') },
    { value: 'documents', label: t('photo_cat_documents') },
  ] as const;

  const assessmentFields = [
    { name: 'paintwork', label: t('cat_paintwork') },
    { name: 'body', label: t('cat_body') },
    { name: 'interior', label: t('cat_interior') },
    { name: 'engineBay', label: t('cat_engineBay') },
    { name: 'underbody', label: t('cat_underbody') },
    { name: 'engineAndTech', label: t('cat_engineAndTech') },
    { name: 'glazing', label: t('cat_glazing') },
    { name: 'electrical', label: t('cat_electrical') },
    { name: 'driverAssistance', label: t('cat_driverAssistance') },
    { name: 'safety', label: t('cat_safety') },
    { name: 'documentsAndProofs', label: t('cat_documentsAndProofs') },
  ] as const;


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      make: '',
      model: '',
      year: undefined,
      vin: '',
      mileage: undefined,
      paintworkThickness: '',
      identifiedIssues: '',
      language: language,
      avatarFile: null,
      photos: {
        general: [], body: [], interior: [], tires: [], engine: [], brakes: [], suspension: [], documents: [],
      },
      paintwork: { state: 'green', notes: '' },
      body: { state: 'green', notes: '' },
      interior: { state: 'green', notes: '' },
      engineBay: { state: 'green', notes: '' },
      underbody: { state: 'green', notes: '' },
      engineAndTech: { state: 'green', notes: '' },
      glazing: { state: 'green', notes: '' },
      electrical: { state: 'green', notes: '' },
      driverAssistance: { state: 'green', notes: '' },
      safety: { state: 'green', notes: '' },
      documentsAndProofs: { state: 'green', notes: '' },
    },
  });

  const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
  };

  const handleVinScanned = (scanResult: { vin: string; vehicleData?: { make: string; model: string; year: number } }) => {
    form.setValue('vin', scanResult.vin, { shouldValidate: true });
    toast({
        title: t('vin_scanned_success_title'),
        description: t('vin_scanned_success_desc', { vin: scanResult.vin }),
    });

    if (scanResult.vehicleData) {
        const { make, model, year } = scanResult.vehicleData;
        if (make && make !== 'Unknown') form.setValue('make', make, { shouldValidate: true });
        if (model && model !== 'Unknown') form.setValue('model', model, { shouldValidate: true });
        if (year) form.setValue('year', year, { shouldValidate: true });
        toast({
            title: t('vin_decoded_success_title'),
            description: t('vin_decoded_success_desc', { make, model, year }),
        });
    }
  };

  const handleIdentifyCar = async () => {
    const avatarFile = form.getValues('avatarFile');
    if (!avatarFile || !(avatarFile instanceof File)) {
        toast({
            variant: "destructive",
            title: t('ai_identify_no_photo_title'),
            description: t('ai_identify_no_photo_desc'),
        });
        return;
    }

    setIsIdentifying(true);
    try {
        const photoDataUri = await fileToDataUrl(avatarFile);
        const result = await identifyCar({ photoDataUri });

        if (!result.isCar) {
            toast({
                variant: "destructive",
                title: t('ai_identify_not_a_car_title'),
                description: t('ai_identify_not_a_car_desc'),
            });
            return;
        }
        
        if (result.make && result.make !== 'N/A') form.setValue('make', result.make, { shouldValidate: true });
        if (result.model && result.model !== 'N/A') form.setValue('model', result.model, { shouldValidate: true });
        if (result.year && result.year !== 0) form.setValue('year', result.year, { shouldValidate: true });

        toast({
            title: t('ai_identify_success_title'),
            description: t('ai_identify_success_desc', { make: result.make, model: result.model, confidence: result.confidence }),
        });

    } catch (error) {
        console.error("Error identifying car:", error);
        toast({
            variant: "destructive",
            title: t('report_error_toast_title'),
            description: t('report_error_toast_desc'),
        });
    } finally {
        setIsIdentifying(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const { photos, avatarFile, ...baseValues } = values;

      const reportPayload = {
        ...baseValues,
        make: values.make || 'N/A',
        model: values.model || 'N/A',
        year: String(values.year) || 'N/A',
        vin: values.vin || 'N/A',
        mileage: values.mileage || 0,
        paintworkThickness: values.paintworkThickness || 'N/A',
        identifiedIssues: values.identifiedIssues || 'N/A',
        language: values.language || 'de',
        
        // Pass new assessment data as strings
        paintwork: `${values.paintwork.state}: ${values.paintwork.notes}`,
        body: `${values.body.state}: ${values.body.notes}`,
        interior: `${values.interior.state}: ${values.interior.notes}`,
        engineBay: `${values.engineBay.state}: ${values.engineBay.notes}`,
        underbody: `${values.underbody.state}: ${values.underbody.notes}`,
        engineAndTech: `${values.engineAndTech.state}: ${values.engineAndTech.notes}`,
        glazing: `${values.glazing.state}: ${values.glazing.notes}`,
        electrical: `${values.electrical.state}: ${values.electrical.notes}`,
        driverAssistance: `${values.driverAssistance.state}: ${values.driverAssistance.notes}`,
        safety: `${values.safety.state}: ${values.safety.notes}`,
        documentsAndProofs: `${values.documentsAndProofs.state}: ${values.documentsAndProofs.notes}`,
      };

      const report = await generateReport(reportPayload);

      const processedPhotos: Photo[] = [];
      for (const cat of photoCategories) {
        const categoryPhotos = values.photos?.[cat.value] || [];
        for (const p of categoryPhotos) {
          if (p.file) {
            processedPhotos.push({
              id: `photo-${uuidv4()}`,
              url: await fileToDataUrl(p.file),
              comment: p.comment || '',
              category: cat.value,
              categoryLabel: cat.label,
              defects: p.defects || []
            });
          }
        }
      }
      
      let avatarUrl: string | undefined = undefined;
      if (values.avatarFile && values.avatarFile instanceof File) {
        avatarUrl = await fileToDataUrl(values.avatarFile);
      } else if (processedPhotos.length > 0 && processedPhotos.find(p => p.category === 'general')) {
        avatarUrl = processedPhotos.find(p => p.category === 'general')?.url;
      }

      const newInspection: Inspection = {
        id: uuidv4(),
        date: new Date().toISOString(),
        make: values.make || 'Unknown',
        model: values.model || 'Unknown',
        year: values.year || new Date().getFullYear(),
        vin: values.vin || 'N/A',
        mileage: values.mileage || 0,
        
        paintwork: values.paintwork,
        body: values.body,
        interior: values.interior,
        engineBay: values.engineBay,
        underbody: values.underbody,
        engineAndTech: values.engineAndTech,
        glazing: values.glazing,
        electrical: values.electrical,
        driverAssistance: values.driverAssistance,
        safety: values.safety,
        documentsAndProofs: values.documentsAndProofs,

        paintworkThickness: values.paintworkThickness || '',
        identifiedIssues: values.identifiedIssues || 'N/A',
        photos: processedPhotos,
        avatarUrl,
        report: report,
        language: values.language || 'de',
      };

      saveInspection(newInspection);
      
      toast({
        title: t('report_created_toast_title'),
        description: t('report_created_toast_desc'),
      });
      
      router.push('/');
      router.refresh();

    } catch (error) {
      console.error(error);
      if (error instanceof Error && error.message === 'QuotaExceeded') {
        toast({
            variant: "destructive",
            title: t('storage_error_title'),
            description: t('storage_error_desc'),
            duration: 5000,
        });
      } else {
        toast({
            variant: "destructive",
            title: t('report_error_toast_title'),
            description: t('report_error_toast_desc'),
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }


  return (
    <>
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>{t('main_info_title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              <FormField
                control={form.control}
                name="avatarFile"
                render={({ field }) => (
                  <FormItem className='md:col-span-1'>
                    <FormLabel>{t('main_photo_label')}</FormLabel>
                    <FormControl>
                      <AvatarUploader
                        onFileChange={(file) => field.onChange(file)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className='md:col-span-2 space-y-6'>
                <div className='pt-9'>
                  <Button type="button" onClick={handleIdentifyCar} disabled={isIdentifying || !form.watch('avatarFile')}>
                    {isIdentifying ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    {t('ai_identify_button')}
                  </Button>
                   <p className="text-sm text-muted-foreground mt-2">{t('ai_identify_desc')}</p>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <FormField name="make" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>{t('make_label')}</FormLabel><FormControl><Input placeholder={t('make_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField name="model" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>{t('model_label')}</FormLabel><FormControl><Input placeholder={t('model_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
              </div>
            </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField name="year" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>{t('year_label')}</FormLabel><FormControl><Input type="number" placeholder={t('year_placeholder')} {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField
                    control={form.control}
                    name="vin"
                    render={({ field }) => (
                      <FormItem className="lg:col-span-2">
                        <FormLabel>{t('vin_label')}</FormLabel>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input
                              placeholder={t('vin_placeholder')}
                              {...field}
                              className="uppercase"
                            />
                          </FormControl>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => setIsVinScannerOpen(true)}
                          >
                            <ScanLine className="h-5 w-5" />
                            <span className="sr-only">{t('vin_scanner_button')}</span>
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                <FormField name="mileage" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>{t('mileage_label')}</FormLabel><FormControl><Input type="number" placeholder={t('mileage_placeholder')} {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                )} />
            </div>
          </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle>{t('condition_assessment_title')}</CardTitle></CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-8">
                    {assessmentFields.map(({ name, label }) => (
                        <div key={name} className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-6 first:pt-0 first:border-none">
                            <h3 className="text-base font-semibold md:col-span-3">{label}</h3>
                            <div className="md:col-span-1">
                                 <FormField
                                    control={form.control}
                                    name={`${name}.state`}
                                    render={({ field }) => (
                                    <FormItem className="space-y-3">
                                        <FormControl>
                                        <RadioGroup
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                            className="flex flex-row space-x-4"
                                        >
                                            <FormItem className="flex items-center space-x-2 space-y-0">
                                                <FormControl><RadioGroupItem value="green" className="text-green-500 border-green-500" /></FormControl>
                                                <FormLabel className="font-normal">{t('state_green')}</FormLabel>
                                            </FormItem>
                                            <FormItem className="flex items-center space-x-2 space-y-0">
                                                <FormControl><RadioGroupItem value="yellow" className="text-yellow-500 border-yellow-500" /></FormControl>
                                                <FormLabel className="font-normal">{t('state_yellow')}</FormLabel>
                                            </FormItem>
                                            <FormItem className="flex items-center space-x-2 space-y-0">
                                                <FormControl><RadioGroupItem value="red" className="text-red-500 border-red-500" /></FormControl>
                                                <FormLabel className="font-normal">{t('state_red')}</FormLabel>
                                            </FormItem>
                                        </RadioGroup>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <FormField
                                    control={form.control}
                                    name={`${name}.notes`}
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Textarea placeholder={t('notes_placeholder', { category: label.toLowerCase() })} {...field} rows={3}/>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                <FormDescription className="mt-2 text-xs">
                                   {t(`cat_desc_${name}`)}
                                </FormDescription>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>{t('paint_thickness_title')}</CardTitle>
             <FormDescription>{t('paint_thickness_desc')}</FormDescription>
          </CardHeader>
          <CardContent>
            <FormField name="paintworkThickness" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormControl><Textarea rows={5} placeholder={t('paint_thickness_placeholder')} {...field} /></FormControl>
                    <FormMessage />
                </FormItem>
            )} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t('issues_and_photos_title')}</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <FormField name="identifiedIssues" control={form.control} render={({ field }) => (
              <FormItem>
                <FormLabel>{t('detailed_issues_label')}</FormLabel>
                <FormControl><Textarea rows={4} placeholder={t('detailed_issues_placeholder')} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
             <div>
              <FormLabel className="text-base font-medium mb-4 block">{t('photos_label')}</FormLabel>
               <Tabs defaultValue="general" className="w-full">
                <ScrollArea className="w-full whitespace-nowrap">
                    <TabsList className="inline-flex h-auto">
                      {photoCategories.map(cat => (
                        <TabsTrigger key={cat.value} value={cat.value}>{cat.label}</TabsTrigger>
                      ))}
                    </TabsList>
                </ScrollArea>
                {photoCategories.map(cat => (
                  <TabsContent key={cat.value} value={cat.value} className="mt-4">
                    <PhotoUploader 
                      form={form} 
                      category={cat.value} 
                    />
                  </TabsContent>
                ))}
              </Tabs>
             </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader><CardTitle>{t('report_settings_title')}</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('report_language_label')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('report_language_placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {languageOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {t('report_language_desc')}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={isSubmitting || isIdentifying} className="w-full sm:w-auto">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('generating_report_button')}
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                {t('generate_report_button')}
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
    <VinScanner 
        isOpen={isVinScannerOpen}
        onClose={() => setIsVinScannerOpen(false)}
        onScan={handleVinScanned}
    />
    </>
  );
}
