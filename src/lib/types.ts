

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

export type TrafficLightState = 'green' | 'yellow' | 'red';

export interface AssessmentCategory {
    state: TrafficLightState;
    notes: string;
}

export interface Inspection {
  id: string;
  date: string;
  make: string;
  model: string;
  year: number;
  vin: string;
  mileage: number;
  
  // New Ampel-Bewertung system
  paintwork: AssessmentCategory; // Lack
  body: AssessmentCategory; // Karosserie
  interior: AssessmentCategory; // Innenraum
  engineBay: AssessmentCategory; // Motorraum
  underbody: AssessmentCategory; // Unterboden
  engineAndTech: AssessmentCategory; // Motor- & Technik
  glazing: AssessmentCategory; // Verglasung
  electrical: AssessmentCategory; // Elektrische Komponenten
  driverAssistance: AssessmentCategory; // Fahrerassistenz
  safety: AssessmentCategory; // Sicherheit
  documentsAndProofs: AssessmentCategory; // Fahrzeugpapiere & Nachweise
  
  // Kept for detailed measurements
  paintMeasurements: PaintMeasurement[];
  
  // Consolidated into new system, but can keep for extra notes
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
