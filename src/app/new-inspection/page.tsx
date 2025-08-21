// src/app/new-inspection/page.tsx
'use client';

import { InspectionForm } from "@/components/inspection/InspectionForm";
import { useLanguage } from '@/hooks/use-language';

export default function NewInspectionPage() {
  const { t } = useLanguage();

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold font-headline">{t('new_report_title')}</h1>
        <p className="text-muted-foreground">{t('new_report_desc')}</p>
      </div>
      <InspectionForm />
    </div>
  );
}
