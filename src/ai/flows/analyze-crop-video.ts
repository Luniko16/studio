'use server';
/**
 * @fileOverview Analyzes a crop video to detect potential diseases and assess overall field health.
 *
 * - analyzeCropVideo - A function that handles the crop video analysis.
 * - AnalyzeCropVideoInput - The input type for the analyzeCropVideo function.
 * - AnalyzeCropVideoOutput - The return type for the analyzeCropVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCropVideoInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A video of a crop field, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeCropVideoInput = z.infer<typeof AnalyzeCropVideoInputSchema>;

const AnalyzeCropVideoOutputSchema = z.object({
  overallAssessment: z
    .string()
    .describe(
      'A summary of the overall health of the crop field based on the video.'
    ),
  detectedIssues: z.array(z.object({
    diseaseName: z.string().describe('The name of the detected disease or issue.'),
    estimatedPrevalence: z.string().describe('An estimation of how widespread the issue is in the video (e.g., "isolated patches", "widespread").'),
    symptoms: z.string().describe('A description of the observed symptoms.'),
  })).describe('A list of diseases or issues detected in the video.'),
  
  treatmentRecommendations: z
    .array(z.string())
    .describe('A list of recommended pesticides, fungicides, or organic treatments for any detected diseases.'),
  preventionRecommendations: z
    .array(z.string())
    .describe('A list of suggested prevention measures for the future.'),
  safeHandlingInstructions: z.array(z.string()).optional().describe('Instructions for safely handling recommended treatments.'),
});
export type AnalyzeCropVideoOutput = z.infer<typeof AnalyzeCropVideoOutputSchema>;

export async function analyzeCropVideo(
  input: AnalyzeCropVideoInput
): Promise<AnalyzeCropVideoOutput> {
  return analyzeCropVideoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCropVideoPrompt',
  input: {schema: AnalyzeCropVideoInputSchema},
  output: {schema: AnalyzeCropVideoOutputSchema},
  prompt: `You are an expert in identifying crop diseases from video footage. Analyze the provided video of a crop field and provide a comprehensive report.

Look for signs of disease, pests, nutrient deficiencies, or other issues. Assess the overall health and uniformity of the crops.

Based on the video, provide the following:

1.  **Overall Assessment**: A summary of the field's health.
2.  **Detected Issues**: A list of any problems you identify. For each issue, include:
    *   The name of the disease/issue.
    *   An estimate of its prevalence (e.g., isolated, patchy, widespread).
    *   The symptoms you observed.
3.  **Treatment Recommendations**: Recommended pesticides, fungicides, or organic treatments to treat the identified issues.
4.  **Prevention Recommendations**: Proactive measures to prevent future problems.
5.  **Safe Handling Instructions**: If treatments are recommended, provide instructions for safely handling them.

If the field appears healthy, state that and provide general best practices for maintaining a healthy crop.

Here is the crop video:

{{media url=videoDataUri}}

Ensure that your output is formatted as a JSON object matching the AnalyzeCropVideoOutputSchema.
`,
   config: {
    model: 'googleai/gemini-1.5-pro-preview', // Use a model that supports video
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

const analyzeCropVideoFlow = ai.defineFlow(
  {
    name: 'analyzeCropVideoFlow',
    inputSchema: AnalyzeCropVideoInputSchema,
    outputSchema: AnalyzeCropVideoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
