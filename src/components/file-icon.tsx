import { FileText, FileJson, FileSpreadsheet, FileCode2, FileQuestion } from 'lucide-react'

export function FileIcon({ fileType, className }: { fileType: string, className?: string }) {
  const ext = fileType.split('.').pop()?.toLowerCase();
  
  switch (ext) {
    case 'pdf':
      return <FileText className={className} />;
    case 'json':
      return <FileJson className={className} />;
    case 'xls':
    case 'xlsx':
      return <FileSpreadsheet className={className} />;
    case 'xml':
      return <FileCode2 className={className} />;
    default:
      return <FileQuestion className={className} />;
  }
}
