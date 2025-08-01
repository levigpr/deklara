import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Venta, Compra } from "@/ai/flows/extract-and-normalize-data"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const anexoVentasHeaders = [
    'numero_correlativo', 'tipo_documento', 'numero_documento', 'fecha_emision',
    'nit_comprador', 'nombre_comprador', 'tipo_venta', 'valor_exento', 'valor_gravado',
    'iva', 'total_documento', 'tipo_operacion_renta', 'tipo_operacion_iva',
    'numero_documento_modificacion'
];

const anexoComprasHeaders = [
    'numero_correlativo', 'tipo_documento', 'numero_documento', 'fecha_emision',
    'nit_proveedor', 'nombre_proveedor', 'tipo_documento_tributario', 'tipo_compra',
    'valor_exento', 'valor_gravado', 'iva', 'total_documento', 'tipo_operacion_renta',
    'tipo_operacion_iva', 'numero_documento_modificacion', 'credito_fiscal_aplicable'
];

export function generateAndDownloadCsv(data: Venta[] | Compra[], filename: string) {
  if (!Array.isArray(data) || data.length === 0) {
    alert("No hay datos disponibles para generar el CSV.");
    return;
  }

  const isAnexoVentas = 'nit_comprador' in data[0];
  const headers = isAnexoVentas ? anexoVentasHeaders : anexoComprasHeaders;
  
  const csvRows = data.map(row => {
    return headers.map(header => {
      let cell = (row as any)[header];

      if (cell === null || cell === undefined) return '';
      
      if (header === 'fecha_emision') {
         try {
            const date = new Date(cell);
            if(isNaN(date.getTime())) throw new Error("Invalid date");
            const finalDay = String(date.getUTCDate()).padStart(2, '0');
            const finalMonth = String(date.getUTCMonth() + 1).padStart(2, '0');
            const finalYear = date.getUTCFullYear();
            return `${finalDay}/${finalMonth}/${finalYear}`;
        } catch (e) {
            // Handle dd/mm/yyyy string format from input
            if (typeof cell === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(cell)) {
              return cell;
            }
            return String(cell); // fallback to original if parsing fails
        }
      }

      if (typeof cell === 'number') {
        return cell.toFixed(2).replace('.', ',');
      }
      
      return String(cell).replace(/;/g, '').replace(/\n/g, ' ');
    }).join(';');
  });
  
  // DGII portal does not require a header row
  const csvContent = csvRows.join('\n');

  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateExplanationFile(type: 'ventas' | 'compras') {
  const title = type === 'ventas' ? 'Anexo de Ventas a Contribuyentes' : 'Anexo de Compras';
  const headers = type === 'ventas' ? anexoVentasHeaders : anexoComprasHeaders;

  const content = `
Explicación del archivo CSV para ${title} (F07v14)
======================================================

Este documento explica la estructura y el contenido del archivo CSV generado,
basado en las regulaciones de la DGII de El Salvador vigentes en 2025.

Nombre del archivo: Anexo_${type}.csv

Formato:
- Separador de campos: Punto y coma (;)
- Codificación: UTF-8 with BOM
- Sin fila de encabezado.

El orden de las columnas es el siguiente:

${headers.map((h, i) => `${i + 1}. ${h.replace(/_/g, ' ')}`).join('\n')}

Consideraciones importantes:
- **Fechas:** Formato dd/mm/aaaa.
- **Valores numéricos:** Usan coma (,) como separador decimal.
- **NIT:** Se presenta sin guiones.
- **Documentos de Modificación:** El campo 'numero_documento_modificacion' es obligatorio para Notas de Crédito y Débito.

Este archivo está listo para ser subido al portal de la DGII.
`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `Explicacion_Anexo_${type}.txt`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}


export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
