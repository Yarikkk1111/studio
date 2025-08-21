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
  year: z.number().describe('The year the car was manufactured.'),
  vin: z.string().describe('The VIN of the car.'),
  mileage: z.number().describe('The mileage of the car.'),
  bodyCondition: z.string().describe('The condition of the car body.'),
  interiorCondition: z.string().describe('The condition of the car interior.'),
  tireCondition: z.string().describe('The condition of the tires.'),
  brakeCondition: z.string().describe('The condition of the brakes.'),
  mainComponentsCondition: z.string().describe('The condition of the main components of the car.'),
  identifiedIssues: z.string().describe('A detailed list of identified issues during the car inspection.'),
});
export type ReportInput = z.infer<typeof ReportInputSchema>;

const ReportOutputSchema = z.object({
  summary: z.string().describe('A summarized report of the car inspection.'),
  overallAssessment: z.string().describe('The overall condition assessment of the car (e.g., Good, Needs Repair, Not Recommended).'),
});
export type ReportOutput = z.infer<typeof ReportOutputSchema>;


const generateReportPrompt = ai.definePrompt({
    name: 'generateReportPrompt',
    input: { schema: ReportInputSchema },
    output: { schema: ReportOutputSchema },
    prompt: `You are an expert car inspector, skilled at summarizing car inspection reports.

  Based on the following information, generate a concise summary of the car's condition and provide an overall assessment.

  Car Details:
  Make: {{make}}
  Model: {{model}}
  Year: {{year}}
  VIN: {{vin}}
  Mileage: {{mileage}}

  Condition:
  Body: {{bodyCondition}}
  Interior: {{interiorCondition}}
  Tires: {{tireCondition}}
  Brakes: {{brakeCondition}}
  Main Components: {{mainComponentsCondition}}

  Identified Issues: {{identifiedIssues}}

  Summary:
  Provide a brief list of the most significant problems found during the inspection.

  Overall Assessment:
  Give an overall condition assessment (e.g., Хорошее, Требует ремонта, Не рекомендовано) based on the information provided.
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
