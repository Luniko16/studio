import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-crop-image-for-disease.ts';
import '@/ai/flows/get-location-insights.ts';
import '@/ai/flows/analyze-crop-video.ts';
import '@/ai/flows/compare-crop-images.ts';
import '@/ai/flows/get-community-insights.ts';
import '@/ai/flows/get-expert-advice.ts';
import '@/ai/flows/send-verification-email.ts';
