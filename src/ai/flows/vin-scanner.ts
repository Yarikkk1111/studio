// src/ai/flows/vin-scanner.ts
'use server';
/**
 * @fileOverview A VIN scanner AI agent.
 *
 * - scanVin - A function that handles the VIN scanning process.
 * - ScanVinInput - The input type for the scanVin function.
 * - ScanVinOutput - The return type for the scanVin function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScanVinInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a VIN, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ScanVinInput = z.infer<typeof ScanVinInputSchema>;

const ScanVinOutputSchema = z.object({
  make: z.string().describe('The make of the vehicle.'),
  model: z.string().describe('The model of the vehicle.'),
  year: z.string().describe('The year of the vehicle.'),
  vin: z.string().describe('The VIN of the vehicle.'),
});
export type ScanVinOutput = z.infer<typeof ScanVinOutputSchema>;

export async function scanVin(input: ScanVinInput): Promise<ScanVinOutput> {
  return scanVinFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scanVinPrompt',
  input: {schema: ScanVinInputSchema},
  output: {schema: ScanVinOutputSchema},
  prompt: `You are an expert in vehicle identification.

You will use this information from a photo to identify the make, model, year, and VIN of the vehicle.

Photo: {{media url=photoDataUri}}`,
});

const scanVinFlow = ai.defineFlow(
  {
    name: 'scanVinFlow',
    inputSchema: ScanVinInputSchema,
    outputSchema: ScanVinOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
