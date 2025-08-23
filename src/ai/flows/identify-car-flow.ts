
'use server';

/**
 * @fileOverview Identifies a car's make, model, and year from a photo.
 *
 * - identifyCar - A function that handles the car identification process.
 * - IdentifyCarInput - The input type for the identifyCar function.
 * - IdentifyCarOutput - The return type for the identifyCar function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyCarInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a car, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyCarInput = z.infer<typeof IdentifyCarInputSchema>;

const IdentifyCarOutputSchema = z.object({
    make: z.string().describe('The make of the identified car (e.g., "Volkswagen").'),
    model: z.string().describe('The model of the identified car (e.g., "Golf").'),
    year: z.number().describe('The estimated year of manufacture for the identified car (e.g., 2018).'),
});
export type IdentifyCarOutput = z.infer<typeof IdentifyCarOutputSchema>;


const identifyCarPrompt = ai.definePrompt({
  name: 'identifyCarPrompt',
  input: {schema: IdentifyCarInputSchema},
  output: {schema: IdentifyCarOutputSchema},
  prompt: `You are an expert in car identification. Analyze the provided image and identify the car's make, model, and year of manufacture.

Provide only the make, model, and year.

Photo: {{media url=photoDataUri}}`,
});


const identifyCarFlow = ai.defineFlow(
  {
    name: 'identifyCarFlow',
    inputSchema: IdentifyCarInputSchema,
    outputSchema: IdentifyCarOutputSchema,
  },
  async input => {
    const {output} = await identifyCarPrompt(input);
    return output!;
  }
);


export async function identifyCar(input: IdentifyCarInput): Promise<IdentifyCarOutput> {
  return identifyCarFlow(input);
}
