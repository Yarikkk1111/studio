'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader2, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { VinScanner } from './VinScanner';
import { PhotoUploader } from './PhotoUploader';
import { generateReport } from '@/ai/flows/report-generator';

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
  photos: z.any().optional(),
});

const conditionOptions = ['Отличное', 'Хорошее', 'Требуется внимание', 'Требуется замена', 'Слышен шум от двигателя'];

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
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      await generateReport({
        ...values,
        year: Number(values.year),
        mileage: Number(values.mileage),
      });

      // In a real app, you would save the inspection and report to a database
      // and get a new ID. Here we'll just log it and redirect to the dashboard
      // as a demonstration of a successful workflow.
      console.log("Generated report for:", { ...values });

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
              <Separator />
               <div>
                 <FormLabel className="text-base font-medium">Фотографии</FormLabel>
                 <PhotoUploader form={form} />
               </div>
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
