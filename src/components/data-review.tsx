'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import type { ExtractAndNormalizeDataOutput } from '@/ai/flows/extract-and-normalize-data'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bot, User, Download, Send, Loader2 } from 'lucide-react'
import { getReviewAssistantResponseAction } from '@/lib/actions'
import { generateAndDownloadCsv } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { Badge } from './ui/badge'

interface DataReviewProps {
  data: ExtractAndNormalizeDataOutput
  onUpdateData: (newData: any) => void
  fileName: string
}

type Message = {
  sender: 'user' | 'bot'
  text: string
}

export default function DataReview({ data, onUpdateData, fileName }: DataReviewProps) {
  const [internalData, setInternalData] = useState<any>(data.extractedData)
  const [messages, setMessages] = useState<Message[]>([])
  const [userQuestion, setUserQuestion] = useState('')
  const [isAssistantLoading, setIsAssistantLoading] = useState(false)
  const { toast } = useToast()
  const chatScrollAreaRef = useRef<HTMLDivElement>(null)

  const dataToDisplay = useMemo(() => {
    if (Array.isArray(internalData)) {
      return internalData
    }
    const arrayKey = Object.keys(internalData).find(key => Array.isArray(internalData[key]))
    return arrayKey ? internalData[arrayKey] : []
  }, [internalData])

  const headers = useMemo(() => {
    return dataToDisplay.length > 0 ? Object.keys(dataToDisplay[0]) : []
  }, [dataToDisplay])

  useEffect(() => {
    if (chatScrollAreaRef.current) {
        chatScrollAreaRef.current.scrollTo({ top: chatScrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isAssistantLoading]);

  const handleInputChange = (rowIndex: number, key: string, value: string) => {
    const updatedData = [...dataToDisplay]
    updatedData[rowIndex] = { ...updatedData[rowIndex], [key]: value }
    
    let newData
    if(Array.isArray(internalData)){
        newData = updatedData
    } else {
        const arrayKey = Object.keys(internalData).find(key => Array.isArray(internalData[key]))
        if(arrayKey){
            newData = { ...internalData, [arrayKey]: updatedData }
        } else {
            newData = updatedData;
        }
    }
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
      const documentText = JSON.stringify(data.extractedData, null, 2)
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

  const handleDownloadCsv = () => {
    if(dataToDisplay.length === 0){
        toast({
            variant: "destructive",
            title: "Sin Datos",
            description: "No hay datos para exportar a CSV."
        });
        return;
    }
    generateAndDownloadCsv(dataToDisplay, fileName.replace(/\.[^/.]+$/, ""))
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      <Card className="lg:col-span-2 shadow-lg flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Revisar Datos Extraídos</CardTitle>
                <CardDescription>Verifique y edite los datos extraídos antes de generar el archivo CSV.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="whitespace-nowrap">Tipo: {data.documentType}</Badge>
              <Button onClick={handleDownloadCsv}>
                <Download className="mr-2 h-4 w-4" />
                Descargar CSV
              </Button>
            </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                  {headers.map(header => (
                    <TableHead key={header} className="whitespace-nowrap capitalize">{header.replace(/_/g, ' ')}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {dataToDisplay.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {headers.map(key => (
                      <TableCell key={key}>
                        <Input
                          value={row[key] ?? ''}
                          onChange={(e) => handleInputChange(rowIndex, key, e.target.value)}
                          className="min-w-[150px]"
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
      
      <Card className="flex flex-col shadow-lg">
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
