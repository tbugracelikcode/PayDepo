'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';

export default function ClientLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hideLayout = pathname === '/tr/login' || pathname === '/tr/register'|| pathname === '/tr/registeruser';

  if (hideLayout) {
    return <>{children}</>;
  }

  return (
  <>
    <Navbar />
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  </>
);

}
