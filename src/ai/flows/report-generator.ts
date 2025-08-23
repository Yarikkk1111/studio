
// This file uses server-side code.
'use server';

/**
 * @fileOverview Generates a summarized report of a car inspection, including problems and condition assessment.
 *
 * - generateReport - A function that generates the report.
 * - ReportInput - The input type for the generateReport function.
 * - ReportOutput - The return type for the generateReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReportInputSchema = z.object({
  make: z.string().describe('The make of the car.'),
  model: z.string().describe('The model of the car.'),
  year: z.string().describe('The year the car was manufactured.'),
  vin: z.string().describe('The VIN of the car.'),
  mileage: z.number().describe('The mileage of the car.'),

  // Ampel-Bewertung system inputs
  paintwork: z.string().describe("Condition of the paintwork (e.g., 'green: OK', 'yellow: minor scratches')."),
  body: z.string().describe("Condition of the body (e.g., 'green: accident-free')."),
  interior: z.string().describe("Condition of the interior."),
  engineBay: z.string().describe("Condition of the engine bay."),
  underbody: z.string().describe("Condition of the underbody and chassis."),
  engineAndTech: z.string().describe("Condition of the engine and technical components."),
  glazing: z.string().describe("Condition of the glazing and windows."),
  electrical: z.string().describe("Condition of the electrical components."),
  driverAssistance: z.string().describe("Condition of the driver assistance systems."),
  safety: z.string().describe("Condition of safety components like brakes and tires."),
  documentsAndProofs: z.string().describe("Status of documents and service history."),
  
  paintworkThickness: z.string().describe('The paintwork thickness measurements and notes. This is a free-form text input, e.g. "Hood: 120; Roof: 110; Front left door: 190 (repainted)".'),
  identifiedIssues: z.string().describe('A detailed list of identified issues during the car inspection.'),
  language: z.string().describe('The language for the generated report (e.g., "de", "en", "ru").'),
});
export type ReportInput = z.infer<typeof ReportInputSchema>;

const ReportOutputSchema = z.object({
  summary: z.string().describe('A summarized report of the car inspection.'),
  overallAssessment: z.string().describe('The overall condition assessment of the car (e.g., Good, Needs Repair, Not Recommended).'),
  recommendations: z.string().describe('Actionable recommendations for the potential buyer.'),
});
export type ReportOutput = z.infer<typeof ReportOutputSchema>;


const generateReportPrompt = ai.definePrompt({
    name: 'generateReportPrompt',
    input: { schema: ReportInputSchema },
    output: { schema: ReportOutputSchema },
    prompt: `You are an expert car inspector, skilled at creating detailed and easy-to-understand car inspection reports for clients. Your tone should be official and professional.

  Based on the following information, generate a concise summary, provide an overall assessment, and give actionable recommendations for the client.

  **IMPORTANT: Generate the entire report (summary, overall assessment, and recommendations) in the following language: {{language}}**

  Car Details:
  - Make: {{make}}
  - Model: {{model}}
  - Year: {{year}}
  - VIN: {{vin}}
  - Mileage: {{mileage}}

  Inspection Details (Ampel System):
  - Paintwork: {{paintwork}}
  - Body: {{body}}
  - Interior: {{interior}}
  - Engine Bay: {{engineBay}}
  - Underbody: {{underbody}}
  - Engine & Tech: {{engineAndTech}}
  - Glazing: {{glazing}}
  - Electrical Components: {{electrical}}
  - Driver Assistance: {{driverAssistance}}
  - Safety (Brakes, Tires): {{safety}}
  - Documents & Proofs: {{documentsAndProofs}}

  - Paintwork Thickness Measurements: {{paintworkThickness}}
  - General Identified Issues: {{identifiedIssues}}

  ---

  Now, generate the report in three parts in the requested language ({{language}}):

  1.  **Summary:**
      Provide a brief list of the most significant positive and negative findings from the inspection. Mention key issues from the 'yellow' and 'red' categories.

  2.  **Overall Assessment:**
      Give an overall condition assessment. For Russian use: 'Отличное', 'Хорошее', 'Требует ремонта', 'Не рекомендовано'. For German use: 'Ausgezeichnet', 'Gut', 'Reparaturbedürftig', 'Nicht empfohlen'. For English use: 'Excellent', 'Good', 'Needs Repair', 'Not Recommended'.

  3.  **Recommendations:**
      Provide clear, actionable advice for the potential buyer. For example: "Рекомендуется заменить задние шины в ближайшее время. Царапину на бампере можно устранить полировкой." or "Требуется замена лобового стекла, полная замена тормозов, диагностика двигателя. Покупка связана с высокими рисками."
`,
  })


const reportGeneratorFlow = ai.defineFlow(
  {
    name: 'reportGeneratorFlow',
    inputSchema: ReportInputSchema,
    outputSchema: ReportOutputSchema,
  },
  async input => {
    const { output } = await generateReportPrompt(input);
    return output!;
  }
);

export async function generateReport(input: ReportInput): Promise<ReportOutput> {
  return reportGeneratorFlow(input);
}
