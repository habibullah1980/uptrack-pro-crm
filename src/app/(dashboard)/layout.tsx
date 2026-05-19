import React from 'react';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-background text-on-background min-h-screen overflow-x-hidden">
      <Sidebar />
      <main className="ml-64 min-h-screen">
        <Topbar />
        <div className="mt-16 p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
