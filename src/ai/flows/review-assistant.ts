// src/ai/flows/review-assistant.ts
'use server';

/**
 * @fileOverview An AI-powered chat assistant for answering user questions about document interpretation and tax regulations in El Salvador.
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
    .describe('El contenido en texto del documento fiscal a revisar (en formato JSON).'),
  userQuestion: z
    .string()
    .describe('La pregunta del usuario sobre el documento o las regulaciones fiscales de El Salvador.'),
});

export type ReviewAssistantInput = z.infer<typeof ReviewAssistantInputSchema>;

const ReviewAssistantOutputSchema = z.object({
  answer: z
    .string()
    .describe('La respuesta generada por la IA a la pregunta del usuario.'),
});

export type ReviewAssistantOutput = z.infer<typeof ReviewAssistantOutputSchema>;

export async function reviewAssistant(input: ReviewAssistantInput): Promise<ReviewAssistantOutput> {
  return reviewAssistantFlow(input);
}

const reviewAssistantPrompt = ai.definePrompt({
  name: 'reviewAssistantPrompt',
  input: {schema: ReviewAssistantInputSchema},
  output: {schema: ReviewAssistantOutputSchema},
  prompt: `Eres un asistente fiscal experto en las regulaciones de El Salvador vigentes en 2025, específicamente en lo relacionado a la declaración F07v14.

Tu propósito es ayudar a los usuarios a entender sus documentos fiscales y a resolver dudas sobre la normativa tributaria salvadoreña.

Basándote en el texto del documento (en formato JSON) y la pregunta del usuario, proporciona una respuesta útil, precisa y fácil de entender. Cita las reglas específicas de la DGII cuando sea relevante.

Texto del Documento (JSON):
{{{documentText}}}

Pregunta del Usuario:
{{{userQuestion}}}
`,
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
