'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Upload, X, MessageSquare } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { useLanguage } from '@/hooks/use-language';

interface PhotoWithPreview extends File {
  preview: string;
}

interface PhotoUploaderProps {
  form: UseFormReturn<any>;
  category: 'general' | 'body' | 'interior' | 'tires' | 'engine' | 'brakes' | 'suspension' | 'documents';
}

export function PhotoUploader({ form, category }: PhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  // We derive the photos from the form state to keep it as the single source of truth.
  const formPhotos = form.watch(`photos.${category}`) || [];
  
  const [photos, setPhotos] = useState<PhotoWithPreview[]>([]);

  useEffect(() => {
    // This effect synchronizes the local preview state with the form state.
    const newPhotosWithPreview = (formPhotos as { file: File }[]).map(p => {
      if (p.file instanceof File && !('preview' in p.file)) {
        return Object.assign(p.file, {
          preview: URL.createObjectURL(p.file)
        });
      }
      return p.file as PhotoWithPreview;
    }).filter(Boolean); // Filter out any potential undefined values

    setPhotos(newPhotosWithPreview);

    // Clean up object URLs on component unmount or when photos change
    return () => {
      newPhotosWithPreview.forEach(file => {
        // Check if it's our enhanced object before revoking
        if (file && typeof file.preview === 'string') {
          URL.revokeObjectURL(file.preview);
        }
      });
    };
  }, [formPhotos]);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray = Array.from(event.target.files);
      const currentPhotos = form.getValues(`photos.${category}`) || [];
      const newPhotosPayload = filesArray.map(file => ({ file, comment: '' }));
      form.setValue(`photos.${category}`, [...currentPhotos, ...newPhotosPayload]);
    }
  };

  const removePhoto = (index: number) => {
    const currentPhotos = form.getValues(`photos.${category}`) || [];
    const updatedPhotos = currentPhotos.filter((_: any, i: number) => i !== index);
    form.setValue(`photos.${category}`, updatedPhotos);
  };
  
  const handleCommentChange = (index: number, comment: string) => {
      const currentPhotos = form.getValues(`photos.${category}`) || [];
      const updatedPhotos = [...currentPhotos];
      if (updatedPhotos[index]) {
        updatedPhotos[index].comment = comment;
        form.setValue(`photos.${category}`, updatedPhotos);
      }
  };

  return (
    <div className="space-y-4">
      <div 
        className="relative border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 flex flex-col items-center justify-center text-center hover:border-primary transition-colors cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="h-12 w-12 text-muted-foreground" />
        <p className="mt-4 text-sm text-muted-foreground">Нажмите для выбора фотографий</p>
        <Input
          ref={fileInputRef}
          id={`photo-upload-${category}`}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      {photos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo, index) => (
            <Card key={photo.name + index} className="relative group overflow-hidden">
              <CardContent className="p-0">
                <Image
                  src={photo.preview}
                  alt={`preview ${index}`}
                  width={200}
                  height={200}
                  className="w-full h-32 object-cover"
                  onLoad={() => {
                    // This is to handle cases where the object URL might become invalid
                    // e.g., on a fast refresh in development.
                  }}
                />
                <div className="p-2 space-y-2">
                    <div className="relative">
                     <MessageSquare className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                     <Input
                        type="text"
                        placeholder={t('photo_comment_placeholder')}
                        className="pl-8 text-sm"
                        defaultValue={formPhotos[index]?.comment || ''}
                        onChange={(e) => handleCommentChange(index, e.target.value)}
                      />
                    </div>
                </div>
              </CardContent>
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                onClick={() => removePhoto(index)}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Remove photo</span>
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
