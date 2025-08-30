
'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import type { DefectMark, Photo } from '@/lib/types';
import { useLanguage } from '@/hooks/use-language';

export interface PhotoWithDefectsProps {
  photo: Photo;
  onClick: () => void;
}

export function PhotoWithDefectsClient({ photo, onClick }: PhotoWithDefectsProps) {
    return (
        <div className="relative w-full aspect-video cursor-pointer" onClick={onClick}>
            <Image 
                src={photo.url} 
                alt={photo.comment || 'Defect photo'} 
                fill
                className="object-cover rounded-t-lg"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            />
            {(photo.defects || []).map((defect, i) => (
                <div
                    key={i}
                    className="absolute w-8 h-8 rounded-full bg-red-500/50 border-2 border-red-600 -translate-x-1/2 -translate-y-1/2"
                    style={{
                        left: `${defect.x * 100}%`,
                        top: `${defect.y * 100}%`,
                    }}
                />
            ))}
        </div>
    );
};


export interface PhotoEditorProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  initialDefects: DefectMark[];
  onSave: (defects: DefectMark[]) => void;
}

export function PhotoEditorClient({ isOpen, onClose, imageUrl, initialDefects, onSave }: PhotoEditorProps) {
  const { t } = useLanguage();
  const [defects, setDefects] = useState<DefectMark[]>(initialDefects);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (isOpen) {
      setDefects(initialDefects);
    }
  }, [isOpen, initialDefects]);

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setDefects([
      ...defects,
      {
        x,
        y,
        radius: 15, // radius is not used for styling anymore but kept in data structure
      },
    ]);
  };

  const handleSave = () => {
    onSave(defects);
    onClose();
  };

  const handleUndo = () => {
    setDefects(defects.slice(0, -1));
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>{t('photo_editor_title')}</DialogTitle>
        </DialogHeader>
        <div className="p-6 pt-2">
            <div
                ref={imageContainerRef}
                className="relative w-full cursor-crosshair overflow-hidden"
                onClick={handleImageClick}
                style={{ aspectRatio: '16 / 9' }}
            >
                <Image 
                    src={imageUrl} 
                    alt="Photo to mark defects on" 
                    fill
                    className="object-contain"
                />
                {defects.map((defect, i) => (
                    <div
                        key={i}
                        className="absolute w-8 h-8 rounded-full bg-red-500/50 border-2 border-red-600 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                        style={{
                            left: `${defect.x * 100}%`,
                            top: `${defect.y * 100}%`,
                        }}
                    />
                ))}
            </div>
        </div>
        <DialogFooter className='sm:justify-between bg-muted p-6'>
            <div>
              <Button type="button" variant="outline" onClick={handleUndo} disabled={defects.length === 0}>
                {t('photo_editor_undo')}
              </Button>
            </div>
            <div className='flex gap-2'>
              <DialogClose asChild>
                  <Button type="button" variant="secondary">{t('cancel_button')}</Button>
              </DialogClose>
              <Button type="button" onClick={handleSave}>{t('photo_editor_save')}</Button>
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
