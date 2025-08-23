
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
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
import { Loader2, Send, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PhotoUploader } from './PhotoUploader';
import { generateReport } from '@/ai/flows/report-generator';
import { identifyCar } from '@/ai/flows/identify-car-flow';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Inspection, Photo } from '@/lib/types';
import { saveInspection } from '@/lib/storage';
import { useLanguage } from '@/hooks/use-language';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AvatarUploader } from './AvatarUploader';

const photoSchema = z.object({
  file: z.any().refine(file => file instanceof File, "File is required.").optional(),
  comment: z.string().optional(),
  defects: z.array(z.object({
      x: z.number(),
      y: z.number(),
      radius: z.number(),
  })).optional()
});

const paintMeasurementSchema = z.object({
  part: z.string(),
  value: z.string(),
});

const formSchema = z.object({
  make: z.string().optional(),
  model: z.string().optional(),
  year: z.coerce.number().optional(),
  vin: z.string().optional(),
  mileage: z.coerce.number().optional(),
  bodyCondition: z.string().optional(),
  paintMeasurements: z.array(paintMeasurementSchema).optional(),
  glassAndLighting: z.string().optional(),
  interiorCondition: z.string().optional(),
  tireCondition: z.string().optional(),
  brakeCondition: z.string().optional(),
  suspensionCondition: z.string().optional(),
  mainComponentsCondition: z.string().optional(),
  computerDiagnostics: z.string().optional(),
  documents: z.string().optional(),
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
  const { t, language } = useLanguage();

  const conditionOptions = [
    { value: 'excellent', label: t('condition_excellent') },
    { value: 'good', label: t('condition_good') },
    { value: 'needs_attention', label: t('condition_needs_attention') },
    { value: 'needs_replacement', label: t('condition_needs_replacement') },
    { value: 'engine_noise', label: t('condition_engine_noise') },
  ];

  const languageOptions = [
      { value: 'de', label: 'Deutsch' },
      { value: 'ru', label: 'Русский' },
      { value: 'en', label: 'English' },
  ]

  const carParts = [
      t('part_hood'),
      t('part_roof'),
      t('part_trunk_lid'),
      t('part_front_bumper'),
      t('part_rear_bumper'),
      t('part_front_left_fender'),
      t('part_front_left_door'),
      t('part_rear_left_door'),
      t('part_rear_left_fender'),
      t('part_front_right_fender'),
      t('part_front_right_door'),
      t('part_rear_right_door'),
      t('part_rear_right_fender'),
  ];
  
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      make: '',
      model: '',
      year: undefined,
      vin: '',
      mileage: undefined,
      paintMeasurements: carParts.map(part => ({ part, value: '' })),
      glassAndLighting: '',
      documents: '',
      computerDiagnostics: '',
      identifiedIssues: '',
      language: language,
      avatarFile: null,
      photos: {
        general: [],
        body: [],
        interior: [],
        tires: [],
        engine: [],
        brakes: [],
        suspension: [],
        documents: [],
      }
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "paintMeasurements",
  });

  const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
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
      const paintworkThickness = (values.paintMeasurements || [])
          .filter(m => m.value && m.value.trim() !== '')
          .map(m => `${m.part}: ${m.value}`)
          .join('; ');
      
      const { photos, avatarFile, ...restOfValues } = values;
      
      const getConditionLabel = (key?: string) => {
        if (!key) return 'N/A';
        return conditionOptions.find(opt => opt.value === key)?.label || key;
      }

      const reportPayload = {
        ...restOfValues,
        make: values.make || 'N/A',
        model: values.model || 'N/A',
        year: String(values.year) || 'N/A',
        vin: values.vin || 'N/A',
        mileage: values.mileage || 0,
        bodyCondition: getConditionLabel(values.bodyCondition),
        paintworkThickness: paintworkThickness || 'N/A',
        glassAndLighting: values.glassAndLighting || 'N/A',
        interiorCondition: getConditionLabel(values.interiorCondition),
        tireCondition: getConditionLabel(values.tireCondition),
        brakeCondition: getConditionLabel(values.brakeCondition),
        suspensionCondition: getConditionLabel(values.suspensionCondition),
        mainComponentsCondition: getConditionLabel(values.mainComponentsCondition),
        computerDiagnostics: values.computerDiagnostics || 'N/A',
        documents: values.documents || 'N/A',
        identifiedIssues: values.identifiedIssues || 'N/A',
        language: values.language || 'de',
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
        bodyCondition: values.bodyCondition || 'N/A',
        paintMeasurements: values.paintMeasurements || [],
        glassAndLighting: values.glassAndLighting || 'N/A',
        interiorCondition: values.interiorCondition || 'N/A',
        tireCondition: values.tireCondition || 'N/A',
        brakeCondition: values.brakeCondition || 'N/A',
        suspensionCondition: values.suspensionCondition || 'N/A',
        mainComponentsCondition: values.mainComponentsCondition || 'N/A',
        computerDiagnostics: values.computerDiagnostics || 'N/A',
        documents: values.documents || 'N/A',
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
      toast({
        variant: "destructive",
        title: t('report_error_toast_title'),
        description: t('report_error_toast_desc'),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const conditionLabels: { [key: string]: string } = {
    bodyCondition: t('body_label'),
    interiorCondition: t('interior_label'),
    tireCondition: t('tires_label'),
    brakeCondition: t('brakes_label'),
    suspensionCondition: t('suspension_label'),
    mainComponentsCondition: t('main_components_label'),
  };

  return (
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
                <FormField name="vin" control={form.control} render={({ field }) => (
                <FormItem className="lg:col-span-2">
                    <FormLabel>{t('vin_label')}</FormLabel>
                    <FormControl>
                    <Input placeholder={t('vin_placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )} />
                <FormField name="mileage" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>{t('mileage_label')}</FormLabel><FormControl><Input type="number" placeholder={t('mileage_placeholder')} {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                )} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t('condition_assessment_title')}</CardTitle></CardHeader>
          <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.keys(conditionLabels).map(key => (
                      <FormField key={key} name={key as any} control={form.control} render={({ field }) => (
                          <FormItem>
                              <FormLabel>{conditionLabels[key]}</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl><SelectTrigger><SelectValue placeholder={t('condition_placeholder')} /></SelectTrigger></FormControl>
                                  <SelectContent>
                                    {conditionOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                                  </SelectContent>
                              </Select>
                              <FormMessage />
                          </FormItem>
                      )} />
                  ))}
              </div>
               <div>
                  <FormLabel className="text-base font-medium mb-4 block pt-6 border-t mt-6">{t('paint_thickness_title')}</FormLabel>
                   <Card>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[200px]">{t('part_header')}</TableHead>
                                <TableHead>{t('thickness_header')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {fields.map((field, index) => (
                                <TableRow key={field.id}>
                                    <TableCell className="font-medium">{field.part}</TableCell>
                                    <TableCell>
                                        <FormField
                                            control={form.control}
                                            name={`paintMeasurements.${index}.value`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input placeholder="e.g. 110 µm" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                     </Table>
                   </Card>
                </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t('additional_checks_title')}</CardTitle></CardHeader>
          <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField name="glassAndLighting" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>{t('glass_and_lighting_label')}</FormLabel><FormControl><Input placeholder={t('glass_and_lighting_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField name="documents" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>{t('documents_label')}</FormLabel><FormControl><Input placeholder={t('documents_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField name="computerDiagnostics" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('computer_diagnostics_label')}</FormLabel>
                        <FormControl><Textarea rows={3} placeholder={t('computer_diagnostics_placeholder')} {...field} /></FormControl>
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
  );
}

    
