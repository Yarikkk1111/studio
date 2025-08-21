
'use client';

import { InspectionReport } from "@/components/inspection/InspectionReport";
import { getInspectionById } from "@/lib/storage";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import type { Inspection } from "@/lib/types";

export default function InspectionPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const foundInspection = getInspectionById(id);
    if (foundInspection) {
      setInspection(foundInspection);
    }
    setLoading(false);
  }, [id]);


  if (loading) {
    return <div>Загрузка отчета...</div>;
  }

  if (!inspection) {
    notFound();
  }

  return (
    <InspectionReport inspection={inspection} />
  );
}
