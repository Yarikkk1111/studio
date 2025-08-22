// src/app/new-inspection/page.tsx
'use client';

import { InspectionForm } from "@/components/inspection/InspectionForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { useLanguage } from '@/hooks/use-language';

export default function NewInspectionPage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageHeader title={t('new_report_title')} subtitle={t('new_report_desc')} />
      <InspectionForm />
    </div>
  );
}
