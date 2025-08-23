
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
    isCar: z.boolean().describe('Whether the image is determined to be a car.'),
    make: z.string().describe('The make of the identified car (e.g., "Volkswagen"). Set to "N/A" if not a car or not identifiable.'),
    model: z.string().describe('The model of the identified car (e.g., "Golf"). Set to "N/A" if not a car or not identifiable.'),
    year: z.number().describe('The estimated year of manufacture for the identified car (e.g., 2018). Set to 0 if not a car or not identifiable.'),
    confidence: z.string().describe('The confidence level of the identification (e.g., "High", "Medium", "Low").'),
});
export type IdentifyCarOutput = z.infer<typeof IdentifyCarOutputSchema>;


const identifyCarPrompt = ai.definePrompt({
  name: 'identifyCarPrompt',
  input: {schema: IdentifyCarInputSchema},
  output: {schema: IdentifyCarOutputSchema},
  prompt: `You are an expert in car identification. Your task is to analyze the provided image.

1.  First, determine if the image actually contains a car. If it does not, set the isCar field to false and all other fields to their "not applicable" values (e.g., "N/A" for strings, 0 for numbers).
2.  If the image contains a car, identify its make, model, and estimated year of manufacture.
3.  Provide a confidence level for your identification (High, Medium, or Low). If you are uncertain, state "Low" confidence.

Provide only the JSON output based on the schema.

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
