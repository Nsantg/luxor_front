'use client';

import { useState, useEffect } from 'react';
import { Package2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { DollarSign, Users, CreditCard, Calendar, Shield, List, Package, Receipt, ShipIcon as MembershipIcon, Plus, Scissors, UserPlus, Loader2, Handshake, FileText} from 'lucide-react';
import RegisterModal from '@/components/modals/RegisterModal';
import ClientListModal from '@/components/modals/ClientListModal';
import AdminListModal from '@/components/modals/AdminListModal';
import BarberListModal from '@/components/modals/BarberListModal';
import BarberRegisterModal from '@/components/modals/BarberRegisterModal';
import PlanRegisterModal from '@/components/modals/PlanRegisterModal';
import PlanListModal from '@/components/modals/PlanListModal';
import PurchaseListModal from '@/components/modals/PurchaseListModal';
import ExpenseRegisterModal from '@/components/modals/ExpenseRegisterModal';
import ExpenseListModal from '@/components/modals/ExpenseListModal';
import PartnerRegisterModal from '@/components/modals/PartnerRegisterModal';
import PartnerListModal from '@/components/modals/PartnerListModal';
import InventoryRegisterModal from '@/components/modals/InventoryRegisterModal';
import InventoryListModal from '@/components/modals/InventoryListModal';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';

interface DashboardMetrics {
  totalIncome: number;
  registeredClients: number;
  activeMemberships: number;
  totalBarbers: number;
  scheduledAppointments: number;
}

export default function SuperDashboard() {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isClientListModalOpen, setIsClientListModalOpen] = useState(false);
  const [isAdminListModalOpen, setIsAdminListModalOpen] = useState(false);
  const [isBarberListModalOpen, setIsBarberListModalOpen] = useState(false);
  const [isBarberRegisterModalOpen, setIsBarberRegisterModalOpen] = useState(false);
  const [isPlanRegisterModalOpen, setIsPlanRegisterModalOpen] = useState(false);
  const [isPlanListModalOpen, setIsPlanListModalOpen] = useState(false);
  const [isPurchaseListModalOpen, setIsPurchaseListModalOpen] = useState(false);
  const [isExpenseRegisterModalOpen, setIsExpenseRegisterModalOpen] = useState(false);
  const [isExpenseListModalOpen, setIsExpenseListModalOpen] = useState(false);
  const [isPartnerRegisterModalOpen, setIsPartnerRegisterModalOpen] = useState(false);
  const [isPartnerListModalOpen, setIsPartnerListModalOpen] = useState(false);
  const [registerType, setRegisterType] = useState<'admin' | 'client'>('client');
  const [isInventoryRegisterModalOpen, setIsInventoryRegisterModalOpen] = useState(false);
  const [isInventoryListModalOpen, setIsInventoryListModalOpen] = useState(false);

  useEffect(() => {
    const fetchMetrics = async () => {
      if (!session?.accessToken) return;

      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/metrics/dashboard`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
        );
        setMetrics(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar las métricas del dashboard",
          variant: "destructive",
        });
      } finally {
        setLoadingMetrics(false);
      }
    };

    fetchMetrics();
  }, [session?.accessToken, toast]);

  const handleOpenRegisterModal = (type: 'admin' | 'client') => {
    setRegisterType(type);
    setIsRegisterModalOpen(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const LoadingSpinner = () => (
    <div className="flex items-center justify-center">
      <Loader2 className="h-8 w-8 text-luxor-accent animate-spin" />
    </div>
  );

  const handleFinancialStatementsClick = () => {
    router.push('/dashboard/financial-statements');
  };

  const handleDailyReportsClick = () => {
    router.push('/dashboard/daily-reports');
  };

  return (
    <div className="space-y-6">
      {/* Gestión Financiera - Convertido en botón */}
      <div 
        className="bg-[#121212] p-6 rounded-lg border border-gray-700 cursor-pointer hover:border-luxor-accent/50 transition-all duration-300 hover:bg-[#1a1a1a]"
        onClick={handleFinancialStatementsClick}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-luxor-accent mb-2">Gestión Financiera</p>
            <p className="text-2xl font-bold text-white mb-2">Estados Financieros</p>
            <p className="text-sm text-gray-400">Click para ver ingresos, gastos y utilidades</p>
          </div>
          <div className="bg-luxor-accent/20 p-3 rounded-full">
            <DollarSign className="h-6 w-6 text-luxor-accent" />
          </div>
        </div>
      </div>

      {/* Reportes Diarios */}
      <div
          className="bg-[#121212] p-6 rounded-lg border border-gray-700 cursor-pointer hover:border-luxor-accent/50 transition-all duration-300 hover:bg-[#1a1a1a]"
          onClick={handleDailyReportsClick}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-luxor-accent mb-2">Reportes del Día</p>
            <p className="text-2xl font-bold text-white mb-2">Ventas y Renovaciones</p>
            <p className="text-sm text-gray-400">Click para ver el reporte de hoy</p>
          </div>
          <div className="bg-luxor-accent/20 p-3 rounded-full">
            <FileText className="h-6 w-6 text-luxor-accent" />
          </div>
        </div>
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-luxor-accent mb-2">Total Clientes</p>
              <p className="text-3xl font-bold">
                {loadingMetrics ? <LoadingSpinner /> : metrics ? metrics.registeredClients.toLocaleString() : '-'}
              </p>
            </div>
            <div className="bg-luxor-accent/20 p-3 rounded-full">
              <Users className="h-6 w-6 text-luxor-accent" />
            </div>
          </div>
        </div>

        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-luxor-accent mb-2">Membresías Activas</p>
              <p className="text-3xl font-bold">
                {loadingMetrics ? <LoadingSpinner /> : metrics ? metrics.activeMemberships.toLocaleString() : '-'}
              </p>
            </div>
            <div className="bg-luxor-accent/20 p-3 rounded-full">
              <CreditCard className="h-6 w-6 text-luxor-accent" />
            </div>
          </div>
        </div>

        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-luxor-accent mb-2">Total Barberos</p>
              <p className="text-3xl font-bold">
                {loadingMetrics ? <LoadingSpinner /> : metrics ? metrics.totalBarbers.toLocaleString() : '-'}
              </p>
            </div>
            <div className="bg-luxor-accent/20 p-3 rounded-full">
              <Scissors className="h-6 w-6 text-luxor-accent" />
            </div>
          </div>
        </div>

        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-luxor-accent mb-2">Citas Agendadas</p>
              <p className="text-3xl font-bold">
                {loadingMetrics ? <LoadingSpinner /> : metrics ? metrics.scheduledAppointments.toLocaleString() : '-'}
              </p>
            </div>
            <div className="bg-luxor-accent/20 p-3 rounded-full">
              <Calendar className="h-6 w-6 text-luxor-accent" />
            </div>
          </div>
        </div>
      </div>

      {/* Gestión de Usuarios */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Gestión de Administradores */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Admins</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full sm:w-auto"
                onClick={() => handleOpenRegisterModal('admin')}
              >
                <Shield className="h-4 w-4 mr-2" />
                Nuevo Admin
              </Button>
              <Button 
                variant="outline" 
                className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white w-full sm:w-auto"
                onClick={() => setIsAdminListModalOpen(true)}
              >
                <List className="h-4 w-4 mr-2" />
                Listar
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Clientes */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Clientes</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full sm:w-auto"
                onClick={() => handleOpenRegisterModal('client')}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Nuevo Cliente
              </Button>
              <Button 
                variant="outline" 
                className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white w-full sm:w-auto"
                onClick={() => setIsClientListModalOpen(true)}
              >
                <List className="h-4 w-4 mr-2" />
                Listar
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Barberos */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Barberos</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full sm:w-auto"
                onClick={() => setIsBarberRegisterModalOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Barbero
              </Button>
              <Button 
                variant="outline" 
                className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white w-full sm:w-auto"
                onClick={() => setIsBarberListModalOpen(true)}
              >
                <List className="h-4 w-4 mr-2" />
                Listar
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Planes */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Planes</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full sm:w-auto"
                onClick={() => setIsPlanRegisterModalOpen(true)}
              >
                <Package className="h-4 w-4 mr-2" />
                Nuevo Plan
              </Button>
              <Button 
                variant="outline" 
                className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white w-full sm:w-auto"
                onClick={() => setIsPlanListModalOpen(true)}
              >
                <List className="h-4 w-4 mr-2" />
                Listar
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Inventario */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Inventario</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                  className="bg-luxor-accent hover:bg-luxor-accent/90 w-full sm:w-auto"
                  onClick={() => setIsInventoryRegisterModalOpen(true)}
              >
                <Package2 className="h-4 w-4 mr-2" />
                Nuevo Producto
              </Button>
              <Button
                  variant="outline"
                  className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white w-full sm:w-auto"
                  onClick={() => setIsInventoryListModalOpen(true)}
              >
                <List className="h-4 w-4 mr-2" />
                Listar
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Ventas */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Ventas</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full sm:w-auto"
                onClick={() => router.push('/dashboard/sales/new')}
              >
                <Receipt className="h-4 w-4 mr-2" />
                Nueva Venta
              </Button>
              <Button 
                variant="outline" 
                className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white w-full sm:w-auto"
                onClick={() => setIsPurchaseListModalOpen(true)}
              >
                <List className="h-4 w-4 mr-2" />
                Historial
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Gastos */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Gastos</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full sm:w-auto"
                onClick={() => setIsExpenseRegisterModalOpen(true)}
              >
                <DollarSign className="h-4 w-4 mr-2" />
                Nuevo Gasto
              </Button>
              <Button 
                variant="outline" 
                className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white w-full sm:w-auto"
                onClick={() => setIsExpenseListModalOpen(true)}
              >
                <List className="h-4 w-4 mr-2" />
                Listar
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Comercios Aliados */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Comercios Aliados</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full sm:w-auto"
                onClick={() => setIsPartnerRegisterModalOpen(true)}
              >
                <Handshake className="h-4 w-4 mr-2" />
                Nuevo Comercio
              </Button>
              <Button 
                variant="outline" 
                className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white w-full sm:w-auto"
                onClick={() => setIsPartnerListModalOpen(true)}
              >
                <List className="h-4 w-4 mr-2" />
                Listar
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Membresías */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Membresías</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full"
                onClick={() => router.push('/dashboard/memberships')}
              >
                <MembershipIcon className="h-4 w-4 mr-2" />
                Ver Membresías
              </Button>
            </div>
          </div>
        </div>

        {/* Gestión de Agenda */}
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-bold">Gestión de Agenda</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                className="bg-luxor-accent hover:bg-luxor-accent/90 w-full"
                onClick={() => router.push('/dashboard/schedules')}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Ver
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <RegisterModal
        type={registerType}
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
      />
      <ClientListModal
        isOpen={isClientListModalOpen}
        onClose={() => setIsClientListModalOpen(false)}
      />
      <AdminListModal
        isOpen={isAdminListModalOpen}
        onClose={() => setIsAdminListModalOpen(false)}
      />
      <BarberListModal
        isOpen={isBarberListModalOpen}
        onClose={() => setIsBarberListModalOpen(false)}
      />
      <BarberRegisterModal
        isOpen={isBarberRegisterModalOpen}
        onClose={() => setIsBarberRegisterModalOpen(false)}
      />
      <PlanRegisterModal
        isOpen={isPlanRegisterModalOpen}
        onClose={() => setIsPlanRegisterModalOpen(false)}
      />
      <PlanListModal
        isOpen={isPlanListModalOpen}
        onClose={() => setIsPlanListModalOpen(false)}
      />
      <PurchaseListModal
        isOpen={isPurchaseListModalOpen}
        onClose={() => setIsPurchaseListModalOpen(false)}
      />
      <ExpenseRegisterModal
        isOpen={isExpenseRegisterModalOpen}
        onClose={() => setIsExpenseRegisterModalOpen(false)}
      />
      <ExpenseListModal
        isOpen={isExpenseListModalOpen}
        onClose={() => setIsExpenseListModalOpen(false)}
      />
      <PartnerRegisterModal
        isOpen={isPartnerRegisterModalOpen}
        onClose={() => setIsPartnerRegisterModalOpen(false)}
      />
      <PartnerListModal
        isOpen={isPartnerListModalOpen}
        onClose={() => setIsPartnerListModalOpen(false)}
      />
      <InventoryRegisterModal
          isOpen={isInventoryRegisterModalOpen}
          onClose={() => setIsInventoryRegisterModalOpen(false)}
      />
      <InventoryListModal
          isOpen={isInventoryListModalOpen}
          onClose={() => setIsInventoryListModalOpen(false)}
      />
    </div>
  );
}