// src/app/new-inspection/page.tsx
import { InspectionFormWrapper } from "@/components/inspection/InspectionFormWrapper";
import { PageHeader } from "@/components/layout/PageHeader";

export default function NewInspectionPage() {
  return (
    <div>
      {/* PageHeader будет отрендерен на сервере, а форма - на клиенте */}
      <PageHeader server />
      <InspectionFormWrapper />
    </div>
  );
}
