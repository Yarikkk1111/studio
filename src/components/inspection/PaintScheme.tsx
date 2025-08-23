
'use client';
import type { PaintMeasurement } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';

interface PaintSchemeProps {
  measurements: PaintMeasurement[];
}

const getPaintThicknessIndicator = (valueStr?: string) => {
    if (!valueStr || valueStr.trim() === '') return { icon: null, color: 'text-muted-foreground', rawValue: null };
    const value = parseInt(valueStr, 10);
    if (isNaN(value) || value < 0) return { icon: null, color: 'text-muted-foreground', rawValue: null };

    if (value <= 150) {
      return { icon: <CheckCircle className="h-3 w-3" />, color: 'text-green-500', rawValue: value };
    } else if (value <= 250) {
      return { icon: <AlertTriangle className="h-3 w-3" />, color: 'text-yellow-500', rawValue: value };
    } else {
      return { icon: <AlertTriangle className="h-3 w-3" />, color: 'text-red-500', rawValue: value };
    }
};

const MeasurementPoint = ({ value, className }: { value?: string; className?: string }) => {
    const indicator = getPaintThicknessIndicator(value);
    if (!indicator.rawValue) return null;
    
    return (
        <div className={cn("absolute -translate-x-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md shadow-md text-xs", className)}>
            <div className={cn("flex items-center gap-1 font-medium", indicator.color)}>
                <span>{indicator.rawValue} µm</span>
                {indicator.icon}
            </div>
        </div>
    )
}

export function PaintScheme({ measurements }: PaintSchemeProps) {
  const { t } = useLanguage();
  
  const findValue = (partName: string) => {
    const normalizedPartName = partName.toLowerCase().replace(/[\s-]/g, '');
    const measurement = measurements.find(m => m.part.toLowerCase().replace(/[\s-]/g, '') === normalizedPartName);
    return measurement?.value;
  }

  return (
    <div className="relative w-full max-w-[250px] aspect-[2/3]">
      {/* SVG Car Scheme */}
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 245" className="w-full h-full fill-current text-muted-foreground/30">
        <path d="M115.84 244.04H16.16c-3.13 0-5.91-2.02-6.85-5L0 209.61V75.66C0 63.31 10.37 53.4 22.95 53.4h86.09c12.58 0 22.95 9.91 22.95 22.26v133.95l-9.31 29.43c-.94 2.98-3.72 5-6.84 5ZM6.64 207.75l7.74 24.45c.47 1.49 1.83 2.5 3.39 2.5h95.73c1.56 0 2.92-1.01 3.39-2.5l7.74-24.45V75.66c0-9.1-7.14-16.5-16.1-16.5H22.95c-8.96 0-16.29 7.4-16.29 16.5v132.09h-.02Z"/>
        <path d="M125.33 63.46H6.67C3 63.46 0 60.58 0 57.02V40.2c0-3.56 3-6.44 6.67-6.44h118.66c3.67 0 6.67 2.88 6.67 6.44v16.82c0 3.56-3 6.44-6.67 6.44ZM6.67 40.2c-0.06 0-.11.23-.11.56v16.26c0 .33.05.56.11.56h118.66c.06 0 .11-.23.11-.56V40.76c0-.33-.05-.56-.11-.56H6.67Z"/>
        <path d="M113.88 40.09H18.12c-3.4 0-6.16-2.68-6.16-6v-5.27c0-7.25 6.13-13.15 13.66-13.15h83.13c7.53 0 13.66 5.9 13.66 13.15v5.27c0 3.32-2.76 6-6.16 6Zm-95.76-6.44h95.76c0.06 0 .11-.23.11-.56v-4.71c0-4.09-3.48-7.4-7.77-7.4H25.89c-4.29 0-7.77 3.31-7.77 7.4v4.71c0 .33.05.56.11.56Z"/>
        <path d="M116.44 26.54h-10.7c-2.31 0-4.18-1.87-4.18-4.18V8.92c0-2.31 1.87-4.18 4.18-4.18h10.7c2.31 0 4.18 1.87 4.18 4.18v13.44c0 2.31-1.87 4.18-4.18 4.18Zm-10.7-23.36c-0.95 0-1.72.77-1.72 1.72v13.44c0 .95.77 1.72 1.72 1.72h10.7c.95 0 1.72-.77 1.72-1.72V8.92c0-.95-.77-1.72-1.72-1.72h-10.7Z"/>
        <path d="M26.26 26.54h-10.7c-2.31 0-4.18-1.87-4.18-4.18V8.92c0-2.31 1.87-4.18 4.18-4.18h10.7c2.31 0 4.18 1.87 4.18 4.18v13.44c0 2.31-1.87 4.18-4.18 4.18Zm-10.7-23.36c-0.95 0-1.72.77-1.72 1.72v13.44c0 .95.77 1.72 1.72 1.72h10.7c.95 0 1.72-.77 1.72-1.72V8.92c0-.95-.77-1.72-1.72-1.72h-10.7Z"/>
        <path d="M99.58 63.46H32.42c-2.05 0-3.71-1.66-3.71-3.71V43.83c0-2.05 1.66-3.71 3.71-3.71h67.16c2.05 0 3.71 1.66 3.71 3.71v15.91c0 2.05-1.66 3.71-3.71 3.71ZM32.42 46.56c-0.06 0-.11.05-.11.11v15.91c0 .06.05.11.11.11h67.16c.06 0 .11-.05.11-.11V46.68c0-.06-.05-.11-.11-.11H32.42Z"/>
        <path d="M125.33 133.53H6.67c-3.68 0-6.67-2.99-6.67-6.67v-3.71c0-3.68 2.99-6.67 6.67-6.67h118.66c3.68 0 6.67 2.99 6.67 6.67v3.71c0 3.68-2.99 6.67-6.67 6.67Zm-118.66-10.6c-0.06 0-.11.05-.11.11v3.71c0 .06.05.11.11.11h118.66c.06 0 .11-.05.11-.11v-3.71c0-.06-.05-.11-.11-.11H6.67Z"/>
        <path d="M110.22 218.42H21.78c-2.5 0-4.53-2.03-4.53-4.53v-6.09c0-2.5 2.03-4.53 4.53-4.53h88.44c2.5 0 4.53 2.03 4.53 4.53v6.09c0 2.5-2.03 4.53-4.53 4.53Zm-88.44-8.7c-0.1 0-.19.08-.19.19v6.09c0 .1.08.19.19.19h88.44c.1 0 .19-.08.19-.19v-6.09c0-.1-.08-.19-.19-.19H21.78Z"/>
        <path d="M72.06 170.82H60.2c-1.39 0-2.52-1.13-2.52-2.52v-6.24c0-1.39 1.13-2.52 2.52-2.52h11.86c1.39 0 2.52 1.13 2.52 2.52v6.24c0 1.39-1.13 2.52-2.52 2.52Zm-11.86-8.76c-0.05 0-.09.04-.09.09v6.24c0 .05.04.09.09.09h11.86c.05 0 .09-.04.09-.09v-6.24c0-.05-.04-.09-.09-.09H60.2Z"/>
      </svg>
      
      {/* Measurement Points */}
      <MeasurementPoint value={findValue("Hood")} className="top-[20%] left-1/2" />
      <MeasurementPoint value={findValue("Roof")} className="top-1/2 left-1/2" />
      <MeasurementPoint value={findValue("Trunk Lid")} className="bottom-[12%] left-1/2" />

      <MeasurementPoint value={findValue("Front Left Fender")} className="top-[30%] left-[10%]" />
      <MeasurementPoint value={findValue("Front Left Door")} className="top-[45%] left-[10%]" />
      <MeasurementPoint value={findValue("Rear Left Door")} className="top-[60%] left-[10%]" />
      <MeasurementPoint value={findValue("Rear Left Fender")} className="top-[75%] left-[10%]" />

      <MeasurementPoint value={findValue("Front Right Fender")} className="top-[30%] right-[10%] translate-x-1/2" />
      <MeasurementPoint value={findValue("Front Right Door")} className="top-[45%] right-[10%] translate-x-1/2" />
      <MeasurementPoint value={findValue("Rear Right Door")} className="top-[60%] right-[10%] translate-x-1/2" />
      <MeasurementPoint value={findValue("Rear Right Fender")} className="top-[75%] right-[10%] translate-x-1/2" />
    </div>
  );
}

    

    