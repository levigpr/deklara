'use client';

import { BookMarked, History, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/logo';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const menuItems = [
    { href: "/declaraciones", icon: BookMarked, label: "Declaraciones" },
    { href: "/historial", icon: History, label: "Historial" },
    { href: "/configuracion", icon: Settings, label: "Configuración" },
  ];

  return (
      <div className="flex min-h-screen">
        <aside className="w-64 flex-shrink-0 border-r bg-secondary/50">
           <div className="flex h-16 items-center px-6 border-b">
             <Logo />
           </div>
           <nav className="p-4">
             <ul className="space-y-1">
              {menuItems.map((item) => (
                <li key={item.href}>
                   <Link href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                      pathname.startsWith(item.href) && "bg-blue-100 text-primary font-semibold"
                    )}
                  >
                      <item.icon className='h-5 w-5' />
                      <span>{item.label}</span>
                  </Link>
                </li>
              ))}
             </ul>
           </nav>
        </aside>
        <div className="flex flex-1 flex-col">
          {children}
        </div>
      </div>
  );
}
