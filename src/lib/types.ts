export interface Photo {
  id: string;
  url: string;
  comment: string;
  'data-ai-hint'?: string;
}

export interface Inspection {
  id: string;
  date: string;
  make: string;
  model: string;
  year: number;
  vin: string;
  mileage: number;
  bodyCondition: string;
  paintworkThickness: string; // new field
  glassAndLighting: string; // new field
  interiorCondition: string;
  tireCondition: string;
  brakeCondition: string;
  mainComponentsCondition: string;
  documents: string; // new field
  identifiedIssues: string;
  photos: Photo[];
  report: {
    summary: string;
    overallAssessment: string;
    recommendations: string; // new field
  };
  deletionDate?: string | null; // ISO string for expiration date, or null for manual deletion
}
