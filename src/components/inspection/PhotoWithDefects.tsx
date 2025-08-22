
'use client';

import { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Circle } from 'react-konva';
import type { DefectMark, Photo } from '@/lib/types';

export interface PhotoWithDefectsProps {
  photo: Photo;
  onClick: () => void;
}

export function PhotoWithDefects({ photo, onClick }: PhotoWithDefectsProps) {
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
        
        handleResize();
        window.addEventListener('resize', handleResize);
        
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

    
