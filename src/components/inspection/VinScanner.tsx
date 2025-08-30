
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useLanguage } from '@/hooks/use-language';
import { useToast } from '@/hooks/use-toast';
import { scanVin, type ScanVinOutput } from '@/ai/flows/vin-scanner-flow';
import { Camera, Loader2, Scan, AlertTriangle } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';

interface VinScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (result: ScanVinOutput) => void;
}

export function VinScanner({ isOpen, onClose, onScan }: VinScannerProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const getCameraPermission = useCallback(async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('Camera not supported on this browser.');
        setHasCameraPermission(false);
        return;
      }
      try {
        const cameraStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        setStream(cameraStream);
        if (videoRef.current) {
          videoRef.current.srcObject = cameraStream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: t('vin_scanner_camera_error_title'),
          description: t('vin_scanner_camera_error_desc'),
        });
      }
  }, [t, toast]);

  useEffect(() => {
    if (isOpen) {
      getCameraPermission();
    } else {
      // Turn off the camera when the dialog is closed
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }
    // Cleanup function to ensure camera is off when component unmounts
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isOpen, stream, getCameraPermission]);

  const handleCaptureAndScan = async () => {
    if (!videoRef.current) return;
    setIsScanning(true);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
        setIsScanning(false);
        toast({
            variant: "destructive",
            title: "Canvas Error",
            description: "Could not get canvas context to capture image.",
        });
        return;
    }
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const photoDataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await scanVin({ photoDataUri });
      onScan(result);
      onClose();
    } catch (error) {
      console.error("Error scanning VIN:", error);
      toast({
        variant: "destructive",
        title: t('vin_scanner_scan_error_title'),
        description: t('vin_scanner_scan_error_desc'),
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{t('vin_scanner_title')}</DialogTitle>
        </DialogHeader>
        <div className="relative w-full aspect-video rounded-md overflow-hidden bg-muted flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            <div className='absolute inset-0 border-[1.5rem] border-black/50 rounded-md' />
            <div className='absolute inset-0 flex items-center justify-center'>
                <div className='w-5/6 h-1/4 border-2 border-dashed border-white/80 rounded-lg' />
            </div>
            {hasCameraPermission === false && (
                <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center text-center p-4">
                     <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>{t('vin_scanner_camera_error_title')}</AlertTitle>
                        <AlertDescription>
                            {t('vin_scanner_camera_error_desc')}
                        </AlertDescription>
                    </Alert>
                </div>
            )}
             {hasCameraPermission === null && (
                 <Loader2 className="h-8 w-8 animate-spin text-primary" />
            )}
        </div>
        <DialogFooter className='sm:justify-between'>
            <DialogClose asChild>
                <Button type="button" variant="secondary">{t('cancel_button')}</Button>
            </DialogClose>
            <Button type="button" onClick={handleCaptureAndScan} disabled={isScanning || !hasCameraPermission}>
                {isScanning ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Camera className="mr-2 h-4 w-4" />
                )}
                {t('vin_scanner_button_capture')}
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
