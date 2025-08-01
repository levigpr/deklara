'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bot, User, Download, Send, Loader2, Info, Save } from 'lucide-react'
import { getReviewAssistantResponseAction, saveDeclaracionAction } from '@/lib/actions'
import { generateAndDownloadCsv, generateExplanationFile } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProcessedData } from '@/app/declaraciones/page'

interface DataReviewProps {
  data: ProcessedData
  onUpdateData: (newData: ProcessedData) => void
  onSave: () => void;
}

type Message = {
  sender: 'user' | 'bot'
  text: string
}

const toColumnName = (num: number) => {
  let str = '';
  while (num > 0) {
    let remainder = num % 26;
    if (remainder === 0) {
      remainder = 26;
      num = Math.floor(num / 26) - 1;
    } else {
      num = Math.floor(num / 26);
    }
    str = String.fromCharCode(64 + remainder) + str;
  }
  return str;
};

const DataTable = ({ data, headers, onUpdate }: { data: any[], headers: string[], onUpdate: (rowIndex: number, key: string, value: string) => void }) => {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8">
        <Info className="h-8 w-8 mb-2" />
        <p>No hay datos para esta categoría.</p>
      </div>
    )
  }

  return (
    <ScrollArea className="w-full whitespace-nowrap rounded-md border">
      <Table>
        <TableHeader className="sticky top-0 bg-card z-10">
            <TableRow>
              {headers.map((_, index) => (
                <TableHead key={`col-${index}`} className="text-center font-semibold text-muted-foreground">
                  {toColumnName(index + 1)}
                </TableHead>
              ))}
            </TableRow>
            <TableRow>
              {headers.map(header => (
                <TableHead key={header} className="whitespace-nowrap capitalize">{header.replace(/_/g, ' ')}</TableHead>
              ))}
            </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {headers.map(key => (
                <TableCell key={key}>
                  <Input
                    value={row[key] ?? ''}
                    onChange={(e) => onUpdate(rowIndex, key, e.target.value)}
                    className="min-w-[200px]"
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}

export default function DataReview({ data, onUpdateData, onSave }: DataReviewProps) {
  const [internalData, setInternalData] = useState<ProcessedData>(data)
  const [messages, setMessages] = useState<Message[]>([])
  const [userQuestion, setUserQuestion] = useState('')
  const [isAssistantLoading, setIsAssistantLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'ventas' | 'compras'>(data.ventas.length > 0 ? 'ventas' : 'compras')
  const { toast } = useToast()
  const chatScrollAreaRef = useRef<HTMLDivElement>(null)
  
  const headers = useMemo(() => ({
    ventas: internalData.ventas.length > 0 ? Object.keys(internalData.ventas[0]) : [],
    compras: internalData.compras.length > 0 ? Object.keys(internalData.compras[0]) : [],
  }), [internalData])

  useEffect(() => {
    if (chatScrollAreaRef.current) {
        chatScrollAreaRef.current.scrollTo({ top: chatScrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isAssistantLoading]);

  const handleInputChange = (type: 'ventas' | 'compras', rowIndex: number, key: string, value: string) => {
    const updatedData = [...internalData[type]]
    updatedData[rowIndex] = { ...updatedData[rowIndex], [key]: value }
    
    const newData = { ...internalData, [type]: updatedData }
    setInternalData(newData)
    onUpdateData(newData)
  }

  const handleAskAssistant = async () => {
    if (!userQuestion.trim()) return
    const question = userQuestion
    setMessages(prev => [...prev, { sender: 'user', text: question }])
    setUserQuestion('')
    setIsAssistantLoading(true)

    try {
      const documentText = JSON.stringify(internalData, null, 2)
      const result = await getReviewAssistantResponseAction(documentText, question)
      
      if (result.error || !result.answer) {
        throw new Error(result.error || 'El asistente no pudo proporcionar una respuesta.')
      }

      setMessages(prev => [...prev, { sender: 'bot', text: result.answer }])
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido'
      setMessages(prev => [...prev, { sender: 'bot', text: `Lo siento, ocurrió un error: ${errorMessage}` }])
    } finally {
      setIsAssistantLoading(false)
    }
  }

  const handleDownload = (type: 'ventas' | 'compras') => {
    const dataToDownload = internalData[type]
    if(dataToDownload.length === 0){
        toast({
            variant: "destructive",
            title: "Sin Datos",
            description: `No hay datos de ${type} para exportar.`
        });
        return;
    }
    generateAndDownloadCsv(dataToDownload, `Anexo_${type}`)
    generateExplanationFile(type);
  }

  const handleSave = async () => {
    setIsSaving(true);
    const result = await saveDeclaracionAction(internalData);
    setIsSaving(false);

    if (result.error) {
      toast({
        variant: "destructive",
        title: "Error al Guardar",
        description: result.error,
      });
    } else {
      toast({
        title: "¡Declaración Guardada!",
        description: `Su declaración ha sido guardada con el ID: ${result.id}`,
      });
      onSave();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-10rem)]">
      <Card className="lg:col-span-2 flex flex-col">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle>Revisar Datos Extraídos</CardTitle>
              <CardDescription>Verifique, edite y guarde los datos antes de generar los archivos CSV.</CardDescription>
            </div>
             <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Guardar Declaración
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden flex flex-col">
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'ventas' | 'compras')} className="flex flex-col flex-1 min-h-0">
              <div className="flex items-center justify-between gap-4 pb-4">
                  <TabsList>
                      <TabsTrigger value="ventas" disabled={internalData.ventas.length === 0}>Ventas ({internalData.ventas.length})</TabsTrigger>
                      <TabsTrigger value="compras" disabled={internalData.compras.length === 0}>Compras ({internalData.compras.length})</TabsTrigger>
                  </TabsList>
                   <div className="flex items-center gap-2">
                      <Button onClick={() => handleDownload('ventas')} disabled={internalData.ventas.length === 0} variant="outline">
                          <Download className="mr-2 h-4 w-4" />
                          CSV Ventas
                      </Button>
                      <Button onClick={() => handleDownload('compras')} disabled={internalData.compras.length === 0} variant="outline">
                          <Download className="mr-2 h-4 w-4" />
                          CSV Compras
                      </Button>
                  </div>
              </div>
              <TabsContent value="ventas" className="flex-1 overflow-hidden mt-0">
                  <DataTable data={internalData.ventas} headers={headers.ventas} onUpdate={(rowIndex, key, value) => handleInputChange('ventas', rowIndex, key, value)} />
              </TabsContent>
              <TabsContent value="compras" className="flex-1 overflow-hidden mt-0">
                  <DataTable data={internalData.compras} headers={headers.compras} onUpdate={(rowIndex, key, value) => handleInputChange('compras', rowIndex, key, value)} />
              </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Asistente de Revisión IA</CardTitle>
          <CardDescription>Haga preguntas sobre el documento o las regulaciones.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1 -mx-6 px-6" ref={chatScrollAreaRef}>
            <div className="space-y-4 pr-2">
              {messages.map((message, index) => (
                <div key={index} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                  {message.sender === 'bot' && <Avatar className="h-8 w-8 border"><AvatarFallback className="bg-transparent"><Bot className="text-primary" /></AvatarFallback></Avatar>}
                  <div className={`rounded-lg px-3 py-2 max-w-sm break-words ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    <p className="text-sm">{message.text}</p>
                  </div>
                  {message.sender === 'user' && <Avatar className="h-8 w-8 border"><AvatarFallback className="bg-transparent"><User className="text-primary"/></AvatarFallback></Avatar>}
                </div>
              ))}
               {isAssistantLoading && (
                 <div className="flex items-start gap-3">
                   <Avatar className="h-8 w-8 border"><AvatarFallback className="bg-transparent"><Bot className="text-primary"/></AvatarFallback></Avatar>
                   <div className="rounded-lg px-3 py-2 bg-muted flex items-center">
                     <Loader2 className="h-5 w-5 animate-spin text-primary"/>
                   </div>
                 </div>
               )}
            </div>
          </ScrollArea>
          <div className="mt-4 flex gap-2 pt-2 border-t">
            <Textarea
              value={userQuestion}
              onChange={(e) => setUserQuestion(e.target.value)}
              placeholder="Ej: ¿Es esta compra deducible?"
              className="flex-1 resize-none"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAskAssistant();
                }
              }}
            />
            <Button onClick={handleAskAssistant} disabled={isAssistantLoading || !userQuestion.trim()} size="icon" aria-label="Enviar mensaje">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
