export interface Photo {
  id: string;
  url: string;
  comment: string;
  category: string;
  categoryLabel: string;
  'data-ai-hint'?: string;
}

export interface PaintMeasurement {
  part: string;
  value: string;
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
  paintMeasurements: PaintMeasurement[];
  glassAndLighting: string; 
  interiorCondition: string;
  tireCondition: string;
  brakeCondition: string;
  mainComponentsCondition: string;
  documents: string; 
  identifiedIssues: string;
  photos: Photo[];
  avatarUrl?: string; // Avatar image for the car
  avatarFile?: File; // Temporary file for upload
  report: {
    summary: string;
    overallAssessment: string;
    recommendations: string;
  };
  language: string; 
}
