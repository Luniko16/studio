'use server';
/**
 * @fileOverview Provides simulated expert advice on agricultural topics.
 *
 * - getExpertAdvice - A function that returns a generated expert response.
 * - GetExpertAdviceInput - The input type for the getExpertAdvice function.
 * - GetExpertAdviceOutput - The return type for the getExpertAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetExpertAdviceInputSchema = z.object({
  question: z.string().describe('The user\'s question for the agricultural expert.'),
  topic: z.string().describe('The general topic of the question (e.g., "pest control", "fertilization").'),
});
export type GetExpertAdviceInput = z.infer<typeof GetExpertAdviceInputSchema>;

const ExpertResponseSchema = z.object({
  expertName: z.string().describe("The name of the simulated expert (e.g., 'Dr. Evelyn Reed')."),
  expertTitle: z.string().describe("The expert's title (e.g., 'Agronomist & Soil Scientist')."),
  response: z.string().describe("The expert's detailed answer to the user's question."),
  actionableSteps: z.array(z.string()).describe('A list of clear, actionable steps the user should take.'),
  furtherReading: z.array(z.object({
    title: z.string(),
    url: z.string().optional(),
  })).describe('A list of suggested resources for further reading.'),
});

const GetExpertAdviceOutputSchema = z.object({
  advice: ExpertResponseSchema,
});
export type GetExpertAdviceOutput = z.infer<typeof GetExpertAdviceOutputSchema>;

export async function getExpertAdvice(
  input: GetExpertAdviceInput
): Promise<GetExpertAdviceOutput> {
  return getExpertAdviceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getExpertAdvicePrompt',
  input: {schema: GetExpertAdviceInputSchema},
  output: {schema: GetExpertAdviceOutputSchema},
  prompt: `You are an AI role-playing as a world-class agricultural expert. A farmer has reached out to you with a question.

Your persona: You are knowledgeable, empathetic, and practical. You should generate a name and title for yourself.

The user's question is about the topic: "{{topic}}".
The specific question is: "{{question}}"

Based on this, provide a comprehensive response that includes:
1.  **Expert Persona**: Generate a realistic name and title for yourself.
2.  **Detailed Response**: Directly answer the user's question with expertise and clarity.
3.  **Actionable Steps**: Provide a clear, step-by-step list of actions the farmer should take.
4.  **Further Reading**: Suggest 2-3 credible resources (articles, guides) for more information. You can make up realistic titles, and you don't need to provide real URLs.

Your goal is to provide a response that is not only informative but also empowers the farmer to take effective action.

Ensure your output is a JSON object matching the GetExpertAdviceOutputSchema.
`,
});

const getExpertAdviceFlow = ai.defineFlow(
  {
    name: 'getExpertAdviceFlow',
    inputSchema: GetExpertAdviceInputSchema,
    outputSchema: GetExpertAdviceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to get expert advice. The model returned an empty response.");
    }
    return output;
  }
);
