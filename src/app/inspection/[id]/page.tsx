import { InspectionReport } from "@/components/inspection/InspectionReport";
import { inspections } from "@/lib/data";
import { notFound } from "next/navigation";

export default function InspectionPage({ params }: { params: { id: string } }) {
  const inspection = inspections.find(i => i.id === params.id);

  if (!inspection) {
    notFound();
  }

  return (
    <InspectionReport inspection={inspection} />
  );
}
