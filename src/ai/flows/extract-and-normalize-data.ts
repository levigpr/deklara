// src/ai/flows/extract-and-normalize-data.ts
'use server';

/**
 * @fileOverview A flow that extracts and normalizes data from uploaded documents (PDF, Excel, JSON, XML) into a standardized JSON format.
 *
 * - extractAndNormalizeData - A function that handles the data extraction and normalization process.
 * - ExtractAndNormalizeDataInput - The input type for the extractAndNormalizeData function.
 * - ExtractAndNormalizeDataOutput - The return type for the extractAndNormalizeData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractAndNormalizeDataInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "The document to extract data from, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  documentType: z.enum(['pdf', 'excel', 'json', 'xml']).describe('The type of the document.'),
});
export type ExtractAndNormalizeDataInput = z.infer<typeof ExtractAndNormalizeDataInputSchema>;

const ExtractAndNormalizeDataOutputSchema = z.object({
  extractedData: z.any().describe('The extracted and normalized data in JSON format. This can be an object with properties or an array of objects.'),
  documentType: z.string().describe('Type of the document such as credit note, invoice, etc.'),
});
export type ExtractAndNormalizeDataOutput = z.infer<typeof ExtractAndNormalizeDataOutputSchema>;

export async function extractAndNormalizeData(input: ExtractAndNormalizeDataInput): Promise<ExtractAndNormalizeDataOutput> {
  return extractAndNormalizeDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractAndNormalizeDataPrompt',
  input: {schema: ExtractAndNormalizeDataInputSchema},
  output: {schema: ExtractAndNormalizeDataOutputSchema},
  prompt: `You are an expert data extraction and normalization specialist.

You will receive a document as a data URI and its type. Your task is to extract all relevant data from the document and normalize it into a standardized JSON format.

Ensure that the extracted data is accurate and complete. Infer any missing information if possible.

Here is the document:

Document Type: {{{documentType}}}
Document Data: {{media url=documentDataUri}}

Return the extracted and normalized data in JSON format.
Also classify the document type. The document type could be credit note, invoice, etc.
`,
});

const extractAndNormalizeDataFlow = ai.defineFlow(
  {
    name: 'extractAndNormalizeDataFlow',
    inputSchema: ExtractAndNormalizeDataInputSchema,
    outputSchema: ExtractAndNormalizeDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
