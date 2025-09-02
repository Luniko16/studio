'use server';
/**
 * @fileOverview Generates and simulates sending a verification code for email validation.
 *
 * - sendVerificationEmail - Generates a verification code.
 * - SendVerificationEmailInput - The input type for the sendVerificationEmail function.
 * - SendVerificationEmailOutput - The return type for the sendVerificationEmail function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SendVerificationEmailInputSchema = z.object({
  email: z.string().email().describe('The email address to send the verification code to.'),
});
export type SendVerificationEmailInput = z.infer<typeof SendVerificationEmailInputSchema>;


const SendVerificationEmailOutputSchema = z.object({
  code: z.string().length(5).describe('The 5-digit verification code.'),
  success: z.boolean().describe('Whether the operation was successful.'),
});
export type SendVerificationEmailOutput = z.infer<typeof SendVerificationEmailOutputSchema>;


export async function sendVerificationEmail(
  input: SendVerificationEmailInput
): Promise<SendVerificationEmailOutput> {
  return sendVerificationEmailFlow(input);
}


// This flow currently only generates a code. In a real application,
// you would integrate an email sending service (e.g., SendGrid, Mailgun) here.
const sendVerificationEmailFlow = ai.defineFlow(
  {
    name: 'sendVerificationEmailFlow',
    inputSchema: SendVerificationEmailInputSchema,
    outputSchema: SendVerificationEmailOutputSchema,
  },
  async ({email}) => {
    // Generate a random 5-digit code
    const code = Math.floor(10000 + Math.random() * 90000).toString();
    
    console.log(`
      *************************************************
      * SIMULATING EMAIL-SENDING                      *
      * To: ${email}                                  *
      * Verification Code: ${code}                     *
      * In a real app, this would be sent via email.  *
      *************************************************
    `);

    return {
        code,
        success: true
    };
  }
);
