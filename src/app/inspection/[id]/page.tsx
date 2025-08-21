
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
    // Check if the component is mounted on the client
    if (typeof window !== 'undefined') {
      const foundInspection = getInspectionById(id);
      if (foundInspection) {
        setInspection(foundInspection);
      }
      setLoading(false);
    }
  }, [id]);


  if (loading) {
    return <div>Загрузка отчета...</div>;
  }

  if (!inspection) {
    // Because getInspectionById can only run on the client, we might briefly see a "not found" state
    // during server rendering or initial client render before useEffect runs. 
    // Returning null or a loading indicator here for the server/initial render is often better
    // than immediately calling notFound() if the data is expected to be client-side.
    // However, if loading is false and inspection is still null, then it's truly not found.
    return notFound();
  }

  return (
    <InspectionReport inspection={inspection} />
  );
}
