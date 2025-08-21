
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { add } from 'date-fns';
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
import { Loader2, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PhotoUploader } from './PhotoUploader';
import { generateReport } from '@/ai/flows/report-generator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Inspection, Photo } from '@/lib/types';
import { saveInspection } from '@/lib/storage';
import { useLanguage } from '@/hooks/use-language';

const photoSchema = z.object({
  file: z.any().optional(),
  comment: z.string().optional(),
  url: z.string().optional(),
});

const paintMeasurementSchema = z.object({
  part: z.string(),
  value: z.string(),
});

const formSchema = z.object({
  make: z.string().min(2, { message: 'Минимум 2 символа.' }),
  model: z.string().min(1, { message: 'Минимум 1 символ.' }),
  year: z.coerce.number().min(1900, { message: 'Некорректный год.' }).max(new Date().getFullYear() + 1, { message: 'Год не может быть в будущем.' }),
  vin: z.string().length(17, { message: 'VIN должен состоять из 17 символов.' }),
  mileage: z.coerce.number().min(0, { message: 'Пробег не может быть отрицательным.' }),
  bodyCondition: z.string({ required_error: 'Выберите состояние.' }),
  paintMeasurements: z.array(paintMeasurementSchema),
  glassAndLighting: z.string().min(3, { message: 'Опишите состояние стекол и фар.' }),
  interiorCondition: z.string({ required_error: 'Выберите состояние.' }),
  tireCondition: z.string({ required_error: 'Выберите состояние.' }),
  brakeCondition: z.string({ required_error: 'Выберите состояние.' }),
  mainComponentsCondition: z.string({ required_error: 'Выберите состояние.' }),
  documents: z.string().min(3, { message: 'Опишите состояние документов.' }),
  identifiedIssues: z.string().min(3, { message: 'Опишите найденные проблемы.' }),
  deletionPeriod: z.string({ required_error: 'Выберите срок хранения.' }),
  language: z.string({ required_error: 'Выберите язык отчета.' }),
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
  const { t, language } = useLanguage();

  const conditionOptions = [
    t('condition_excellent'),
    t('condition_good'),
    t('condition_needs_attention'),
    t('condition_needs_replacement'),
    t('condition_engine_noise'),
  ];

  const deletionOptions = [
    { value: 'manual', label: t('storage_manual')},
    { value: '1w', label: t('storage_1w')},
    { value: '2w', label: t('storage_2w')},
    { value: '1m', label: t('storage_1m')},
  ]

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
      identifiedIssues: '',
      deletionPeriod: '2w',
      language: language,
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

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const paintworkThickness = values.paintMeasurements
          .filter(m => m.value.trim() !== '')
          .map(m => `${m.part}: ${m.value}`)
          .join('; ');

      const report = await generateReport({
        ...values,
        year: String(values.year),
        paintworkThickness,
      });

      const allPhotosRaw = [
        ...(values.photos?.general || []),
        ...(values.photos?.body || []),
        ...(values.photos?.interior || []),
        ...(values.photos?.tires || []),
        ...(values.photos?.engine || []),
        ...(values.photos?.brakes || []),
        ...(values.photos?.suspension || []),
        ...(values.photos?.documents || []),
      ];

      const processedPhotos: Photo[] = allPhotosRaw
        .filter(p => p.file)
        .map((p, index) => ({
          id: `photo-${uuidv4()}`,
          url: URL.createObjectURL(p.file), // In a real app, you'd upload this and get a URL
          comment: p.comment || '',
        }));
      
      let deletionDate: string | null = null;
      const now = new Date();
      switch (values.deletionPeriod) {
        case '1w':
          deletionDate = add(now, { weeks: 1 }).toISOString();
          break;
        case '2w':
          deletionDate = add(now, { weeks: 2 }).toISOString();
          break;
        case '1m':
          deletionDate = add(now, { months: 1 }).toISOString();
          break;
        case 'manual':
        default:
          deletionDate = null;
          break;
      }

      const newInspection: Inspection = {
        id: uuidv4(),
        date: new Date().toISOString(),
        ...values,
        year: values.year,
        paintMeasurements: values.paintMeasurements,
        photos: processedPhotos,
        report: report,
        deletionDate,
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
    mainComponentsCondition: t('main_components_label'),
  };
  
  const photoCategories = [
    { value: 'general', label: t('photo_cat_general') },
    { value: 'body', label: t('body_label') },
    { value: 'interior', label: t('interior_label') },
    { value: 'tires', label: t('tires_label') },
    { value: 'engine', label: t('photo_cat_engine') },
    { value: 'brakes', label: t('brakes_label') },
    { value: 'suspension', label: t('photo_cat_suspension') },
    { value: 'documents', label: t('documents_label') },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>{t('main_info_title')}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormField name="make" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>{t('make_label')}</FormLabel><FormControl><Input placeholder={t('make_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField name="model" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>{t('model_label')}</FormLabel><FormControl><Input placeholder={t('model_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField name="year" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>{t('year_label')}</FormLabel><FormControl><Input type="number" placeholder={t('year_placeholder')} {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField name="vin" control={form.control} render={({ field }) => (
              <FormItem className="md:col-span-2">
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
                                  <SelectContent>{conditionOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                              </Select>
                              <FormMessage />
                          </FormItem>
                      )} />
                  ))}
                  <FormField name="glassAndLighting" control={form.control} render={({ field }) => (
                      <FormItem><FormLabel>{t('glass_and_lighting_label')}</FormLabel><FormControl><Input placeholder={t('glass_and_lighting_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField name="documents" control={form.control} render={({ field }) => (
                      <FormItem><FormLabel>{t('documents_label')}</FormLabel><FormControl><Input placeholder={t('documents_placeholder')} {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
              </div>
              
              <div>
                <FormLabel className="text-base font-medium mb-4 block">{t('paint_thickness_title')}</FormLabel>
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
                                                      <Input placeholder="e.g. 110" {...field} />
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
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-8 h-auto">
                  {photoCategories.map(cat => (
                    <TabsTrigger key={cat.value} value={cat.value}>{cat.label}</TabsTrigger>
                  ))}
                </TabsList>
                {photoCategories.map(cat => (
                  <TabsContent key={cat.value} value={cat.value} className="mt-4">
                    <PhotoUploader 
                      form={form} 
                      category={cat.value as 'general' | 'body' | 'interior' | 'tires' | 'engine' | 'brakes' | 'suspension' | 'documents'} 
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
            <FormField
              control={form.control}
              name="deletionPeriod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('storage_period_label')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('storage_period_placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {deletionOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {t('storage_period_desc')}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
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
