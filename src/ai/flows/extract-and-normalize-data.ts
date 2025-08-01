// src/ai/flows/extract-and-normalize-data.ts
'use server';

/**
 * @fileOverview A flow that extracts and normalizes data from uploaded documents (PDF, Excel, JSON, XML) into a standardized JSON format, following El Salvador's F07v14 regulations.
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
  annexType: z.enum(['Ventas', 'Compras']).describe('Specifies if the document belongs to Sales or Purchases annex.'),
});
export type ExtractAndNormalizeDataInput = z.infer<typeof ExtractAndNormalizeDataInputSchema>;

const VentaSchema = z.object({
  numero_correlativo: z.string().describe('Número correlativo.'),
  tipo_documento: z.enum(['01', '03', '05', '06', '10']).describe('01: Factura Consumidor Final, 03: Comprobante Crédito Fiscal, 05: Nota de Crédito, 06: Nota de Débito, 10: Tiquete.'),
  numero_documento: z.string().describe('Número de documento (hasta 17 caracteres para DTE), sin espacios ni guiones.'),
  fecha_emision: z.string().describe('Fecha de emisión en formato dd/mm/aaaa.'),
  nit_comprador: z.string().optional().describe('NIT del comprador (14 dígitos, sin guiones). Vacío si no tiene.'),
  nombre_comprador: z.string().optional().describe('Nombre del comprador. Opcional para tiquetes.'),
  tipo_venta: z.enum(['1', '2', '3']).describe('1: Exenta, 2: Gravada, 3: Mixta.'),
  valor_exento: z.number().describe('Valor de la venta exenta.'),
  valor_gravado: z.number().describe('Valor de la venta gravada.'),
  iva: z.number().describe('Monto del IVA (13% del valor gravado).'),
  total_documento: z.number().describe('Total del documento (Exento + Gravado + IVA).'),
  tipo_operacion_renta: z.string().describe('Código del tipo de operación de renta.'),
  tipo_operacion_iva: z.string().describe('Código del tipo de operación de IVA.'),
  numero_documento_modificacion: z.string().optional().describe('Número de documento que modifica (para notas de crédito/débito).'),
});
export type Venta = z.infer<typeof VentaSchema>;

const CompraSchema = z.object({
    numero_correlativo: z.string().describe('Número correlativo.'),
    tipo_documento: z.enum(['01', '03', '05', '06', '07', '09']).describe('01: Factura, 03: CCF, 05: NC, 06: ND, 07: Fact. Exportación, 09: Fact. Especial.'),
    numero_documento: z.string().describe('Número de documento (17 caracteres si es DTE).'),
    fecha_emision: z.string().describe('Fecha de emisión en formato dd/mm/aaaa.'),
    nit_proveedor: z.string().optional().describe('NIT del proveedor (14 dígitos, sin guiones). Opcional si es extranjero.'),
    nombre_proveedor: z.string().describe('Nombre del proveedor.'),
    tipo_documento_tributario: z.enum(['1', '2']).describe('1: Físico, 2: Electrónico (DTE).'),
    tipo_compra: z.enum(['1', '2', '3']).describe('1: Exenta, 2: Gravada, 3: Mixta.'),
    valor_exento: z.number().describe('Valor de la compra exenta.'),
    valor_gravado: z.number().describe('Valor de la compra gravada.'),
    iva: z.number().describe('Monto del IVA (13% del valor gravado).'),
    total_documento: z.number().describe('Total del documento (Exento + Gravado + IVA).'),
    tipo_operacion_renta: z.string().describe('Código del tipo de operación de renta (ej. 21 para bienes).'),
    tipo_operacion_iva: z.enum(['1', '2', '3', '4', '5']).describe('1: Interna, 2: Importación, 3: Exportación, 4: Servicios desde exterior, 5: Renta no sujeta.'),
    numero_documento_modificacion: z.string().optional().describe('Número de documento que modifica (para notas de crédito/débito).'),
    credito_fiscal_aplicable: z.enum(['S', 'N']).describe('Indica si el crédito fiscal es aplicable (S o N).'),
});
export type Compra = z.infer<typeof CompraSchema>;

const ExtractAndNormalizeDataOutputSchema = z.object({
  extractedData: z.union([z.array(VentaSchema), z.array(CompraSchema)]),
  documentType: z.enum(['Anexo de Ventas a Contribuyentes', 'Anexo de Compras']),
});
export type ExtractAndNormalizeDataOutput = z.infer<typeof ExtractAndNormalizeDataOutputSchema>;

export async function extractAndNormalizeData(input: ExtractAndNormalizeDataInput): Promise<ExtractAndNormalizeDataOutput> {
  return extractAndNormalizeDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractAndNormalizeDataPrompt',
  input: {
    schema: ExtractAndNormalizeDataInputSchema.extend({
      isVentas: z.boolean().optional(),
      isCompras: z.boolean().optional(),
    }),
  },
  output: {schema: ExtractAndNormalizeDataOutputSchema},
  prompt: `Eres un experto en extracción y normalización de datos para declaraciones de impuestos en El Salvador, específicamente para el formulario F07v14 (año 2025).

Recibirás un documento clasificado para el '{{annexType}}'. Tu tarea es extraer todos los datos relevantes y normalizarlos al formato JSON estandarizado para el anexo correspondiente, siguiendo las regulaciones de la DGII.

**Reglas Generales:**
- **Fecha de Emisión:** Formato dd/mm/aaaa. Debe pertenecer al mes que se declara.
- **NIT:** 14 dígitos, sin guiones. Dejar vacío si no aplica.
- **Cálculos:** Total debe ser = Exento + Gravado + IVA. El IVA debe ser el 13% del valor gravado.
- **Número Correlativo:** Asigna un número secuencial empezando desde 1 para cada registro dentro del documento.
- **Detección de Documento Físico/Electrónico (DTE):** En el anexo de compras, determina el 'tipo_documento_tributario'. Un DTE usualmente tiene un número de documento de 17 caracteres.

**Contexto del Anexo: Anexo de {{annexType}}**

{{#if isVentas}}
**Reglas para Anexo de Ventas a Contribuyentes (Anexo 1):**
- **tipo_documento**: 03 (CCF), 05 (NC), 06 (ND), 10 (Tiquete), 01 (FCF).
- **tipo_venta**: 1 (Exenta), 2 (Gravada), 3 (Mixta).
- **numero_documento_modificacion**: Obligatorio para notas de crédito/débito.
- El resultado debe ser un array de objetos que cumpla con el schema 'VentaSchema'.
- Clasifica el 'documentType' en la salida como "Anexo de Ventas a Contribuyentes".
{{/if}}

{{#if isCompras}}
**Reglas para Anexo de Compras (Anexo 3):**
- **tipo_documento**: 03 (CCF), 05 (NC), 06 (ND), 01 (Factura), 07 (Fact. Exportación), 09 (Fact. Especial).
- **tipo_documento_tributario**: 1 (Físico), 2 (Electrónico/DTE).
- **tipo_compra**: 1 (Exenta), 2 (Gravada), 3 (Mixta).
- **tipo_operacion_iva**: 1 (Interna), 2 (Importación), 3 (Exportación), 4 (Servicios exterior), 5 (Renta no sujeta).
- **credito_fiscal_aplicable**: 'S' o 'N'. No aplica ('N') para FCF, facturas sin IVA desglosado, o compras no relacionadas al negocio.
- El resultado debe ser un array de objetos que cumpla con el schema 'CompraSchema'.
- Clasifica el 'documentType' en la salida como "Anexo de Compras".
{{/if}}

Extrae los datos y formatea la salida según el esquema Zod correspondiente al anexo. Si el documento contiene múltiples facturas, extrae cada una como un objeto separado en el array.

Documento:
Tipo de Archivo: {{{documentType}}}
Datos del Documento: {{media url=documentDataUri}}
`,
});

const extractAndNormalizeDataFlow = ai.defineFlow(
  {
    name: 'extractAndNormalizeDataFlow',
    inputSchema: ExtractAndNormalizeDataInputSchema,
    outputSchema: ExtractAndNormalizeDataOutputSchema,
  },
  async (input) => {
    if (input.documentType === 'json') {
      try {
        const data = Buffer.from(input.documentDataUri.split(',')[1], 'base64').toString('utf-8');
        const jsonData = JSON.parse(data);

        // Assume the JSON structure directly matches or is very close to the target schema.
        // This is a simplification. A more robust solution might involve another AI call
        // to map fields if the source JSON structure is variable.
        
        const documentType = input.annexType === 'Ventas' 
            ? 'Anexo de Ventas a Contribuyentes' 
            : 'Anexo de Compras';

        // Check if the root is an array or an object with the data
        const extractedData = Array.isArray(jsonData) 
            ? jsonData 
            : jsonData.extractedData || [jsonData]; // A common pattern could be { "extractedData": [...] }

        // Basic validation to ensure the data aligns with one of the schemas
        const schema = input.annexType === 'Ventas' ? VentaSchema : CompraSchema;
        const validationResult = z.array(schema).safeParse(extractedData);
        
        if (validationResult.success) {
            return {
                extractedData: validationResult.data,
                documentType,
            };
        } else {
             // If validation fails, fall back to the AI prompt for processing
             console.log("JSON did not match schema, falling back to AI prompt.", validationResult.error.issues);
        }

      } catch (error) {
        console.error("Error parsing JSON, falling back to AI prompt:", error);
        // Fallback to the AI prompt if JSON parsing or validation fails
      }
    }
    
    // For non-JSON files or JSON processing fallback
    const { output } = await prompt({
      ...input,
      isVentas: input.annexType === 'Ventas',
      isCompras: input.annexType === 'Compras',
    });
    return output!;
  }
);
