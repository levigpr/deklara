'use client'

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"

export default function HistorialPage() {
  return (
    <SidebarInset className="flex flex-col md:rounded-2xl">
      <header className="flex h-16 items-center justify-between border-b bg-card px-6 shrink-0 md:rounded-t-2xl">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-xl font-semibold">Historial</h1>
        </div>
      </header>
      <main className="flex-1 overflow-auto p-4 md:p-6 bg-muted/20">
        <Card>
            <CardHeader>
                <CardTitle>Historial de Declaraciones</CardTitle>
                <CardDescription>Aquí podrás ver todas tus declaraciones procesadas anteriormente.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Actualmente no hay elementos en el historial.</p>
            </CardContent>
        </Card>
      </main>
    </SidebarInset>
  )
}
