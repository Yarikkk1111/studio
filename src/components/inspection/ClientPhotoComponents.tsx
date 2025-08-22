'use client';

import dynamic from "next/dynamic";

// Dynamically import components that use Konva with SSR turned off
export const PhotoWithDefectsClient = dynamic(
  () => import('./InspectionReport').then(mod => mod.PhotoWithDefects),
  { ssr: false, loading: () => <div className="aspect-video w-full bg-muted animate-pulse rounded-lg" /> }
);

export const PhotoEditorClient = dynamic(
  () => import('./PhotoEditor').then(mod => mod.PhotoEditor),
  { ssr: false }
);
