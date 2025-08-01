'use client';

import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { BookMarked, History, Settings } from 'lucide-react';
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
      <div className="flex min-h-screen bg-muted/30">
        <Sidebar variant="sidebar" collapsible="none" className='shrink-0'>
          <SidebarHeader className='h-16 border-b px-6'>
            <Logo />
          </SidebarHeader>
          <SidebarContent className='p-6'>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                   <Link href={item.href} passHref legacyBehavior>
                    <SidebarMenuButton
                      variant={pathname.startsWith(item.href) ? "default" : "ghost"}
                      isActive={pathname.startsWith(item.href)}
                      size="lg"
                      className="justify-start group-data-[state=collapsed]:justify-center"
                    >
                      <item.icon className='h-5 w-5' />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <div className="flex flex-col flex-1 min-w-0">
         {children}
        </div>
      </div>
    </SidebarProvider>
  );
}
