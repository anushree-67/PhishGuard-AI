'use client';

import { useAdmin } from '@/hooks/useAdmin';
import { Loader2, ShieldBan } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="flex h-64 w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <Card className="flex flex-col items-center justify-center py-12">
        <CardHeader>
          <ShieldBan className="h-16 w-16 text-destructive" />
        </CardHeader>
        <CardContent className="text-center">
          <CardTitle>Access Denied</CardTitle>
          <p className="text-muted-foreground mt-2">
            You do not have permission to view this page.
          </p>
        </CardContent>
      </Card>
    );
  }

  return <>{children}</>;
}

    