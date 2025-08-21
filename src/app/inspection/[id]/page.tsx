
'use client';

import { InspectionReport } from "@/components/inspection/InspectionReport";
import { getInspectionById } from "@/lib/storage";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import type { Inspection } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function InspectionPage({ params }: { params: { id: string } }) {
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if the component is mounted on the client to safely access localStorage
    if (typeof window !== 'undefined') {
      const foundInspection = getInspectionById(params.id);
      if (foundInspection) {
        setInspection(foundInspection);
      }
      setLoading(false);
    }
  }, [params.id]);


  if (loading) {
    return (
       <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-9 w-64" />
                    <Skeleton className="h-6 w-24" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </div>
            </div>
             <Skeleton className="h-px w-full" />
            <div className="space-y-4">
                <Skeleton className="h-8 w-48" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            </div>
             <div className="space-y-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-40 w-full" />
            </div>
       </div>
    );
  }

  if (!inspection) {
    // If loading is finished and there's still no inspection, then it's a 404
    return notFound();
  }

  return (
    <InspectionReport inspection={inspection} />
  );
}
