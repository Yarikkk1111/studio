

export interface DefectMark {
  x: number;
  y: number;
  radius: number;
}

export interface Photo {
  id: string;
  url: string;
  comment: string;
  category: string;
  categoryLabel: string;
  'data-ai-hint'?: string;
  defects?: DefectMark[];
}

export interface PaintMeasurement {
  part: string;
  value: string;
}

export type ConditionKey = 'excellent' | 'good' | 'needs_attention' | 'needs_replacement' | 'engine_noise' | 'N/A';

export interface Inspection {
  id: string;
  date: string;
  make: string;
  model: string;
  year: number;
  vin: string;
  mileage: number;
  bodyCondition: string;
  paintMeasurements: PaintMeasurement[];
  glassAndLighting: string; 
  interiorCondition: string;
  tireCondition: string;
  brakeCondition: string;
  suspensionCondition: string;
  mainComponentsCondition: string;
  computerDiagnostics: string;
  documents: string; 
  identifiedIssues: string;
  photos: Photo[];
  avatarUrl?: string; // Avatar image for the car
  report: {
    summary: string;
    overallAssessment: string;
    recommendations: string;
  };
  language: string; 
}

    