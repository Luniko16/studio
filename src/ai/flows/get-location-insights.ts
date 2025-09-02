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
  regionalDiseases: z
    .array(z.string())
    .describe('A list of common crop diseases in the specified region.'),
  regionalCrops: z
    .array(z.string())
    .describe('A list of crops that grow well in the specified region.'),
  soilType: z.string().describe('The typical soil type in the region.'),
  recommendations: z
    .string()
    .describe('General recommendations for farming in this region.'),
  diseaseRiskWarning: z
    .string()
    .optional()
    .describe(
      'A warning about current weather conditions that might increase disease risk (e.g., high humidity increasing fungal risk).'
    ),
});
export type GetLocationInsightsOutput = z.infer<typeof GetLocationInsightsOutputSchema>;

export async function getLocationInsights(
  input: GetLocationInsightsInput
): Promise<GetLocationInsightsOutput> {
  return getLocationInsightsFlow(input);
}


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
            humidity: z.number().describe('Relative humidity in percent.'),
            windSpeed: z.number().describe('Wind speed in km/h.'),
            weatherCode: z.number().describe('WMO Weather interpretation code.'),
        }),
    },
    async (input) => {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${input.latitude}&longitude=${input.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
        
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Weather API request failed with status: ${response.status}`);
            }
            const data = await response.json();
            
            if (!data.current) {
                throw new Error('Invalid response from weather API');
            }
            
            return {
                temperature: data.current.temperature_2m,
                humidity: data.current.relative_humidity_2m,
                windSpeed: data.current.wind_speed_10m,
                weatherCode: data.current.weather_code,
            };
        } catch (error) {
            console.error('Error fetching weather data:', error);
            // Return a default/error state if the API call fails
             return {
                temperature: 20,
                humidity: 50,
                windSpeed: 10,
                weatherCode: 0,
            };
        }
    }
);


const prompt = ai.definePrompt({
  name: 'getLocationInsightsPrompt',
  input: {schema: GetLocationInsightsInputSchema},
  output: {schema: GetLocationInsightsOutputSchema},
  tools: [getCurrentWeather],
  prompt: `You are an agricultural expert. Based on the user's location (latitude: {{{latitude}}}, longitude: {{{longitude}}}), provide agricultural insights.

To do this, you MUST first call the \`getCurrentWeather\` tool to get the current weather conditions for the provided latitude and longitude.

Then, using the current weather and the location, provide the following:
1.  A list of common crop diseases in this region.
2.  A list of crops that grow well in this region.
3.  The typical soil type of the region.
4.  General recommendations for farming in this region, taking the current weather into account. Your recommendations should be specific and actionable.
5.  A warning about current weather conditions that might increase disease risk (diseaseRiskWarning). For example, if humidity is high, warn about increased fungal risk. If there's no specific risk, this can be omitted.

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
