'use server';
/**
 * @fileOverview Analyzes a crop image to detect potential diseases, including confidence estimation.
 *
 * - analyzeCropImageForDisease - A function that handles the crop image analysis for disease detection.
 * - AnalyzeCropImageForDiseaseInput - The input type for the analyzeCropImageForDisease function.
 * - AnalyzeCropImageForDiseaseOutput - The return type for the analyzeCropImageForDisease function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCropImageForDiseaseInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
    cropName: z.string().optional().describe('The name of the crop being analyzed (e.g., "Tomato", "Corn").'),
});
export type AnalyzeCropImageForDiseaseInput = z.infer<typeof AnalyzeCropImageForDiseaseInputSchema>;

const AnalyzeCropImageForDiseaseOutputSchema = z.object({
  diseaseDetected: z.boolean().describe('Whether a disease is detected in the crop image.'),
  diseaseName: z.string().describe('The name of the detected disease, if any.'),
  description: z.string().describe('A description of the detected disease, including symptoms and potential impact.'),
  visualSymptoms: z.array(z.string()).describe('A list of visual symptoms to look for to confirm the diagnosis.'),
  yieldImpact: z.string().describe('The potential impact on crop yield if the disease is left untreated.'),
  confidence: z
    .number()
    .describe('The confidence level (0-1) of the disease detection.'),
  assessment: z
    .string()
    .describe('An overall assessment of the crop health based on the image.'),
  treatment: z.array(z.string()).describe('A list of recommended pesticides, fungicides, or organic treatments for the detected disease.'),
  prevention: z.array(z.string()).describe('A list of suggested prevention measures for the future.'),
  safeHandlingInstructions: z.array(z.string()).optional().describe('Instructions for safely handling recommended treatments.'),
  disclaimer: z.string().optional().describe('A disclaimer to show when confidence is low'),
});
export type AnalyzeCropImageForDiseaseOutput = z.infer<typeof AnalyzeCropImageForDiseaseOutputSchema>;

export async function analyzeCropImageForDisease(
  input: AnalyzeCropImageForDiseaseInput
): Promise<AnalyzeCropImageForDiseaseOutput> {
  return analyzeCropImageForDiseaseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCropImageForDiseasePrompt',
  input: {schema: AnalyzeCropImageForDiseaseInputSchema},
  output: {schema: AnalyzeCropImageForDiseaseOutputSchema},
  prompt: `You are an expert in identifying crop diseases from images. Analyze the image and provide the following information:

The user has specified that this is a photo of a {{#if cropName}}'{{cropName}}'{{else}}crop{{/if}}. If a crop name is provided, use that to improve the accuracy of your diagnosis.

1.  Whether a disease is detected in the crop image (diseaseDetected: boolean).
2.  The name of the detected disease, if any (diseaseName: string).
3.  A description of the detected disease, including its common symptoms and potential impact on the crop. If no disease is detected, this can be an empty string. (description: string).
4.  A list of key visual symptoms to look for on the plant to help confirm the diagnosis. (visualSymptoms: string[]).
5.  The potential impact on crop yield if the disease is left untreated. (yieldImpact: string).
6.  The confidence level (0-1) of the disease detection (confidence: number).
7.  An overall assessment of the crop health based on the image (assessment: string).
8.  A list of recommended pesticides, fungicides, or organic treatments for the detected disease (treatment: string[]).
9.  A list of suggested prevention measures for the future (prevention: string[]).
10. If treatments are recommended, provide safe handling instructions for them (safeHandlingInstructions: string[], optional).
11. A disclaimer to show when confidence is low (disclaimer: string, optional). Only show a disclaimer if confidence is below 0.5

Here is the crop image:

{{media url=photoDataUri}}

Ensure that your output is formatted as a JSON object matching the AnalyzeCropImageForDiseaseOutputSchema. Provide detailed assessment. If there's a disease detected, describe its symptoms, potential impact on the crop, and provide actionable treatment and prevention steps. If no disease is detected, the treatment and prevention arrays can be empty. If confidence is low, encourage the user to seek expert advice.
`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const analyzeCropImageForDiseaseFlow = ai.defineFlow(
  {
    name: 'analyzeCropImageForDiseaseFlow',
    inputSchema: AnalyzeCropImageForDiseaseInputSchema,
    outputSchema: AnalyzeCropImageForDiseaseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);

    // Add a disclaimer if confidence is low
    if (output && output.confidence < 0.5) {
      output.disclaimer = 'The confidence in the disease assessment is low. Please seek expert advice for accurate diagnosis.';
    }

    return output!;
  }
);
