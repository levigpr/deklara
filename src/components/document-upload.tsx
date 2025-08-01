'use client'

import { useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { UploadCloud, Trash2, File as FileIconLucide } from 'lucide-react'
import { FileIcon } from './file-icon'
import { cn } from '@/lib/utils'

interface DocumentUploadProps {
  onProcessFiles: (ventasFiles: File[], comprasFiles: File[]) => void;
}

const acceptedMimeTypes = [
  'application/pdf',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/json',
  'application/xml',
  'text/xml',
].join(',')

function FileUploadArea({ title, files, setFiles }: { title: string, files: File[], setFiles: React.Dispatch<React.SetStateAction<File[]>> }) {
  const [isDragActive, setIsDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (newFiles: FileList | null) => {
    if (newFiles && newFiles.length > 0) {
      setFiles(prev => [...prev, ...Array.from(newFiles)])
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    handleFiles(e.dataTransfer.files)
  }
  
  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">{title}</h3>
      <div
        onClick={() => inputRef.current?.click()}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-8 transition-colors",
          isDragActive ? 'border-primary bg-accent/50' : 'border-border hover:border-primary/50'
        )}
      >
        <Input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          accept={acceptedMimeTypes}
          multiple
        />
        <UploadCloud className="h-10 w-10 text-muted-foreground" />
        <p className="font-semibold">
          {isDragActive ? 'Suelte los archivos aquí' : 'Arrastre y suelte, o haga clic para seleccionar'}
        </p>
        <p className="text-sm text-muted-foreground">Archivos soportados: PDF, Excel, JSON, XML</p>
      </div>
      {files.length > 0 && (
        <div className="space-y-2">
            {files.map((file, index) => (
                <div key={`${file.name}-${index}`} className="flex w-full items-center gap-3 rounded-lg border bg-muted/50 p-2 text-sm">
                    <FileIcon fileType={file.name} className="h-6 w-6 text-primary" />
                    <div className="flex-1 text-left overflow-hidden">
                        <p className="font-medium truncate">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => removeFile(index)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ))}
        </div>
      )}
    </div>
  )
}

export default function DocumentUpload({ onProcessFiles }: DocumentUploadProps) {
  const [ventasFiles, setVentasFiles] = useState<File[]>([])
  const [comprasFiles, setComprasFiles] = useState<File[]>([])

  const handleProcessClick = () => {
    onProcessFiles(ventasFiles, comprasFiles)
  }

  const hasFiles = ventasFiles.length > 0 || comprasFiles.length > 0

  return (
    <div className="mx-auto max-w-5xl">
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Cargue sus Documentos</CardTitle>
          <CardDescription>Cargue archivos para Ventas y Compras. Puede cargar múltiples archivos en cada categoría.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FileUploadArea title="Anexo de Ventas" files={ventasFiles} setFiles={setVentasFiles} />
            <FileUploadArea title="Anexo de Compras" files={comprasFiles} setFiles={setComprasFiles} />
          </div>
          {hasFiles && (
            <div className="flex flex-col items-center gap-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileIconLucide className="h-5 w-5" />
                <span>Total: {ventasFiles.length} de ventas, {comprasFiles.length} de compras.</span>
              </div>
              <Button onClick={handleProcessClick} size="lg">
                Procesar {ventasFiles.length + comprasFiles.length} Documento(s)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
