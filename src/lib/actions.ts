'use server'

import { extractAndNormalizeData } from '@/ai/flows/extract-and-normalize-data'
import { reviewAssistant } from '@/ai/flows/review-assistant'
import type { ExtractAndNormalizeDataInput, ExtractAndNormalizeDataOutput } from '@/ai/flows/extract-and-normalize-data'
import { saveDeclaracion } from '@/services/declaracion-service'
import type { ProcessedData } from '@/app/declaraciones/page'


export async function processDocumentAction(
  documentDataUri: string,
  documentType: ExtractAndNormalizeDataInput['documentType'],
  annexType: ExtractAndNormalizeDataInput['annexType']
): Promise<{ data: ExtractAndNormalizeDataOutput | null; error: string | null }> {
  try {
    const result = await extractAndNormalizeData({ documentDataUri, documentType, annexType })
    return { data: result, error: null }
  } catch (error) {
    console.error(error)
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.'
    return { data: null, error: `Failed to process document: ${errorMessage}` }
  }
}

export async function getReviewAssistantResponseAction(
  documentText: string,
  userQuestion: string
): Promise<{ answer: string | null; error: string | null }> {
  if (!userQuestion.trim()) {
    return { answer: null, error: 'Question cannot be empty.' }
  }

  try {
    const result = await reviewAssistant({ documentText, userQuestion })
    return { answer: result.answer, error: null }
  } catch (error) {
    console.error(error)
    return { answer: null, error: 'Failed to get a response from the assistant.' }
  }
}

export async function saveDeclaracionAction(
  data: ProcessedData
): Promise<{ id: string | null; error: string | null }> {
  try {
    if (!data || (data.ventas.length === 0 && data.compras.length === 0)) {
        throw new Error("No hay datos para guardar.");
    }
    const docId = await saveDeclaracion(data);
    return { id: docId, error: null };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
    return { id: null, error: errorMessage };
  }
}
