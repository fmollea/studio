'use server';

/**
 * @fileOverview This file defines a Genkit flow for observing card selections and activating the 'Match' button.
 *
 * It exports:
 * - `observeCardSelection`: A function to determine if a card has been selected.
 * - `MatchActivationInput`: The input type for the observeCardSelection function.
 * - `MatchActivationOutput`: The output type for the observeCardSelection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MatchActivationInputSchema = z.object({
  isCardSelected: z.boolean().describe('Boolean indicating if a card is selected by the user.'),
});
export type MatchActivationInput = z.infer<typeof MatchActivationInputSchema>;

const MatchActivationOutputSchema = z.object({
  activateMatchButton: z
    .boolean()
    .describe('Boolean indicating whether to activate the match button.'),
});
export type MatchActivationOutput = z.infer<typeof MatchActivationOutputSchema>;

export async function observeCardSelection(
  input: MatchActivationInput
): Promise<MatchActivationOutput> {
  return matchActivationFlow(input);
}

const matchActivationPrompt = ai.definePrompt({
  name: 'matchActivationPrompt',
  input: {schema: MatchActivationInputSchema},
  output: {schema: MatchActivationOutputSchema},
  prompt: `You are an AI assistant that observes user interactions in a Pokemon matching game.

  A user has selected a card in the game.

  Based on whether a card is selected, determine if the "Match" button should be activated.

  Input: Is a card selected? {{{isCardSelected}}}

  Response: Should the match button be activated?`,
});

const matchActivationFlow = ai.defineFlow(
  {
    name: 'matchActivationFlow',
    inputSchema: MatchActivationInputSchema,
    outputSchema: MatchActivationOutputSchema,
  },
  async input => {
    const {output} = await matchActivationPrompt(input);
    return output!;
  }
);
