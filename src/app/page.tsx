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
  const [fileCount, setFileCount] = useState(0)
  const { toast } = useToast()

  const handleFileProcess = async (ventasFiles: File[], comprasFiles: File[]) => {
    setIsLoading(true)
    setFileCount(ventasFiles.length + comprasFiles.length);
    const allFiles = [...ventasFiles, ...comprasFiles]

    try {
      const resultsVentas: Venta[] = []
      const resultsCompras: Compra[] = []

      for (const file of ventasFiles) {
        const dataUrl = await fileToDataUrl(file)
        const fileType = file.name.split('.').pop()?.toLowerCase() as 'pdf' | 'excel' | 'json' | 'xml';
        const result = await processDocumentAction(dataUrl, fileType, 'Ventas')
        if (result.error || !result.data) {
          throw new Error(`Error en ${file.name}: ${result.error}` || 'Error al procesar el documento de venta.')
        }
        resultsVentas.push(...(result.data.extractedData as Venta[]))
      }

      for (const file of comprasFiles) {
        const dataUrl = await fileToDataUrl(file)
        const fileType = file.name.split('.').pop()?.toLowerCase() as 'pdf' | 'excel' | 'json' | 'xml';
        const result = await processDocumentAction(dataUrl, fileType, 'Compras')
        if (result.error || !result.data) {
          throw new Error(`Error en ${file.name}: ${result.error}` || 'Error al procesar el documento de compra.')
        }
        resultsCompras.push(...(result.data.extractedData as Compra[]))
      }

      setProcessedData({ ventas: resultsVentas, compras: resultsCompras });
      setStep('review')
      toast({
        title: '¡Éxito!',
        description: `Se procesaron ${allFiles.length} documentos.`,
      })

    } catch (error) {
      console.error(error)
      const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido'
      toast({
        variant: 'destructive',
        title: 'Error en el Procesamiento',
        description: errorMessage,
      })
      setStep('upload');
      setProcessedData({ ventas: [], compras: [] });
    } finally {
      setIsLoading(false)
      setFileCount(0)
    }
  }

  const handleReset = () => {
    setStep('upload')
    setProcessedData({ ventas: [], compras: [] })
    setFileCount(0)
  }

  const handleDataUpdate = (newData: ProcessedData) => {
    setProcessedData(newData);
  };
  
  const getReviewTitle = () => {
    const { ventas, compras } = processedData;
    const totalFiles = (ventas.length > 0 ? 1 : 0) + (compras.length > 0 ? 1 : 0)
    if(totalFiles === 0 && fileCount > 0) return `Revisando: ${fileCount} Documento(s)`
    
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
                  <p className="text-muted-foreground">Procesando {fileCount} documento(s) con IA...</p>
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
