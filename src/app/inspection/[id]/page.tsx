
'use client';

import { InspectionReport } from "@/components/inspection/InspectionReport";
import { PageHeader } from "@/components/layout/PageHeader";
import { getInspectionById } from "@/lib/storage";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Inspection } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/hooks/use-language";

const ReportSkeleton = () => (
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
    <Separator />
    <Card>
      <CardHeader><Skeleton className="h-7 w-48" /></CardHeader>
      <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="space-y-2"><Skeleton className="h-4 w-12" /><Skeleton className="h-5 w-24" /></div>
        <div className="space-y-2"><Skeleton className="h-4 w-16" /><Skeleton className="h-5 w-20" /></div>
        <div className="space-y-2"><Skeleton className="h-4 w-20" /><Skeleton className="h-5 w-24" /></div>
        <div className="space-y-2"><Skeleton className="h-4 w-12" /><Skeleton className="h-5 w-20" /></div>
      </CardContent>
    </Card>
     <Card>
      <CardHeader><Skeleton className="h-7 w-56" /></CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center"><Skeleton className="h-5 w-32" /> <Skeleton className="h-5 w-24" /></div>
        <Skeleton className="h-20 w-full" />
      </CardContent>
    </Card>
     <div className="grid md:grid-cols-2 gap-6">
        <Card>
            <CardHeader><Skeleton className="h-7 w-48" /></CardHeader>
            <CardContent className="space-y-3">
                <div className="flex justify-between items-center"><Skeleton className="h-5 w-24" /><Skeleton className="h-5 w-20" /></div>
                <div className="flex justify-between items-center"><Skeleton className="h-5 w-20" /><Skeleton className="h-5 w-24" /></div>
                <div className="flex justify-between items-center"><Skeleton className="h-5 w-16" /><Skeleton className="h-5 w-20" /></div>
                <div className="flex justify-between items-center"><Skeleton className="h-5 w-32" /><Skeleton className="h-5 w-24" /></div>
            </CardContent>
        </Card>
        <Card>
             <CardHeader><Skeleton className="h-7 w-52" /></CardHeader>
            <CardContent className="space-y-3">
                 <div className="flex justify-between items-center"><Skeleton className="h-5 w-32" /><Skeleton className="h-5 w-24" /></div>
                 <div className="flex justify-between items-center"><Skeleton className="h-5 w-24" /><Skeleton className="h-5 w-20" /></div>
            </CardContent>
        </Card>
     </div>
  </div>
);


export default function InspectionPage() {
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const { t } = useLanguage();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  useEffect(() => {
    if (id) {
      const foundInspection = getInspectionById(id);
      if (foundInspection) {
        setInspection(foundInspection);
      }
      setLoading(false);
    }
  }, [id]);


  if (loading) {
    return <ReportSkeleton />;
  }

  if (!inspection) {
    return notFound();
  }

  return (
    <>
      <PageHeader title={t('report_title')} />
      <InspectionReport inspection={inspection} />
    </>
  );
}
