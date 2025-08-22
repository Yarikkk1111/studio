
'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Camera, X, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { Input } from '../ui/input';

interface AvatarUploaderProps {
  onFileChange: (file: File | null) => void;
}

export function AvatarUploader({ onFileChange }: AvatarUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const newPreview = URL.createObjectURL(file);
      if (preview) {
        URL.revokeObjectURL(preview);
      }
      setPreview(newPreview);
      onFileChange(file);
    }
  };

  const handleRemove = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    onFileChange(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      {preview ? (
        <div className="relative group w-full aspect-[16/9] rounded-lg overflow-hidden border">
          <Image src={preview} alt="Car preview" layout="fill" objectFit="cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={handleRemove}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          className="w-full aspect-[16/9] rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <Camera className="h-10 w-10 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-muted-foreground">{t('main_photo_upload_cta')}</p>
        </div>
      )}
      <Input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
