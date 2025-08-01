// src/ai/flows/review-assistant.ts
'use server';

/**
 * @fileOverview An AI-powered chat assistant for answering user questions about document interpretation and tax regulations.
 *
 * - reviewAssistant - A function that provides guidance during reconciliation and amendment.
 * - ReviewAssistantInput - The input type for the reviewAssistant function.
 * - ReviewAssistantOutput - The return type for the reviewAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReviewAssistantInputSchema = z.object({
  documentText: z
    .string()
    .describe('The text content of the tax document to review.'),
  userQuestion: z
    .string()
    .describe('The user question about the document or tax regulations.'),
});

export type ReviewAssistantInput = z.infer<typeof ReviewAssistantInputSchema>;

const ReviewAssistantOutputSchema = z.object({
  answer: z
    .string()
    .describe('The AI-generated answer to the user question.'),
});

export type ReviewAssistantOutput = z.infer<typeof ReviewAssistantOutputSchema>;

export async function reviewAssistant(input: ReviewAssistantInput): Promise<ReviewAssistantOutput> {
  return reviewAssistantFlow(input);
}

const reviewAssistantPrompt = ai.definePrompt({
  name: 'reviewAssistantPrompt',
  input: {schema: ReviewAssistantInputSchema},
  output: {schema: ReviewAssistantOutputSchema},
  prompt: `You are an AI-powered tax assistant that helps users understand their tax documents and tax regulations.

  Based on the document text and the user's question, provide a helpful and informative answer.
  Be concise, but thorough.

  Document Text:
  {{documentText}}

  User Question:
  {{userQuestion}}`,
});

const reviewAssistantFlow = ai.defineFlow(
  {
    name: 'reviewAssistantFlow',
    inputSchema: ReviewAssistantInputSchema,
    outputSchema: ReviewAssistantOutputSchema,
  },
  async input => {
    const {output} = await reviewAssistantPrompt(input);
    return output!;
  }
);
