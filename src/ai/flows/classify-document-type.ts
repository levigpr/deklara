'use server';

/**
 * @fileOverview Classifies the type of uploaded documents (e.g., invoice, credit note, debit note) using AI.
 *
 * - classifyDocumentType - A function that classifies the document type.
 * - ClassifyDocumentTypeInput - The input type for the classifyDocumentType function.
 * - ClassifyDocumentTypeOutput - The return type for the classifyDocumentType function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyDocumentTypeInputSchema = z.object({
  documentText: z
    .string()
    .describe('The text content extracted from the document.'),
});
export type ClassifyDocumentTypeInput = z.infer<
  typeof ClassifyDocumentTypeInputSchema
>;

const ClassifyDocumentTypeOutputSchema = z.object({
  documentType: z
    .string()
    .describe(
      'The classified type of the document (e.g., invoice, credit note, debit note).'
    ),
  confidence: z
    .number()
    .describe('The confidence level of the classification (0-1).'),
});
export type ClassifyDocumentTypeOutput = z.infer<
  typeof ClassifyDocumentTypeOutputSchema
>;

export async function classifyDocumentType(
  input: ClassifyDocumentTypeInput
): Promise<ClassifyDocumentTypeOutput> {
  return classifyDocumentTypeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'classifyDocumentTypePrompt',
  input: {schema: ClassifyDocumentTypeInputSchema},
  output: {schema: ClassifyDocumentTypeOutputSchema},
  prompt: `You are an expert in document classification for tax purposes in El Salvador.

You will receive the text content of a document and must classify its type. The document types can be invoice, credit note, debit note, or other.

Analyze the text content and determine the most likely document type.

Text Content: {{{documentText}}}

Please provide the document type and a confidence level (0-1) for your classification.

Your response should be in JSON format:
{
  "documentType": "<document type>",
  "confidence": <confidence level>
}
`,
});

const classifyDocumentTypeFlow = ai.defineFlow(
  {
    name: 'classifyDocumentTypeFlow',
    inputSchema: ClassifyDocumentTypeInputSchema,
    outputSchema: ClassifyDocumentTypeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
