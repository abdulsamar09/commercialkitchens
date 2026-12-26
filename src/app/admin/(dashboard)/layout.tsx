import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminSessionFromCookies } from '@/lib/admin-session';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    redirect('/admin/login');
  }

  return <AdminShell adminEmail={session.email}>{children}</AdminShell>;
}
