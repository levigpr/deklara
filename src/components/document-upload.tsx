'use client'

import { useState, useRef, ChangeEvent } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { UploadCloud } from 'lucide-react'
import { FileIcon } from './file-icon'
import { cn } from '@/lib/utils'

interface DocumentUploadProps {
  onProcessFile: (file: File) => void;
}

const acceptedMimeTypes = [
  'application/pdf',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/json',
  'application/xml',
  'text/xml',
].join(',')

export default function DocumentUpload({ onProcessFile }: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleProcessClick = () => {
    if (file) {
      onProcessFile(file)
    }
  }
  
  const removeFile = () => {
    setFile(null);
    if(inputRef.current) {
        inputRef.current.value = "";
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Card className="text-center shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Cargue su Documento</CardTitle>
          <CardDescription>Cargue un archivo PDF, Excel, JSON o XML para comenzar.</CardDescription>
        </CardHeader>
        <CardContent>
          {file ? (
            <div className="flex flex-col items-center gap-4">
                <div className="flex w-full max-w-sm items-center gap-3 rounded-lg border bg-muted/50 p-4">
                    <FileIcon fileType={file.name} className="h-10 w-10 text-primary" />
                    <div className="flex-1 text-left overflow-hidden">
                        <p className="font-medium truncate">{file.name}</p>
                        <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleProcessClick}>Procesar Documento</Button>
                    <Button variant="outline" onClick={removeFile}>Elegir otro archivo</Button>
                </div>
            </div>
          ) : (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-12 transition-colors",
                isDragActive ? 'border-primary bg-accent/50' : 'border-border hover:border-primary/50'
              )}
            >
              <Input
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept={acceptedMimeTypes}
              />
              <UploadCloud className="h-12 w-12 text-muted-foreground" />
              <p className="font-semibold">
                {isDragActive ? 'Suelte el archivo aquí' : 'Arrastre y suelte un archivo aquí, o haga clic para seleccionar'}
              </p>
              <p className="text-sm text-muted-foreground">Archivos soportados: PDF, Excel, JSON, XML</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
