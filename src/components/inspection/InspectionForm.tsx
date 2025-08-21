'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider, useFieldArray } from 'react-hook-form';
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
import { Loader2, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { VinScanner } from './VinScanner';
import { PhotoUploader } from './PhotoUploader';
import { generateReport } from '@/ai/flows/report-generator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const photoSchema = z.object({
  file: z.any(),
  comment: z.string(),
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

const conditionOptions = ['Отличное', 'Хорошее', 'Требуется внимание', 'Требуется замена', 'Слышен шум от двигателя'];

const deletionOptions = [
    { value: 'manual', label: 'Бессрочно (вручную)'},
    { value: '1w', label: '1 неделя'},
    { value: '2w', label: '2 недели'},
    { value: '1m', label: '1 месяц'},
]

const languageOptions = [
    { value: 'de', label: 'Deutsch' },
    { value: 'ru', label: 'Русский' },
    { value: 'en', label: 'English' },
]

const carParts = [
    "Капот", "Крыша", "Крышка багажника", 
    "Переднее левое крыло", "Передняя левая дверь", "Задняя левая дверь", "Заднее левое крыло",
    "Переднее правое крыло", "Передняя правая дверь", "Задняя правая дверь", "Заднее правое крыло",
    "Передний бампер", "Задний бампер"
];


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
      paintMeasurements: carParts.map(part => ({ part, value: '' })),
      glassAndLighting: '',
      documents: '',
      identifiedIssues: '',
      deletionPeriod: '2w',
      language: 'de',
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
      // Serialize paint measurements for the AI prompt
      const paintworkThickness = values.paintMeasurements
          .filter(m => m.value.trim() !== '')
          .map(m => `${m.part}: ${m.value}`)
          .join('; ');

      const report = await generateReport({
        ...values,
        paintworkThickness,
      });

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
      
      console.log("Form submitted. Report Generated.", { ...values, report, allPhotos, deletionDate });


      toast({
        title: "Отчет успешно создан!",
        description: "Вы будете перенаправлены на главную страницу.",
      });
      
      // In a real app, you would save the new inspection to your database
      // and the history page would fetch the updated list.
      // For now, we just redirect. The new report won't appear in the list.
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
                <FormItem><FormLabel>Год</FormLabel><FormControl><Input type="number" placeholder="e.g. 2018" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField name="vin" control={form.control} render={({ field }) => (
                <FormItem className="md:col-span-2"><FormLabel>VIN</FormLabel><FormControl><Input placeholder="17-значный VIN" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField name="mileage" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Пробег (км)</FormLabel><FormControl><Input type="number" placeholder="e.g. 85000" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Оценка состояния</CardTitle></CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    <FormField name="glassAndLighting" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Стекла и освещение</FormLabel><FormControl><Input placeholder="Напр: Все стекла оригинальные, фары без трещин" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField name="documents" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Документы</FormLabel><FormControl><Input placeholder="Напр: СТС и ПТС в порядке, 2 владельца" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                
                <div>
                  <FormLabel className="text-base font-medium mb-4 block">Измерение толщины ЛКП (Lackschichtmessung)</FormLabel>
                   <Card>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[200px]">Деталь</TableHead>
                                <TableHead>Толщина (микрон)</TableHead>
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
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Язык отчета</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите язык..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {languageOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Выберите язык, на котором будет сгенерирован отчет.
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
