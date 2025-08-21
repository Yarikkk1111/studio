'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Upload, X, MessageSquare } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';

interface PhotoWithPreview extends File {
  preview: string;
}

interface PhotoUploaderProps {
  form: UseFormReturn<any>;
}

export function PhotoUploader({ form }: PhotoUploaderProps) {
  const [photos, setPhotos] = useState<PhotoWithPreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Clean up object URLs on component unmount
    return () => {
      photos.forEach(file => URL.revokeObjectURL(file.preview));
    };
  }, [photos]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray = Array.from(event.target.files).map(file => Object.assign(file, {
        preview: URL.createObjectURL(file)
      }));

      const newPhotos = [...photos, ...filesArray];
      setPhotos(newPhotos);
      form.setValue('photos', newPhotos.map(p => ({ file: p, comment: '' })));
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    const photoToRemove = photos[index];
    URL.revokeObjectURL(photoToRemove.preview);
    setPhotos(newPhotos);
    
    const formPhotos = form.getValues('photos') || [];
    form.setValue('photos', formPhotos.filter((_: any, i: number) => i !== index));
  };
  
  const handleCommentChange = (index: number, comment: string) => {
      const formPhotos = form.getValues('photos') || [];
      const updatedPhotos = [...formPhotos];
      if (updatedPhotos[index]) {
        updatedPhotos[index].comment = comment;
        form.setValue('photos', updatedPhotos);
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
          id="photo-upload"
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
                />
                <div className="p-2 space-y-2">
                    <div className="relative">
                     <MessageSquare className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                     <Input
                        type="text"
                        placeholder="Комментарий..."
                        className="pl-8 text-sm"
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
