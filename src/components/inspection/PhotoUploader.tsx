
'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Upload, X, MessageSquare, Pencil } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { useLanguage } from '@/hooks/use-language';
import type { DefectMark } from '@/lib/types';
import dynamic from 'next/dynamic';
import { useToast } from '@/hooks/use-toast';

const PhotoEditor = dynamic(() => import('./ClientPhotoComponents').then(mod => mod.PhotoEditorClient), {
    ssr: false,
    loading: () => <Button variant="outline" size="sm" className="w-full" disabled>Loading Editor...</Button>
});

interface PhotoData {
  file: File;
  comment: string;
  defects: DefectMark[];
}

interface PhotoWithPreview extends PhotoData {
  preview: string;
}

interface PhotoUploaderProps {
  form: UseFormReturn<any>;
  category: 'general' | 'body' | 'interior' | 'tires' | 'engine' | 'brakes' | 'suspension' | 'documents';
}

export function PhotoUploader({ form, category }: PhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();
  const { toast } = useToast();

  const [photos, setPhotos] = useState<PhotoWithPreview[]>([]);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<{ index: number; url: string; defects: DefectMark[] } | null>(null);

  // Watch for changes in the form's photo array for this category
  const formPhotos = form.watch(`photos.${category}`) || [];

  // This effect synchronizes the component's internal state (`photos` with previews)
  // with the React Hook Form state.
  useEffect(() => {
    const newPhotosWithPreview = (formPhotos as PhotoData[]).map(p => {
      // If file exists and preview hasn't been created, create it
      if (p.file instanceof File && !(p as PhotoWithPreview).preview) {
        return { ...p, preview: URL.createObjectURL(p.file) };
      }
      // If preview already exists, just return the object
      if ((p as PhotoWithPreview).preview) {
        return p as PhotoWithPreview;
      }
      return null;
    }).filter(Boolean) as PhotoWithPreview[];

    setPhotos(newPhotosWithPreview);

    // Cleanup previews when component unmounts or formPhotos change
    return () => {
      photos.forEach(file => {
        // Revoke URLs only if they are not present in the new set of photos
        const stillExists = newPhotosWithPreview.some(p => p.preview === file.preview);
        if (!stillExists) {
            URL.revokeObjectURL(file.preview);
        }
      });
    };
    // We depend on `formPhotos` length to detect additions/removals
  }, [formPhotos.length]);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray = Array.from(event.target.files);
      const currentPhotos = form.getValues(`photos.${category}`) || [];
      const newPhotosPayload = filesArray.map(file => ({ file, comment: '', defects: [] }));
      form.setValue(`photos.${category}`, [...currentPhotos, ...newPhotosPayload], { shouldDirty: true, shouldValidate: true });
      
      // Reset file input to allow re-uploading the same file if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removePhoto = (index: number) => {
    const currentPhotos = form.getValues(`photos.${category}`) || [];
    const photoToRemove = photos[index];
    if (photoToRemove && photoToRemove.preview) {
        URL.revokeObjectURL(photoToRemove.preview);
    }
    const updatedPhotos = currentPhotos.filter((_: any, i: number) => i !== index);
    form.setValue(`photos.${category}`, updatedPhotos, { shouldDirty: true, shouldValidate: true });
  };
  
  const handleCommentChange = (index: number, comment: string) => {
      const fieldName = `photos.${category}.${index}.comment`;
      form.setValue(fieldName, comment, { shouldDirty: true });
  };

  const openEditor = (index: number) => {
    const photo = photos[index];
    const formPhotoData = form.getValues(`photos.${category}`)[index];
    if (photo && photo.preview) {
        setEditingPhoto({
            index,
            url: photo.preview,
            defects: formPhotoData.defects || []
        });
        setIsEditorOpen(true);
    }
  };

  const handleSaveDefects = (defects: DefectMark[]) => {
      if (editingPhoto !== null) {
          const fieldName = `photos.${category}.${editingPhoto.index}.defects`;
          form.setValue(fieldName, defects, { shouldDirty: true });
      }
      setIsEditorOpen(false);
      setEditingPhoto(null);
  };


  return (
    <div className="space-y-4">
      <div 
        className="relative border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 flex flex-col items-center justify-center text-center hover:border-primary transition-colors cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="h-12 w-12 text-muted-foreground" />
        <p className="mt-4 text-sm text-muted-foreground">{t('photo_upload_cta')}</p>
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
          {photos.map((photo, index) => {
            const formPhoto = formPhotos[index]; // get the corresponding photo from the form state
            return (
              <Card key={photo.preview} className="relative group overflow-hidden">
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
                          placeholder={t('photo_comment_placeholder')}
                          className="pl-8 text-sm"
                          defaultValue={formPhoto?.comment || ''}
                          onChange={(e) => handleCommentChange(index, e.target.value)}
                        />
                      </div>
                       <Button variant="outline" size="sm" className="w-full" onClick={() => openEditor(index)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          {t('photo_editor_button')} ({formPhoto?.defects?.length || 0})
                       </Button>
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
            )
          })}
        </div>
      )}
       {isEditorOpen && editingPhoto && (
            <PhotoEditor
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                imageUrl={editingPhoto.url}
                initialDefects={editingPhoto.defects}
                onSave={handleSaveDefects}
            />
        )}
    </div>
  );
}
