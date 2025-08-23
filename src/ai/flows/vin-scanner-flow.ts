
'use server';

/**
 * @fileOverview Scans a VIN from an image and decodes it using a tool.
 * 
 * - scanVin - A function that handles the VIN scanning and decoding process.
 * - ScanVinInput - The input type for the scanVin function.
 * - ScanVinOutput - The return type for the scanVin function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const VinDataSchema = z.object({
    make: z.string().describe('The make of the vehicle.'),
    model: z.string().describe('The model of the vehicle.'),
    year: z.number().describe('The manufacturing year of the vehicle.'),
});

// Dummy tool to simulate fetching VIN data.
const decodeVinTool = ai.defineTool(
    {
        name: 'decodeVin',
        description: 'Decodes a Vehicle Identification Number (VIN) to get vehicle data.',
        inputSchema: z.object({ vin: z.string().describe('The 17-character VIN.') }),
        outputSchema: VinDataSchema,
    },
    async ({ vin }) => {
        console.log(`Decoding VIN: ${vin}`);
        // In a real application, this would call an external API.
        // For now, we'll return some dummy data.
        if (vin.startsWith('WVW')) {
            return { make: 'Volkswagen', model: 'Golf', year: 2018 };
        }
        if (vin.startsWith('WBA')) {
            return { make: 'BMW', model: 'X5', year: 2020 };
        }
        return { make: 'Unknown', model: 'Unknown', year: new Date().getFullYear() };
    }
);


export const ScanVinInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a VIN plate, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ScanVinInput = z.infer<typeof ScanVinInputSchema>;

export const ScanVinOutputSchema = z.object({
    vin: z.string().describe('The 17-character VIN extracted from the image. Should be uppercase letters and numbers only.'),
    vehicleData: VinDataSchema.optional().describe('The decoded data from the VIN, if available.'),
});
export type ScanVinOutput = z.infer<typeof ScanVinOutputSchema>;


const vinScannerPrompt = ai.definePrompt({
  name: 'vinScannerPrompt',
  input: { schema: ScanVinInputSchema },
  output: { schema: z.object({ vin: z.string() }) },
  prompt: `You are a highly accurate OCR tool. Your task is to extract the 17-character Vehicle Identification Number (VIN) from the provided image. 
  
  The VIN consists of 17 uppercase letters and numbers. Exclude any other text.
  
  Return only the extracted VIN.

  Photo: {{media url=photoDataUri}}`,
});


const vinScannerFlow = ai.defineFlow(
  {
    name: 'vinScannerFlow',
    inputSchema: ScanVinInputSchema,
    outputSchema: ScanVinOutputSchema,
    tools: [decodeVinTool],
  },
  async (input) => {
    const llmResponse = await vinScannerPrompt(input);
    const vin = llmResponse.output?.vin;

    if (!vin || vin.length !== 17) {
        throw new Error('Could not extract a valid 17-character VIN from the image.');
    }

    // Now, let's call the tool to decode the VIN.
    const toolResponse = await ai.generate({
        prompt: `The user's VIN is ${vin}. Please decode it.`,
        tools: [decodeVinTool],
        model: 'googleai/gemini-2.0-flash' // Specify a model that supports tool use
    });
    
    const toolCall = toolResponse.toolCalls()[0];
    const toolOutput = toolCall?.output;
    
    return {
        vin: vin.toUpperCase(),
        vehicleData: toolOutput ? VinDataSchema.parse(toolOutput) : undefined,
    };
  }
);

export async function scanVin(input: ScanVinInput): Promise<ScanVinOutput> {
  return vinScannerFlow(input);
}
