'use client'

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"

export default function HistorialPage() {
  return (
    <SidebarInset>
      <header className="flex h-16 items-center border-b bg-background px-6 shrink-0">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-xl font-semibold">Historial</h1>
        </div>
      </header>
      <main className="flex-1 overflow-auto p-6">
        <Card className="border-none shadow-none">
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
