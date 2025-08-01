'use client'

import { useState } from 'react'
import type { ExtractAndNormalizeDataOutput } from '@/ai/flows/extract-and-normalize-data'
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

export default function Home() {
  const [step, setStep] = useState<Step>('upload')
  const [isLoading, setIsLoading] = useState(false)
  const [processedData, setProcessedData] = useState<ExtractAndNormalizeDataOutput | null>(null)
  const [currentFile, setCurrentFile] = useState<File | null>(null)
  const { toast } = useToast()

  const handleFileProcess = async (file: File) => {
    setIsLoading(true)
    setCurrentFile(file)
    try {
      const dataUrl = await fileToDataUrl(file)
      const fileType = file.name.split('.').pop()?.toLowerCase()
      
      let docType: 'pdf' | 'excel' | 'json' | 'xml'
      if (fileType === 'pdf') docType = 'pdf'
      else if (['xls', 'xlsx'].includes(fileType || '')) docType = 'excel'
      else if (fileType === 'json') docType = 'json'
      else if (fileType === 'xml') docType = 'xml'
      else throw new Error('Unsupported file type')
      
      const result = await processDocumentAction(dataUrl, docType)
      
      if (result.error || !result.data) {
        throw new Error(result.error || 'Failed to process document.')
      }

      setProcessedData(result.data)
      setStep('review')
      toast({
        title: 'Success!',
        description: 'Document processed and data extracted.',
      })
    } catch (error) {
      console.error(error)
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred'
      toast({
        variant: 'destructive',
        title: 'Processing Failed',
        description: errorMessage,
      })
      setStep('upload');
      setProcessedData(null);
      setCurrentFile(null);
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setStep('upload')
    setProcessedData(null)
    setCurrentFile(null)
  }

  const handleDataUpdate = (newData: any) => {
    if (processedData) {
      setProcessedData({
        ...processedData,
        extractedData: newData,
      });
    }
  };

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
                  Declarations
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <History />
                  History
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <Settings />
                  Settings
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
             <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton>
                        <LogOut/>
                        Logout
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
                {step === 'upload' ? 'New Declaration' : `Reviewing: ${currentFile?.name || 'Document'}`}
               </h1>
            </div>
            {step === 'review' && (
              <Button variant="outline" onClick={handleReset}>Start New Declaration</Button>
            )}
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="text-muted-foreground">Processing your document with AI...</p>
                  <p className="font-medium">{currentFile?.name}</p>
                </div>
              </div>
            ) : step === 'upload' ? (
              <DocumentUpload onProcessFile={handleFileProcess} />
            ) : processedData ? (
              <DataReview 
                data={processedData} 
                onUpdateData={handleDataUpdate} 
                fileName={currentFile?.name || 'document'} 
              />
            ) : null}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
