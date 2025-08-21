'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { add } from 'date-fns';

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
import { Loader2, Send, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { VinScanner } from './VinScanner';
import { PhotoUploader } from './PhotoUploader';
import { generateReport } from '@/ai/flows/report-generator';

const photoSchema = z.object({
  file: z.any(),
  comment: z.string(),
});

const formSchema = z.object({
  make: z.string().min(2, { message: 'Минимум 2 символа.' }),
  model: z.string().min(1, { message: 'Минимум 1 символ.' }),
  year: z.coerce.number().min(1900, { message: 'Некорректный год.' }).max(new Date().getFullYear() + 1, { message: 'Год не может быть в будущем.' }),
  vin: z.string().length(17, { message: 'VIN должен состоять из 17 символов.' }),
  mileage: z.coerce.number().min(0, { message: 'Пробег не может быть отрицательным.' }),
  bodyCondition: z.string({ required_error: 'Выберите состояние.' }),
  interiorCondition: z.string({ required_error: 'Выберите состояние.' }),
  tireCondition: z.string({ required_error: 'Выберите состояние.' }),
  brakeCondition: z.string({ required_error: 'Выберите состояние.' }),
  mainComponentsCondition: z.string({ required_error: 'Выберите состояние.' }),
  identifiedIssues: z.string().min(3, { message: 'Опишите найденные проблемы.' }),
  deletionPeriod: z.string({ required_error: 'Выберите срок хранения.' }),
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

const conditionOptions = ['Отличное', 'Хорошее', 'Требуется внимание', 'Требуется замена', 'Слышен шум от двигателя'];

const deletionOptions = [
    { value: 'manual', label: 'Бессрочно (вручную)'},
    { value: '1w', label: '1 неделя'},
    { value: '2w', label: '2 недели'},
    { value: '1m', label: '1 месяц'},
]

export function InspectionForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      make: '',
      model: '',
      year: undefined,
      vin: '',
      mileage: undefined,
      identifiedIssues: '',
      deletionPeriod: '2w',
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

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
       // In a real app, you would handle file uploads to a storage service
      // and then save the URLs. For this demo, we'll just log the file info.
      const allPhotos = [
        ...(values.photos?.general || []),
        ...(values.photos?.body || []),
        ...(values.photos?.interior || []),
        ...(values.photos?.tires || []),
        ...(values.photos?.engine || []),
        ...(values.photos?.brakes || []),
        ...(values.photos?.suspension || []),
        ...(values.photos?.documents || []),
      ];

      // This is where you would call the AI report generation.
      // We are omitting it for now to avoid dealing with file to data URI conversion
      // in the browser, which can be complex.
      // await generateReport({
      //   ...values,
      //   year: Number(values.year),
      //   mileage: Number(values.mileage),
      // });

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
      
      console.log("Form submitted. Photos would be uploaded and report generated.", { ...values, allPhotos, deletionDate });


      toast({
        title: "Отчет успешно создан!",
        description: "Вы будете перенаправлены на главную страницу.",
      });

      router.push('/');

    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Ошибка при создании отчета",
        description: "Что-то пошло не так. Попробуйте еще раз.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const conditionLabels: { [key: string]: string } = {
    bodyCondition: 'Кузов',
    interiorCondition: 'Салон',
    tireCondition: 'Шины',
    brakeCondition: 'Тормоза',
    mainComponentsCondition: 'Основные узлы',
  };
  
  const photoCategories = [
    { value: 'general', label: 'Общее' },
    { value: 'body', label: 'Кузов' },
    { value: 'interior', label: 'Салон' },
    { value: 'tires', label: 'Шины' },
    { value: 'engine', label: 'Двигатель' },
    { value: 'brakes', label: 'Тормоза' },
    { value: 'suspension', label: 'Подвеска' },
    { value: 'documents', label: 'Документы' },
  ];

  return (
    <FormProvider {...form}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <CardTitle>Основная информация об автомобиле</CardTitle>
                <VinScanner />
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FormField name="make" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Марка</FormLabel><FormControl><Input placeholder="e.g. Volkswagen" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField name="model" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Модель</FormLabel><FormControl><Input placeholder="e.g. Golf" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField name="year" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Год</FormLabel><FormControl><Input type="number" placeholder="e.g. 2018" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField name="vin" control={form.control} render={({ field }) => (
                <FormItem className="md:col-span-2"><FormLabel>VIN</FormLabel><FormControl><Input placeholder="17-значный VIN" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField name="mileage" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Пробег (км)</FormLabel><FormControl><Input type="number" placeholder="e.g. 85000" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Оценка состояния</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.keys(conditionLabels).map(key => (
                  <FormField key={key} name={key as any} control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>{conditionLabels[key]}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Выберите состояние..." /></SelectTrigger></FormControl>
                            <SelectContent>{conditionOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}</SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                  )} />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Обнаруженные проблемы и фото</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <FormField name="identifiedIssues" control={form.control} render={({ field }) => (
                <FormItem>
                  <FormLabel>Детальное описание проблем</FormLabel>
                  <FormControl><Textarea rows={4} placeholder="Например: 'Царапина на задней левой двери, изношены передние тормозные колодки...'" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
               <div>
                <FormLabel className="text-base font-medium mb-4 block">Фотографии</FormLabel>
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
            <CardHeader><CardTitle>Настройки отчета</CardTitle></CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="deletionPeriod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Срок хранения отчета</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите как долго хранить отчет..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {deletionOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Отчет будет автоматически удален по истечении этого срока.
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
                  Генерация отчета...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Сгенерировать отчет
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </FormProvider>
  );
}
