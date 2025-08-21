'use client';

import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { scanVin } from '@/ai/flows/vin-scanner';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Loader2, ScanLine, Camera } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function VinScanner() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { setValue } = useFormContext();
  const { toast } = useToast();

  const handleScan = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) {
      return;
    }
    const file = event.target.files[0];
    setIsLoading(true);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const photoDataUri = reader.result as string;
      try {
        const result = await scanVin({ photoDataUri });
        setValue('make', result.make, { shouldValidate: true });
        setValue('model', result.model, { shouldValidate: true });
        setValue('year', parseInt(result.year, 10), { shouldValidate: true });
        setValue('vin', result.vin.toUpperCase(), { shouldValidate: true });
        toast({
          title: "VIN отсканирован",
          description: `Найден ${result.make} ${result.model} ${result.year} г.`,
          className: 'bg-green-100 dark:bg-green-900 border-green-500'
        });
        setIsOpen(false);
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Ошибка сканирования",
          description: "Не удалось распознать VIN. Попробуйте еще раз с более четким фото.",
        });
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = (error) => {
        console.error('Error reading file:', error);
        toast({
            variant: "destructive",
            title: "Ошибка чтения файла",
            description: "Не удалось обработать изображение.",
        });
        setIsLoading(false);
    }
  };

  return (
    <>
      <TooltipProvider>
        <Tooltip>
            <TooltipTrigger asChild>
                <button type="button" onClick={() => setIsOpen(true)} className="focus:outline-none">
                    <ScanLine className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
                </button>
            </TooltipTrigger>
            <TooltipContent>
                <p>Сканировать VIN</p>
            </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Сканирование VIN-номера</DialogTitle>
            <DialogDescription>
              Сделайте четкое фото VIN-номера автомобиля. Убедитесь в хорошем освещении.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center space-y-4 h-32">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p>Анализ изображения...</p>
              </div>
            ) : (
                <div className="relative">
                  <label htmlFor="vin-photo-input" className="w-full h-32 text-lg flex items-center justify-center bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-md cursor-pointer">
                    <Camera className="mr-2 h-6 w-6" />
                    Загрузить фото
                  </label>
                  <Input
                    id="vin-photo-input"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleScan}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isLoading}
                  />
                </div>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">Отмена</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
