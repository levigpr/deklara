import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateAndDownloadCsv(data: any[], filename: string) {
  if (!Array.isArray(data) || data.length === 0) {
    alert("No data available to generate CSV.");
    return;
  }
  
  const headers = Object.keys(data[0]);
  
  const csvRows = data.map(row => {
    return headers.map(header => {
      let cell = row[header];

      if (cell === null || cell === undefined) return '';
      
      const isDate = (d: any) => d instanceof Date || (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d) && !isNaN(Date.parse(d)));
      if (isDate(cell)) {
        const date = new Date(cell);
        const day = String(date.getUTCDate()).padStart(2, '0');
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const year = date.getUTCFullYear();
        return `${day}/${month}/${year}`;
      }

      if (typeof cell === 'number') {
        return cell.toString().replace('.', ',');
      }
      
      return String(cell).replace(/;/g, '').replace(/\n/g, ' ');
    }).join(';');
  });

  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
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

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
