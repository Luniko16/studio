'use server';
/**
 * @fileOverview Compares two crop images to assess changes in health over time.
 *
 * - compareCropImages - A function that handles the crop image comparison.
 * - CompareCropImagesInput - The input type for the compareCropImages function.
 * - CompareCropImagesOutput - The return type for the compareCropImages function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';


const PreviousAnalysisSchema = z.object({
    diseaseDetected: z.boolean(),
    diseaseName: z.string(),
    assessment: z.string(),
});

// Re-defining the schema here to avoid invalid server module exports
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
  treatment: z.array(z.string()).describe('A list of recommended pesticides, fungicides, or organic treatments.'),
  prevention: z.array(z.string()).describe('A list of suggested prevention measures for the future.'),
  safeHandlingInstructions: z.array(z.string()).optional().describe('Instructions for safely handling recommended treatments.'),
  disclaimer: z.string().optional().describe('A disclaimer to show when confidence is low'),
});


export const CompareCropImagesInputSchema = z.object({
  previousPhotoDataUri: z
    .string()
    .describe(
      "The previous photo of a crop, as a data URI."
    ),
  newPhotoDataUri: z
    .string()
    .describe(
      "The new photo of the same crop, as a data URI."
    ),
  previousAnalysis: PreviousAnalysisSchema.describe("The analysis result from the previous photo."),
});
export type CompareCropImagesInput = z.infer<typeof CompareCropImagesInputSchema>;


const ComparisonSchema = z.object({
    trend: z.enum(["IMPROVING", "WORSENING", "STABLE"]).describe("The health trend of the crop."),
    assessment: z.string().describe("A detailed comparison assessment explaining the changes observed between the two images and what they mean for the crop's health."),
});

export const CompareCropImagesOutputSchema = z.object({
    comparison: ComparisonSchema,
    newAnalysis: AnalyzeCropImageForDiseaseOutputSchema,
});
export type CompareCropImagesOutput = z.infer<typeof CompareCropImagesOutputSchema>;


export async function compareCropImages(
  input: CompareCropImagesInput
): Promise<CompareCropImagesOutput> {
  return compareCropImagesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'compareCropImagesPrompt',
  input: {schema: CompareCropImagesInputSchema},
  output: {schema: CompareCropImagesOutputSchema},
  prompt: `You are an expert in analyzing crop health over time by comparing images. You will be given a previous image, its analysis, and a new image of the same crop.

Your task is to:
1.  Analyze the new crop image thoroughly, providing a full analysis (disease detection, description, symptoms, etc.) just like a standalone analysis.
2.  Compare the new image to the previous image.
3.  Based on the comparison, determine the health trend: IMPROVING, WORSENING, or STABLE.
4.  Provide a detailed comparison assessment. Explain the changes you see (e.g., "The lesions have darkened and spread," or "The yellowing of the leaves has reduced significantly").
5.  Combine the new analysis and the comparison into a single response.

Previous Crop Image:
{{media url=previousPhotoDataUri}}

Previous Analysis:
- Disease Detected: {{previousAnalysis.diseaseDetected}}
- Disease Name: {{previousAnalysis.diseaseName}}
- Assessment: {{previousAnalysis.assessment}}

New Crop Image:
{{media url=newPhotoDataUri}}

Provide a complete analysis for the **new image** first, and then provide the comparison object. Ensure your output is a single JSON object that matches the CompareCropImagesOutputSchema exactly.
`,
});

const compareCropImagesFlow = ai.defineFlow(
  {
    name: 'compareCropImagesFlow',
    inputSchema: CompareCropImagesInputSchema,
    outputSchema: CompareCropImagesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    
    // Add a disclaimer if confidence is low on the new analysis
    if (output && output.newAnalysis.confidence < 0.5) {
      output.newAnalysis.disclaimer = 'The confidence in this new disease assessment is low. Please seek expert advice for accurate diagnosis.';
    }

    return output!;
  }
);
