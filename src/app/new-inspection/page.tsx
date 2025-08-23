// src/app/new-inspection/page.tsx
import { InspectionFormWrapper } from "@/components/inspection/InspectionFormWrapper";
import { PageHeader } from "@/components/layout/PageHeader";

export default function NewInspectionPage() {
  return (
    <div>
      <PageHeader />
      <InspectionFormWrapper />
    </div>
  );
}
