'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertCircle, CreditCard, Search, Filter, ArrowLeft, Calendar as CalendarIcon, Edit } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import MembershipEditModal from '@/components/modals/MembershipEditModal';
import * as XLSX from 'xlsx';
import { Download } from 'lucide-react';

interface Plan {
  name: string;
  isActive: boolean;
}

interface Membership {
  id: string;
  startDate: string;
  endDate: string;
  maxUsages: number;
  remainingUsages: number;
  isActive: boolean;
  isCurrent: boolean;
  isAuto: boolean;
  user: {
    email: string;
    info: {
      name: string;
      lastName: string;
      cellphone: string;
    };
  };
  plan: {
    name: string;
    isActive: boolean;
  };
}

enum PaymentMethod {
  EFECTIVO = 'Efectivo',
  TARJETA = 'Tarjeta',
  TRANSFERENCIA = 'Transferencia',
}

export default function MembershipsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [filteredMemberships, setFilteredMemberships] = useState<Membership[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [membershipFilter, setMembershipFilter] = useState<string>('all');
  const [selectedPlanName, setSelectedPlanName] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [modalityFilter, setModalityFilter] = useState<'all' | 'auto' | 'manual'>('all');
  const [loading, setLoading] = useState(true);
  const [renewingMembership, setRenewingMembership] = useState<string | null>(null);
  const [showRenewDialog, setShowRenewDialog] = useState(false);
  const [selectedMembership, setSelectedMembership] = useState<Membership | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isSuperUser = session?.user?.role === 'super';

  const activeMemberships = filteredMemberships.filter(m => m.isActive).length;
  const expiredMemberships = filteredMemberships.filter(m => !m.isActive).length;

  useEffect(() => {
    const fetchMemberships = async () => {
      if (!session?.accessToken) return;

      try {
        const membershipsResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/memberships`, {
          headers: { 'Authorization': `Bearer ${session.accessToken}` },
        });

        const sortedMemberships = membershipsResponse.data.sort(
          (a: Membership, b: Membership) =>
            new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
        );

        setMemberships(sortedMemberships);

        const uniquePlans = Array.from(
          new Map(
            sortedMemberships.map((membership: Membership) => [
              membership.plan.name,
              {
                name: membership.plan.name,
                isActive: membership.plan.isActive
              }
            ])
          ).values()
        ) as Plan[];

        setPlans(uniquePlans);
      } catch {
        toast({
          title: "Error",
          description: "No se pudieron cargar los datos",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMemberships();
  }, [session?.accessToken, toast]);

  useEffect(() => {
    let filtered = memberships;

    if (searchTerm.trim()) {
      filtered = filtered.filter(membership =>
          `${membership.user?.info?.name || ''} ${membership.user?.info?.lastName || ''}`
              .toLowerCase()
              .includes(searchTerm.toLowerCase())
      );
    }

    if (membershipFilter === 'active') {
      filtered = filtered.filter(m => m.isActive);
    } else if (membershipFilter === 'expired') {
      filtered = filtered.filter(m => !m.isActive);
    }

    if (selectedPlanName !== 'all') {
      filtered = filtered.filter(m => m.plan.name === selectedPlanName);
    }

    if (modalityFilter === 'auto') {
      filtered = filtered.filter(m => m.isAuto === true);
    } else if (modalityFilter === 'manual') {
      filtered = filtered.filter(m => m.isAuto === false);
    }

    setFilteredMemberships(filtered);
  }, [memberships, searchTerm, membershipFilter, selectedPlanName, modalityFilter]);

  const exportToExcel = () => {
    const dataToExport = filteredMemberships.map(membership => ({
      'Nombre del Cliente': `${membership.user?.info?.name || ''} ${membership.user?.info?.lastName || ''}`.trim(),
      'Teléfono': membership.user?.info?.cellphone || 'Sin teléfono',
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Clientes');

    const columnWidths = [
      { wch: 30 },
      { wch: 15 },
    ];
    worksheet['!cols'] = columnWidths;

    const fileName = `clientes_membresias_${format(new Date(), 'dd-MM-yyyy')}.xlsx`;

    XLSX.writeFile(workbook, fileName);

    toast({
      title: "Exportación exitosa",
      description: `Se exportaron ${dataToExport.length} cliente(s) a Excel`,
    });
  };

  const shouldShowRenewButton = (membership: Membership): boolean => {
    if (isSuperUser) {
      return true;
    } else {
      return !membership.isActive || membership.remainingUsages <= 0;
    }
  };

  const handleRenewClick = (membership: Membership) => {
    setSelectedMembership(membership);
    setPaymentMethod(null);
    setStartDate(new Date());
    setShowRenewDialog(true);
  };

  const handleEditClick = (membership: Membership) => {
    setSelectedMembership(membership);
    setIsEditModalOpen(true);
  };

  const handleMembershipUpdated = (updatedMembership: Membership) => {
    setMemberships(memberships.map(m =>
      m.id === updatedMembership.id ? updatedMembership : m
    ));
    setIsEditModalOpen(false);
    setSelectedMembership(null);
    toast({
      title: "Éxito",
      description: "Membresía actualizada correctamente",
    });
  };

  const handleConfirmRenew = async () => {
    if (!selectedMembership || !session?.accessToken || !session?.user?.id || !paymentMethod) return;

    setRenewingMembership(selectedMembership.id);
    try {
      const renewData: any = {
        paymentMethod,
        adminId: session.user.id,
      };

      if (startDate) {
        renewData.startDate = startDate.toISOString();
      }

      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/memberships/${selectedMembership.id}/renew`,
        renewData,
        {
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
          },
        }
      );
      toast({
        title: "Éxito",
        description: `Membresía renovada correctamente con pago en ${paymentMethod}`,
      });
      window.location.reload();
    } catch {
      toast({
        title: "Error",
        description: "Error al renovar la membresía",
        variant: "destructive",
      });
    } finally {
      setRenewingMembership(null);
      setShowRenewDialog(false);
      setSelectedMembership(null);
      setPaymentMethod(null);
      setStartDate(undefined);
    }
  };

  const handleDialogClose = () => {
    setShowRenewDialog(false);
    setSelectedMembership(null);
    setPaymentMethod(null);
    setStartDate(undefined);
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white px-8 pb-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            className="text-luxor-accent hover:text-luxor-accent/80 hover:bg-transparent p-0"
            onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-3xl font-bold">Gestión de Membresías</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-luxor-accent mb-2">Total Membresías</p>
                <p className="text-3xl font-bold">{filteredMemberships.length}</p>
              </div>
              <div className="bg-luxor-accent/20 p-3 rounded-full">
                <CreditCard className="h-6 w-6 text-luxor-accent" />
              </div>
            </div>
          </div>

          <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-luxor-accent mb-2">Membresías Activas</p>
                <p className="text-3xl font-bold">{activeMemberships}</p>
              </div>
              <div className="bg-green-500/20 p-3 rounded-full">
                <CreditCard className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </div>

          <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-luxor-accent mb-2">Membresías Inactivas</p>
                <p className="text-3xl font-bold">{expiredMemberships}</p>
              </div>
              <div className="bg-red-500/20 p-3 rounded-full">
                <AlertCircle className="h-6 w-6 text-red-500" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar por nombre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#1a1a1a] border-gray-600"
              />
            </div>
            <Select value={membershipFilter} onValueChange={setMembershipFilter}>
              <SelectTrigger className="w-full md:w-48 bg-[#1a1a1a] border-gray-600">
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="active">Activas</SelectItem>
                <SelectItem value="expired">Inactivas</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPlanName} onValueChange={setSelectedPlanName}>
              <SelectTrigger className="w-full md:w-48 bg-[#1a1a1a] border-gray-600">
                <SelectValue placeholder="Filtrar por plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los planes</SelectItem>
                {plans.map((plan) => (
                  <SelectItem key={plan.name} value={plan.name}>
                    {plan.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={modalityFilter} onValueChange={(value) => setModalityFilter(value as 'all' | 'auto' | 'manual')}>
              <SelectTrigger className="w-full md:w-48 bg-[#1a1a1a] border-gray-600">
                <SelectValue placeholder="Filtrar por modalidad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Modalidades</SelectItem>
                <SelectItem value="auto">Débito automático</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
              </SelectContent>
            </Select>
            <Button
                onClick={exportToExcel}
                variant="outline"
                className="w-full md:w-auto border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
                disabled={filteredMemberships.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar ({filteredMemberships.length})
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <p>Cargando membresías...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700">
                    <TableHead>Cliente</TableHead>
                    <TableHead>Teléfono</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Inicio</TableHead>
                    <TableHead>Fin</TableHead>
                    <TableHead>Usos</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Modalidad</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMemberships.map((membership) => (
                    <TableRow key={membership.id} className="border-gray-700">
                      <TableCell className="font-medium">
                        {membership.user?.info?.name || 'N/A'} {membership.user?.info?.lastName || ''}
                      </TableCell>
                      <TableCell>
                        {membership.user?.info?.cellphone || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{membership.plan.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(parseISO(membership.startDate), 'dd/MM/yyyy', { locale: es })}
                      </TableCell>
                      <TableCell>
                        {format(parseISO(membership.endDate), 'dd/MM/yyyy', { locale: es })}
                      </TableCell>
                      <TableCell>
                        {membership.remainingUsages} / {membership.maxUsages}
                      </TableCell>
                      <TableCell>
                        <Badge variant={membership.isActive ? "success" : "destructive"}>
                          {membership.isActive ? 'Activa' : 'Inactiva'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {membership.isAuto ? (
                            <Badge className="bg-blue-500 text-white hover:bg-blue-600">
                              Débito
                            </Badge>
                        ) : (
                            <span className="text-gray-500">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {shouldShowRenewButton(membership) && (
                            <Button
                              onClick={() => handleRenewClick(membership)}
                              disabled={renewingMembership === membership.id}
                              size="sm"
                            >
                              {renewingMembership === membership.id ? 'Renovando...' : 'Renovar'}
                            </Button>
                          )}
                          {isSuperUser && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-gray-400 text-gray-400 hover:bg-gray-400 hover:text-white"
                              onClick={() => handleEditClick(membership)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Editar
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <Dialog open={showRenewDialog} onOpenChange={handleDialogClose}>
          <DialogContent className="bg-[#121212] border-gray-700">
            <DialogHeader>
              <DialogTitle>Renovar Membresía</DialogTitle>
              <DialogDescription>
                Vas a renovar la membresía de {selectedMembership?.user?.info?.name || 'N/A'} {selectedMembership?.user?.info?.lastName || ''} del plan {selectedMembership?.plan.name}
                {isSuperUser && selectedMembership?.isActive && selectedMembership?.remainingUsages > 0 && (
                  <span className="block mt-2 text-orange-400 text-sm">
                      Esta membresía está activa y tiene {selectedMembership.remainingUsages} usos disponibles.
                    </span>
                )}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Método de Pago</label>
                <Select value={paymentMethod || ""} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                  <SelectTrigger className="bg-[#1a1a1a] border-gray-600">
                    <SelectValue placeholder="Selecciona método de pago" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(PaymentMethod).map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  Fecha de Inicio de la Membresía
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-[#1a1a1a] border-gray-600"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP", { locale: es }) : "Seleccionar fecha de inicio"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-[#1a1a1a] border-gray-600">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      defaultMonth={new Date()}
                      disabled={(date) => {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const compareDate = new Date(date);
                        compareDate.setHours(0, 0, 0, 0);
                        return compareDate < today;
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <p className="text-xs text-gray-400 mt-1">
                  Si seleccionas una fecha futura, la membresía se activará automáticamente en esa fecha.
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleDialogClose}>
                Cancelar
              </Button>
              <Button
                onClick={handleConfirmRenew}
                disabled={!paymentMethod || !startDate || renewingMembership === selectedMembership?.id}
              >
                {renewingMembership === selectedMembership?.id ? 'Renovando..' : 'Confirmar Renovación'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {isSuperUser && (
          <MembershipEditModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            membership={selectedMembership}
            onMembershipUpdated={handleMembershipUpdated}
          />
        )}
      </div>
    </div>
  );
}