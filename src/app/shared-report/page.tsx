// src/app/shared-report/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useHash } from 'hooks/use-hash';
import LZString from 'lz-string';
import type { Inspection } from '@/lib/types';
import { InspectionReport } from '@/components/inspection/InspectionReport';
import { PageHeader } from '@/components/layout/PageHeader';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';

const ReportSkeleton = () => (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex justify-between items-start gap-4">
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
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-96 w-full" />
    </div>
);

export default function SharedReportPage() {
    const [inspection, setInspection] = useState<Inspection | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const hash = useHash();
    const { t } = useLanguage();

    useEffect(() => {
        if (hash) {
            try {
                const decompressed = LZString.decompressFromEncodedURIComponent(hash);
                if (!decompressed) {
                    throw new Error("Invalid or empty data in URL.");
                }
                const data = JSON.parse(decompressed);
                setInspection(data);
            } catch (e) {
                console.error("Failed to parse shared data:", e);
                setError("Could not load the shared report. The link may be corrupted or invalid.");
            } finally {
                setLoading(false);
            }
        } else {
            // No hash found
            setLoading(false);
            setError("No report data found in the URL. Please check the link and try again.");
        }
    }, [hash]);

    return (
        <div>
            <PageHeader />
            {loading && <ReportSkeleton />}
            {error && (
                <Alert variant="destructive" className="max-w-4xl mx-auto">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error Loading Report</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            {inspection && <InspectionReport inspection={inspection} isShared={true} />}
        </div>
    );
}
