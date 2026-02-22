'use server';
/**
 * @fileOverview This file implements a Genkit flow for classifying the attacker's goal in a phishing attempt.
 *
 * - classifyAttackerGoal - A function that classifies the attacker's primary goal.
 * - AttackerGoalClassificationInput - The input type for the classifyAttackerGoal function.
 * - AttackerGoalClassificationOutput - The return type for the classifyAttackerGoal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AttackerGoalClassificationInputSchema = z.object({
  phishingText: z.string().describe('The text of the phishing email or SMS, or the content of the phishing URL.'),
});
export type AttackerGoalClassificationInput = z.infer<typeof AttackerGoalClassificationInputSchema>;

const AttackerGoalClassificationOutputSchema = z.object({
  goal: z.enum(['credentials', 'money', 'OTP', 'app install', 'other']).describe("The attacker's presumed primary goal."),
  explanation: z.string().describe('A brief explanation of why this goal was identified.'),
});
export type AttackerGoalClassificationOutput = z.infer<typeof AttackerGoalClassificationOutputSchema>;

export async function classifyAttackerGoal(
  input: AttackerGoalClassificationInput
): Promise<AttackerGoalClassificationOutput> {
  return attackerGoalClassificationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'attackerGoalClassificationPrompt',
  input: {schema: AttackerGoalClassificationInputSchema},
  output: {schema: AttackerGoalClassificationOutputSchema},
  prompt: `You are an expert in cybersecurity and phishing analysis. Your task is to analyze the provided text and classify the attacker's presumed primary goal.

Possible goals include:
- 'credentials': The attacker wants to steal login information (usernames, passwords).
- 'money': The attacker wants to trick the victim into sending money or making a fraudulent payment.
- 'OTP': The attacker wants to obtain a One-Time Password or verification code.
- 'app install': The attacker wants the victim to install a malicious application.
- 'other': The attacker's goal does not fit into the above categories or is unclear.

Provide a concise explanation for your classification.

Phishing Text: """{{{phishingText}}}"""
`,
});

const attackerGoalClassificationFlow = ai.defineFlow(
  {
    name: 'attackerGoalClassificationFlow',
    inputSchema: AttackerGoalClassificationInputSchema,
    outputSchema: AttackerGoalClassificationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
