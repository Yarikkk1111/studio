
'use client';

import { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Circle } from 'react-konva';
import type Konva from 'konva';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import type { DefectMark, Photo } from '@/lib/types';
import { useLanguage } from '@/hooks/use-language';

// ### Component 1: PhotoWithDefects ###

interface PhotoWithDefectsProps {
  photo: Photo;
  onClick: () => void;
}

export function PhotoWithDefectsClient({ photo, onClick }: PhotoWithDefectsProps) {
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [img, setImg] = useState<HTMLImageElement | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const image = new window.Image();
        image.src = photo.url;
        image.onload = () => {
            setImg(image);
        };
    }, [photo.url]);

    useEffect(() => {
        const handleResize = () => {
            if (img && containerRef.current) {
                const containerWidth = containerRef.current.offsetWidth;
                if (containerWidth > 0) {
                    const scale = containerWidth / img.width;
                    setImageSize({ width: containerWidth, height: img.height * scale });
                }
            }
        }
        
        handleResize(); // Initial calculation
        window.addEventListener('resize', handleResize);
        
        // Also use ResizeObserver for better reliability
        const resizeObserver = new ResizeObserver(handleResize);
        if (containerRef.current) {
            resizeObserver.observe(containerRef.current);
        }

        return () => {
            window.removeEventListener('resize', handleResize)
            if (containerRef.current) {
                resizeObserver.unobserve(containerRef.current);
            }
        }
    }, [img]);

    if (!img) return <div className="aspect-video w-full bg-muted animate-pulse rounded-lg" />;

    return (
        <div ref={containerRef} className="relative w-full" onClick={onClick}>
            <Stage width={imageSize.width} height={imageSize.height}>
                <Layer>
                    <KonvaImage image={img} width={imageSize.width} height={imageSize.height} />
                    {(photo.defects || []).map((defect, i) => (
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
        </div>
    );
};


// ### Component 2: PhotoEditor ###

interface PhotoEditorProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  initialDefects: DefectMark[];
  onSave: (defects: DefectMark[]) => void;
}

export function PhotoEditorClient({ isOpen, onClose, imageUrl, initialDefects, onSave }: PhotoEditorProps) {
  const { t } = useLanguage();
  const [defects, setDefects] = useState<DefectMark[]>(initialDefects);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      const image = new window.Image();
      image.src = imageUrl;
      image.onload = () => {
          setImg(image);
          if (containerRef.current) {
              const containerWidth = containerRef.current.offsetWidth;
              const scale = containerWidth / image.width;
              setImageSize({ width: containerWidth, height: image.height * scale });
          }
      };
      setDefects(initialDefects);
    }
  }, [isOpen, imageUrl, initialDefects]);

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos || !imageSize.width || !imageSize.height) return;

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
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t('photo_editor_title')}</DialogTitle>
        </DialogHeader>
        <div ref={containerRef} className="relative w-full" style={{ height: imageSize.height > 0 ? `${imageSize.height}px` : 'auto' }}>
            {isOpen && img && imageSize.width > 0 && (
                <Stage
                    ref={stageRef}
                    width={imageSize.width}
                    height={imageSize.height}
                    onClick={handleStageClick}
                    className='cursor-crosshair'
                >
                    <Layer>
                    <KonvaImage
                        image={img}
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
