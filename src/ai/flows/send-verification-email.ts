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
  firstName: z.string().describe("The user's first name for personalizing the email."),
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
  async ({email, firstName}) => {
    // Generate a random 5-digit code
    const code = Math.floor(10000 + Math.random() * 90000).toString();
    
    const emailHtml = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2>🌱 Your CropDtec Verification Code</h2>
        <p>Hi ${firstName},</p>
        <p>Welcome to CropDtec — your trusted partner in smart farming and crop health innovation.</p>
        <p>To complete your sign-in or registration, please use the verification code below:</p>
        <hr>
        <p style="font-size: 1.5em; font-weight: bold; text-align: center;">
            🔐 Your Verification Code: <code>${code}</code>
        </p>
        <p style="text-align: center; font-size: 0.9em; color: #777;">
            (This code will expire in 10 minutes)
        </p>
        <hr>
        <p>If you didn’t request this code, please ignore this message or contact our support team immediately.</p>
        <p>Thank you for choosing CropDtec. We’re excited to help you grow smarter, healthier crops with the power of AI.</p>
        <p>Warm regards,<br>
        <strong>The CropDtec Team</strong><br>
        <a href="mailto:support@cropdtec.com">support@cropdtec.com</a> | <a href="http://www.cropdtec.com" target="_blank">www.cropdtec.com</a>
        </p>
    </div>
    `;

    console.log(`
      *************************************************
      * SIMULATING EMAIL-SENDING                      *
      * To: ${email}                                  *
      * Subject: 🌱 Your CropDtec Verification Code    *
      * Body (HTML):                                  *
      *************************************************
      
      ${emailHtml}

      *************************************************
      * In a real app, this would be sent via email.  *
      *************************************************
    `);

    return {
        code,
        success: true
    };
  }
);
