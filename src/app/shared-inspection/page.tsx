// src/app/shared-inspection/page.tsx
'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import LZString from 'lz-string';
import type { Inspection } from '@/lib/types';
import { InspectionReport } from '@/components/inspection/InspectionReport';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function ReportSkeleton() {
  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="space-y-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
       <Skeleton className="h-px w-full" />
       <Card>
        <CardHeader><Skeleton className="h-7 w-48" /></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1"><Skeleton className="h-4 w-12" /><Skeleton className="h-5 w-24" /></div>
            <div className="space-y-1"><Skeleton className="h-4 w-16" /><Skeleton className="h-5 w-20" /></div>
            <div className="space-y-1"><Skeleton className="h-4 w-20" /><Skeleton className="h-5 w-24" /></div>
            <div className="space-y-1"><Skeleton className="h-4 w-12" /><Skeleton className="h-5 w-20" /></div>
        </CardContent>
       </Card>
    </div>
  );
}


function SharedInspectionContent() {
  const searchParams = useSearchParams();
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = searchParams.get('data');
    if (data) {
      try {
        const decompressed = LZString.decompressFromEncodedURIComponent(data);
        if (decompressed) {
          const parsedData = JSON.parse(decompressed);
          // Here we can add more validation if needed with Zod
          setInspection(parsedData as Inspection);
        } else {
           setError("Failed to decompress data. The link might be corrupted.");
        }
      } catch (e) {
        console.error("Failed to parse inspection data:", e);
        setError("Failed to parse inspection data. The link seems to be invalid.");
      }
    } else {
        setError("No inspection data found in the link.");
    }
    setLoading(false);
  }, [searchParams]);

  if (loading) {
      return <ReportSkeleton />;
  }

  if (error) {
    return (
        <div className="flex justify-center items-center py-20">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-destructive/10 p-3 rounded-full">
                        <AlertTriangle className="h-8 w-8 text-destructive" />
                    </div>
                    <CardTitle className="mt-4">Report Not Found</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-muted-foreground">{error}</p>
                </CardContent>
            </Card>
        </div>
    );
  }

  if (!inspection) {
    return <ReportSkeleton />;
  }

  return <InspectionReport inspection={inspection} />;
}


export default function SharedInspectionPage() {
    return (
        <Suspense fallback={<ReportSkeleton />}>
            <SharedInspectionContent />
        </Suspense>
    )
}
