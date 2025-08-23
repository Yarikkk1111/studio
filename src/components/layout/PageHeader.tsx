// src/components/layout/PageHeader.tsx
'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';

interface PageHeaderProps {
  server?: boolean; // prop to differentiate usage context
}

export function PageHeader({ server = false }: PageHeaderProps) {
  const router = useRouter();
  const { t } = useLanguage();

  const getTitle = () => {
    // A bit of a hack to get titles on server-rendered pages
    // A better solution would involve a more robust routing/metadata solution
    if (typeof window !== 'undefined') {
        const pathname = window.location.pathname;
        if (pathname.includes('/new-inspection')) return { title: t('new_report_title'), subtitle: t('new_report_desc') };
        if (pathname.includes('/settings')) return { title: t('settings_title'), subtitle: t('settings_subtitle') };
        if (pathname.includes('/inspection')) return { title: t('report_title') };
    }
    return { title: '', subtitle: ''};
  }

  const { title, subtitle } = getTitle();

  return (
    <div className="flex items-center gap-4 mb-8">
      <Button
        variant="outline"
        size="icon"
        className="h-10 w-10 shrink-0"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-5 w-5" />
        <span className="sr-only">Back</span>
      </Button>
      <div className="text-left">
        <h1 className="text-2xl font-bold font-headline">{title}</h1>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}
