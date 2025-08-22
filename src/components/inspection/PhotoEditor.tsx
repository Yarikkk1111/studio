
'use client';

import { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Image, Circle } from 'react-konva';
import type Konva from 'konva';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import type { DefectMark } from '@/lib/types';
import { useLanguage } from '@/hooks/use-language';

interface PhotoEditorProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  initialDefects: DefectMark[];
  onSave: (defects: DefectMark[]) => void;
}

export function PhotoEditor({ isOpen, onClose, imageUrl, initialDefects, onSave }: PhotoEditorProps) {
  const { t } = useLanguage();
  const [defects, setDefects] = useState<DefectMark[]>(initialDefects);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);

  useEffect(() => {
    if (isOpen) {
      const img = new window.Image();
      img.src = imageUrl;
      img.onload = () => {
        if (containerRef.current) {
          const containerWidth = containerRef.current.offsetWidth;
          const scale = containerWidth / img.width;
          setImageSize({ width: containerWidth, height: img.height * scale });
        }
      };
      setDefects(initialDefects);
    }
  }, [isOpen, imageUrl, initialDefects]);

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    setDefects([
      ...defects,
      {
        x: pos.x / imageSize.width,
        y: pos.y / imageSize.height,
        radius: 15,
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
  
  const imageElement = new window.Image();
  imageElement.src = imageUrl;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t('photo_editor_title')}</DialogTitle>
        </DialogHeader>
        <div ref={containerRef} className="relative w-full" style={{ height: imageSize.height > 0 ? `${imageSize.height}px` : 'auto' }}>
            {imageSize.width > 0 && (
                <Stage
                    ref={stageRef}
                    width={imageSize.width}
                    height={imageSize.height}
                    onClick={handleStageClick}
                    className='cursor-crosshair'
                >
                    <Layer>
                    <Image
                        image={imageElement}
                        width={imageSize.width}
                        height={imageSize.height}
                    />
                    {defects.map((defect, i) => (
                        <Circle
                        key={i}
                        x={defect.x * imageSize.width}
                        y={defect.y * imageSize.height}
                        radius={defect.radius}
                        fill="rgba(255,0,0,0.5)"
                        stroke="red"
                        strokeWidth={2}
                        />
                    ))}
                    </Layer>
                </Stage>
            )}
        </div>
        <DialogFooter className='sm:justify-between'>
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
