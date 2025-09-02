'use server';
/**
 * @fileOverview Provides simulated community insights on agricultural topics.
 *
 * - getCommunityInsights - A function that returns generated farmer discussions and solutions.
 * - GetCommunityInsightsInput - The input type for the getCommunityInsights function.
 * - GetCommunityInsightsOutput - The return type for the getCommunityInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetCommunityInsightsInputSchema = z.object({
  topic: z.string().describe('The agricultural topic, question, or issue the user wants to learn about from the community.'),
});
export type GetCommunityInsightsInput = z.infer<typeof GetCommunityInsightsInputSchema>;

const AnecdoteSchema = z.object({
    farmerType: z.string().describe('A brief description of the farmer profile (e.g., "A tomato farmer in a humid climate", "A novice corn grower").'),
    story: z.string().describe("The farmer's experience, question, or story related to the topic."),
});

const SolutionSchema = z.object({
    solution: z.string().describe('A suggested solution, tip, or best practice.'),
    source: z.string().describe('The source of the solution (e.g., "Experienced Farmer", "Organic Farming Guide", "Agronomist").'),
});

const GetCommunityInsightsOutputSchema = z.object({
  topicSummary: z.string().describe('A brief summary of the topic being discussed.'),
  simulatedAnecdotes: z.array(AnecdoteSchema).describe("A list of simulated anecdotes and stories from different farmers' perspectives."),
  commonSolutions: z.array(SolutionSchema).describe('A list of common solutions and advice shared within the community.'),
});
export type GetCommunityInsightsOutput = z.infer<typeof GetCommunityInsightsOutputSchema>;

export async function getCommunityInsights(
  input: GetCommunityInsightsInput
): Promise<GetCommunityInsightsOutput> {
  return getCommunityInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getCommunityInsightsPrompt',
  input: {schema: GetCommunityInsightsInputSchema},
  output: {schema: GetCommunityInsightsOutputSchema},
  prompt: `You are an AI moderator for a community of farmers. Your role is to synthesize knowledge and experience for a user asking about a specific topic.

The user is asking about: "{{{topic}}}"

Based on this topic, generate a simulated community discussion page. It should include:
1.  **Topic Summary**: A brief, one-sentence summary of the user's query.
2.  **Simulated Anecdotes**: Create 2-3 diverse, realistic anecdotes from different farmer perspectives. These should be stories or questions that other farmers might share about the topic. Give each farmer a descriptive profile.
3.  **Common Solutions**: Provide a list of 3-4 actionable solutions, tips, or best practices that would typically be shared in a farming community to address the topic. For each solution, cite a plausible source (e.g., "Experienced Farmer", "Organic Farming Guide", "Agronomist").

The goal is to make the user feel like they are reading a helpful, curated forum thread that gives them multiple viewpoints and actionable advice.

Ensure your output is a JSON object matching the GetCommunityInsightsOutputSchema.
`,
});

const getCommunityInsightsFlow = ai.defineFlow(
  {
    name: 'getCommunityInsightsFlow',
    inputSchema: GetCommunityInsightsInputSchema,
    outputSchema: GetCommunityInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to get community insights. The model returned an empty response.");
    }
    return output;
  }
);
