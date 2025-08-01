'use client';

import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { BookMarked, History, Settings, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const menuItems = [
    { href: "/declaraciones", icon: BookMarked, label: "Declaraciones" },
    { href: "/historial", icon: History, label: "Historial" },
    { href: "/configuracion", icon: Settings, label: "Configuración" },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar variant="floating" collapsible="icon">
          <SidebarHeader>
            <Logo />
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                   <Link href={item.href} passHref>
                    <SidebarMenuButton
                      variant={pathname.startsWith(item.href) ? "default" : "outline"}
                      size="lg"
                      className="justify-center [&>svg]:size-6"
                      tooltip={{
                        children: item.label,
                        className: "bg-primary text-primary-foreground",
                      }}
                    >
                      <item.icon />
                      <span className="group-data-[state=expanded]:inline-flex group-data-[state=collapsed]:hidden">{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  variant="outline"
                  size="lg"
                  className="justify-center [&>svg]:size-6"
                  tooltip={{
                    children: "Cerrar Sesión",
                    className: "bg-primary text-primary-foreground",
                  }}
                >
                  <LogOut />
                  <span className="group-data-[state=expanded]:inline-flex group-data-[state=collapsed]:hidden">Cerrar Sesión</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        {children}
      </div>
    </SidebarProvider>
  );
}
