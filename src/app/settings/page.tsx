// src/app/settings/page.tsx
import { PageHeader } from '@/components/layout/PageHeader';
import { SettingsCard } from '@/components/settings/SettingsCard';

export default function SettingsPage() {
  return (
    <div className="space-y-8 max-w-2xl mx-auto">
       <PageHeader server />
       <SettingsCard />
    </div>
  );
}
