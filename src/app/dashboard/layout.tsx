'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { BarChart, History, Loader2, Menu, MessageCircle, ScanText, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { UserNav } from '@/components/UserNav';
import { Logo } from '@/components/Logo';
import { useAdmin } from '@/hooks/useAdmin';

const navItems = [
  { href: '/dashboard/scan', label: 'Scan', icon: ScanText },
  { href: '/dashboard/history', label: 'History', icon: History },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart },
  { href: '/dashboard/feedback', label: 'Feedback', icon: MessageCircle },
];

const adminNavItem = { href: '/dashboard/admin', label: 'Admin', icon: ShieldCheck };

// A new component for the nav to use the hook
function MainNav() {
    const pathname = usePathname();
    const { isAdmin, isLoading } = useAdmin();

    const allNavItems = [...navItems];
    if (!isLoading && isAdmin) {
        allNavItems.push(adminNavItem);
    }

    return (
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {allNavItems.map((item) => (
                <Link
                key={item.label}
                href={item.href}
                className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    pathname.startsWith(item.href) && 'bg-muted text-primary'
                )}
                >
                <item.icon className="h-4 w-4" />
                {item.label}
                </Link>
            ))}
        </nav>
    );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading: loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const sidebarContent = <MainNav />;

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/">
              <Logo />
            </Link>
          </div>
          <div className="flex-1">
            {sidebarContent}
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
                <div className="mb-4">
                  <Link href="/">
                    <Logo />
                  </Link>
                </div>
                {sidebarContent}
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
            {/* Can add search bar here if needed */}
          </div>
          <UserNav />
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}

    