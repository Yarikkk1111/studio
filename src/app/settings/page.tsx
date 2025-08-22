// src/app/settings/page.tsx
'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLanguage } from '@/hooks/use-language';
import { Skeleton } from '@/components/ui/skeleton';

export default function SettingsPage() {
  const [mounted, setMounted] = React.useState(false);
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  React.useEffect(() => setMounted(true), []);

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
       <div className="text-center">
        <h1 className="text-3xl font-bold font-headline">{t('settings_title')}</h1>
        <p className="text-muted-foreground">{t('settings_subtitle')}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{t('settings_theme_title')}</CardTitle>
          <CardDescription>{t('settings_theme_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="theme-select">{t('settings_theme_label')}</Label>
            <div className="flex items-center gap-2">
                 {!mounted ? (
                   <>
                     <Skeleton className="h-10 w-10" />
                     <Skeleton className="h-10 w-10" />
                   </>
                 ) : (
                    <>
                        <Button
                            variant={theme === 'light' ? 'default' : 'outline'}
                            size="icon"
                            onClick={() => setTheme('light')}
                        >
                            <Sun className="h-[1.2rem] w-[1.2rem]" />
                        </Button>
                        <Button
                            variant={theme === 'dark' ? 'default' : 'outline'}
                            size="icon"
                            onClick={() => setTheme('dark')}
                        >
                            <Moon className="h-[1.2rem] w-[1.2rem]" />
                        </Button>
                    </>
                 )}
            </div>
          </div>
           <div className="flex items-center justify-between pt-4 border-t">
             <Label htmlFor="language-select">{t('settings_language_label')}</Label>
            {!mounted ? (
                <Skeleton className="h-10 w-[180px]" />
            ) : (
                <Select onValueChange={setLanguage} defaultValue={language}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ru">Русский</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="de">Deutsch</SelectItem>
                    </SelectContent>
                </Select>
            )}
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
