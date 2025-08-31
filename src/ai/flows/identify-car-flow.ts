
'use server';

/**
 * @fileOverview Identifies a car's make, model, and year from a photo.
 * This flow now includes a tool to remember user corrections.
 *
 * - identifyCar - A function that handles the car identification process.
 * - IdentifyCarInput - The input type for the identifyCar function.
 * - IdentifyCarOutput - The return type for the identifyCar function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// In-memory storage for corrections. In a real app, use a database.
const corrections = new Map<string, { make: string, model: string, year: number }>();

const rememberCorrectionTool = ai.defineTool(
    {
        name: 'rememberCorrection',
        description: 'Saves the corrected car identification data provided by the user for a specific image. Use this to improve future identifications.',
        inputSchema: z.object({
            photoIdentifier: z.string().describe('A unique identifier for the photo, like a hash of the image data.'),
            make: z.string().describe('The corrected make of the car.'),
            model: z.string().describe('The corrected model of the car.'),
            year: z.number().describe('The corrected year of the car.'),
        }),
        outputSchema: z.object({ success: z.boolean() }),
    },
    async ({ photoIdentifier, make, model, year }) => {
        corrections.set(photoIdentifier, { make, model, year });
        console.log(`Correction saved for ${photoIdentifier}: ${make} ${model} ${year}`);
        return { success: true };
    }
);


const IdentifyCarInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a car, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  userCorrection: z.object({
      make: z.string(),
      model: z.string(),
      year: z.number(),
  }).optional().describe("If the user has corrected the initial identification, provide the corrected data here. The AI will learn from this."),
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
    tools: [rememberCorrectionTool],
  },
  async input => {

    if (input.userCorrection) {
        // Simple hash for photo identification. In a real app, use a more robust method.
        const photoIdentifier = input.photoDataUri.substring(input.photoDataUri.length - 50);
        await rememberCorrectionTool({ photoIdentifier, ...input.userCorrection });
        // We don't need to return anything here, just learn.
        // The flow could be structured to only learn, but for simplicity we do it here.
    }

    const {output} = await identifyCarPrompt(input);
    return output!;
  }
);


export async function identifyCar(input: IdentifyCarInput): Promise<IdentifyCarOutput> {
  return identifyCarFlow(input);
}
