'use client'

import { useState } from 'react'
import type { ExtractAndNormalizeDataOutput, Venta, Compra } from '@/ai/flows/extract-and-normalize-data'
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import DocumentUpload from '@/components/document-upload'
import DataReview from '@/components/data-review'
import { BookMarked, History, Settings, LogOut, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { processDocumentAction } from '@/lib/actions'
import { fileToDataUrl } from '@/lib/utils'

type Step = 'upload' | 'review'
export type ProcessedData = {
  ventas: Venta[],
  compras: Compra[]
}

export default function Home() {
  const [step, setStep] = useState<Step>('upload')
  const [isLoading, setIsLoading] = useState(false)
  const [processedData, setProcessedData] = useState<ProcessedData>({ ventas: [], compras: [] })
  const [processingStatus, setProcessingStatus] = useState<{ total: number, current: number, fileName: string }>({ total: 0, current: 0, fileName: '' });
  const { toast } = useToast()

  const handleFileProcess = async (ventasFiles: File[], comprasFiles: File[]) => {
    setIsLoading(true);
    const totalFiles = ventasFiles.length + comprasFiles.length;
    setProcessingStatus({ total: totalFiles, current: 0, fileName: '' });

    const resultsVentas: Venta[] = [];
    const resultsCompras: Compra[] = [];
    let filesProcessed = 0;
    let errorOccurred = false;

    const processFile = async (file: File, annexType: 'Ventas' | 'Compras') => {
        if (errorOccurred) return;
        filesProcessed++;
        setProcessingStatus({ total: totalFiles, current: filesProcessed, fileName: file.name });
        try {
            const dataUrl = await fileToDataUrl(file);
            const fileType = file.name.split('.').pop()?.toLowerCase() as 'pdf' | 'excel' | 'json' | 'xml';
            const result = await processDocumentAction(dataUrl, fileType, annexType);

            if (result.error || !result.data) {
                throw new Error(result.error || `Error al procesar ${annexType}.`);
            }
            
            if (annexType === 'Ventas') {
                resultsVentas.push(...(result.data.extractedData as Venta[]));
            } else {
                resultsCompras.push(...(result.data.extractedData as Compra[]));
            }
        } catch (error) {
            errorOccurred = true;
            const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido';
            toast({
                variant: 'destructive',
                title: `Error en ${file.name}`,
                description: errorMessage,
            });
            setStep('upload');
            setProcessedData({ ventas: [], compras: [] });
        }
    };

    for (const file of ventasFiles) {
        await processFile(file, 'Ventas');
        if (errorOccurred) break;
    }

    if (!errorOccurred) {
        for (const file of comprasFiles) {
            await processFile(file, 'Compras');
            if (errorOccurred) break;
        }
    }

    setIsLoading(false);
    setProcessingStatus({ total: 0, current: 0, fileName: '' });

    if (!errorOccurred && totalFiles > 0) {
        setProcessedData({ ventas: resultsVentas, compras: resultsCompras });
        setStep('review');
        toast({
            title: '¡Éxito!',
            description: `Se procesaron ${totalFiles} documentos.`,
        });
    } else if (totalFiles === 0) {
        toast({
            variant: "destructive",
            title: "No hay archivos",
            description: "Por favor, cargue al menos un archivo.",
        });
    }
  }

  const handleReset = () => {
    setStep('upload')
    setProcessedData({ ventas: [], compras: [] })
    setProcessingStatus({ total: 0, current: 0, fileName: '' })
  }

  const handleDataUpdate = (newData: ProcessedData) => {
    setProcessedData(newData);
  };
  
  const getReviewTitle = () => {
    const { ventas, compras } = processedData;
    let parts = []
    if (ventas.length > 0) parts.push(`${ventas.length} de Ventas`)
    if (compras.length > 0) parts.push(`${compras.length} de Compras`)
    return `Revisando: ${parts.join(' y ')}`
  }


  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar>
          <SidebarHeader>
            <Logo />
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>
                  <BookMarked />
                  Declaraciones
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <History />
                  Historial
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <Settings />
                  Configuración
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
             <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton>
                        <LogOut/>
                        Cerrar Sesión
                    </SidebarMenuButton>
                </SidebarMenuItem>
             </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <header className="flex h-16 items-center justify-between border-b bg-card px-6 shrink-0">
            <div className="flex items-center gap-4">
               <SidebarTrigger className="md:hidden" />
               <h1 className="text-xl font-semibold">
                {step === 'upload' ? 'Nueva Declaración' : getReviewTitle()}
               </h1>
            </div>
            {step === 'review' && (
              <Button variant="outline" onClick={handleReset}>Iniciar Nueva Declaración</Button>
            )}
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="text-muted-foreground">Procesando {processingStatus.current} de {processingStatus.total}...</p>
                  <p className="text-sm text-muted-foreground font-mono">{processingStatus.fileName}</p>
                </div>
              </div>
            ) : step === 'upload' ? (
              <DocumentUpload onProcessFiles={handleFileProcess} />
            ) : (processedData.ventas.length > 0 || processedData.compras.length > 0) ? (
              <DataReview 
                data={processedData} 
                onUpdateData={handleDataUpdate} 
              />
            ) : null}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
