'use server';
/**
 * @fileOverview Provides location-based agricultural insights.
 *
 * - getLocationInsights - A function that returns insights based on geolocation.
 * - GetLocationInsightsInput - The input type for the getLocationInsights function.
 * - GetLocationInsightsOutput - The return type for the getLocationInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetLocationInsightsInputSchema = z.object({
  latitude: z.number().describe('The latitude of the user.'),
  longitude: z.number().describe('The longitude of the user.'),
});
export type GetLocationInsightsInput = z.infer<typeof GetLocationInsightsInputSchema>;

const GetLocationInsightsOutputSchema = z.object({
  regionalDiseases: z.array(z.string()).describe('A list of common crop diseases in the specified region.'),
  regionalCrops: z.array(z.string()).describe('A list of crops that grow well in the specified region.'),
  soilType: z.string().describe('The typical soil type in the region.'),
  recommendations: z.string().describe('General recommendations for farming in this region.'),
});
export type GetLocationInsightsOutput = z.infer<typeof GetLocationInsightsOutputSchema>;

export async function getLocationInsights(
  input: GetLocationInsightsInput
): Promise<GetLocationInsightsOutput> {
  return getLocationInsightsFlow(input);
}

// MOCK Tool - in a real scenario, this would call a weather API
const getCurrentWeather = ai.defineTool(
    {
        name: 'getCurrentWeather',
        description: 'Returns the current weather for a given location.',
        inputSchema: z.object({
            latitude: z.number(),
            longitude: z.number(),
        }),
        outputSchema: z.object({
            temperature: z.number().describe('Temperature in Celsius.'),
            humidity: z.number().describe('Humidity in percent.'),
            windSpeed: z.number().describe('Wind speed in km/h.'),
            description: z.string().describe('A brief weather description.'),
        }),
    },
    async (input) => {
        // In a real app, you would implement an API call to a weather service here.
        // For now, we'll return mock data.
        console.log(`[Tool] Getting weather for ${input.latitude}, ${input.longitude}`);
        return {
            temperature: 25,
            humidity: 60,
            windSpeed: 15,
            description: 'Partly cloudy',
        };
    }
);


const prompt = ai.definePrompt({
  name: 'getLocationInsightsPrompt',
  input: {schema: GetLocationInsightsInputSchema},
  output: {schema: GetLocationInsightsOutputSchema},
  tools: [getCurrentWeather],
  prompt: `You are an agricultural expert. Based on the user's location (latitude: {{{latitude}}}, longitude: {{{longitude}}}), provide the following insights.

To do this, you MUST first call the \`getCurrentWeather\` tool to get the current weather conditions for the provided latitude and longitude.

Then, using the current weather and the location, provide the following:
1.  A list of common crop diseases in this region.
2.  A list of crops that grow well in this region.
3.  The typical soil type of the region.
4.  General recommendations for farming in this region, taking the current weather into account.

Here is the location:
Latitude: {{{latitude}}}
Longitude: {{{longitude}}}

Ensure your output is a JSON object matching the GetLocationInsightsOutputSchema.
`,
});

const getLocationInsightsFlow = ai.defineFlow(
  {
    name: 'getLocationInsightsFlow',
    inputSchema: GetLocationInsightsInputSchema,
    outputSchema: GetLocationInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to get location insights. The model returned an empty response.");
    }
    return output;
  }
);
