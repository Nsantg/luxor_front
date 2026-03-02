'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import SuperDashboard from '@/components/dashboard/SuperDashboard';
import AdminDashboard from '@/components/dashboard/AdminDashboard';
import ClientDashboard from '@/components/dashboard/ClientDashboard';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="text-white">Cargando...</div>
      </div>
    );
  }

  const renderDashboardContent = () => {
    switch (session?.user?.role) {
      case 'super':
        return <SuperDashboard />;
      case 'admin':
        return <AdminDashboard />;
      case 'client':
        return <ClientDashboard />;
      default:
        return (
          <div className="text-center">
            <p>No tienes acceso a este dashboard.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white px-8 pb-8">
      <div className="max-w-7xl mx-auto">
        <p className="text-luxor-accent mb-6">Bienvenido, {session?.user?.email}</p>
        
        {renderDashboardContent()}
      </div>
    </div>
  );
}