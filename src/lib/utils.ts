import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateAndDownloadCsv(data: any[], filename: string) {
  if (!Array.isArray(data) || data.length === 0) {
    alert("No hay datos disponibles para generar el CSV.");
    return;
  }

  // Define column order based on document type
  const isAnexoVentas = 'nit_comprador' in data[0];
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

  const headers = isAnexoVentas ? anexoVentasHeaders : anexoComprasHeaders;
  const finalFilename = isAnexoVentas ? `${filename}_AnexoVentas` : `${filename}_AnexoCompras`;

  const csvRows = data.map(row => {
    // Ensure all headers are present in the row, even if empty
    const completeRow = headers.reduce((acc, header) => {
        acc[header] = row[header] === undefined || row[header] === null ? '' : row[header];
        return acc;
    }, {} as Record<string, any>);

    return headers.map(header => {
      let cell = completeRow[header];

      if (cell === null || cell === undefined) return '';

      const isDate = (d: any) => d instanceof Date || (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d) && !isNaN(Date.parse(d)));
      if (header === 'fecha_emision' && (isDate(cell) || (typeof cell === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(cell)))) {
        try {
            // Handle both yyyy-mm-dd and dd/mm/yyyy inputs
            const dateParts = String(cell).includes('-') ? String(cell).split('T')[0].split('-') : String(cell).split('/');
            const year = String(cell).includes('-') ? dateParts[0] : dateParts[2];
            const month = String(cell).includes('-') ? dateParts[1] : dateParts[1];
            const day = String(cell).includes('-') ? dateParts[2] : dateParts[0];
            const date = new Date(`${year}-${month}-${day}T00:00:00`);
            
            const finalDay = String(date.getDate()).padStart(2, '0');
            const finalMonth = String(date.getMonth() + 1).padStart(2, '0');
            const finalYear = date.getFullYear();
            return `${finalDay}/${finalMonth}/${finalYear}`;
        } catch (e) {
            return String(cell); // fallback to original if parsing fails
        }
      }

      if (typeof cell === 'number') {
        return cell.toString().replace('.', ',');
      }
      
      return String(cell).replace(/;/g, '').replace(/\n/g, ' ');
    }).join(';');
  });

  // The DGII portal might not require a header row, but it's good for user-readability
  // const csvContent = [headers.join(';'), ...csvRows].join('\n');
  const csvContent = csvRows.join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `${finalFilename}.csv`);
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
