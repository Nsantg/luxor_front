'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import BackButton from '@/components/ui/back-button';
import axios from '@/lib/axios';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { format, parseISO, isBefore, startOfHour } from 'date-fns';
import { es } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { X, Calendar, AlertTriangle, UserPlus, CheckCircle, XCircle, Filter } from 'lucide-react';
import AdminAppointmentModal from '@/components/modals/AdminAppointmentModal';

interface Barber {
  id: string;
  name: string;
  lastName: string;
}

interface TimeSlot {
  hour: number;
  minute: number;
  selected: boolean;
  isPast: boolean;
  wasAvailable: boolean;
}

interface BarberAvailability {
  id: string;
  availableDate: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  barber: {
    id: string;
    name: string;
    lastName: string;
  };
}

interface Schedule {
  id: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  barberAvailabilities: BarberAvailability[];
}

interface Appointment {
  id: string;
  userId: string;
  barberId: string;
  status: string;
  createdAt: string;
  cancelledAt: string | null;
  finalizedAt: string | null;
  user: {
    email: string;
    info: {
      name: string;
      lastName: string;
      cellphone: string;
    }
  };
  barber: {
    id: string;
    name: string;
    lastName: string;
    description: string;
    cellphone: string;
  };
  availability: {
    id: string;
    availableDate: string;
    startTime: string;
    endTime: string;
  };
  membership: {
    id: string;
    remainingUsages: number;
    isActive: boolean;
    plan: {
      name: string;
    };
  } | null;
}

interface GroupedAppointments {
  [date: string]: Appointment[];
}

export default function AvailabilityPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scheduleId = searchParams.get('scheduleId');
  const { data: session } = useSession();
  const { toast } = useToast();
  
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [availabilityGrid, setAvailabilityGrid] = useState<{[key: string]: TimeSlot[]}>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasExistingAvailability, setHasExistingAvailability] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [groupedAppointments, setGroupedAppointments] = useState<GroupedAppointments>({});
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'finalized' | 'cancel' | 'no-show' | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [showCloseScheduleDialog, setShowCloseScheduleDialog] = useState(false);
  const [closingSchedule, setClosingSchedule] = useState(false);
  const [showAdminAppointmentModal, setShowAdminAppointmentModal] = useState(false);
  
  // New state for barber filter
  const [selectedBarberFilter, setSelectedBarberFilter] = useState<string>('all');
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());

  const isSlotInPast = (date: string, hour: number) => {
    const slotDate = parseISO(`${date}T${String(hour).padStart(2, '0')}:00:00`);
    return isBefore(slotDate, startOfHour(new Date()));
  };

  const canEditSlot = (date: string, hour: number) => {
    const isSuperAdmin = session?.user?.role === 'super';
    const isPast = isSlotInPast(date, hour);
    return isSuperAdmin || !isPast;
  };

  const isSlotBooked = (date: string, hour: number): boolean => {
    return bookedSlots.has(`${date}-${hour}`);
  };

  const initializeAvailabilityGrid = (startDate: Date, endDate: Date, availabilities: BarberAvailability[] = []) => {
    const grid: {[key: string]: TimeSlot[]} = {};
    let currentDate = startDate;
    
    while (currentDate <= endDate) {
      const dateKey = format(currentDate, 'yyyy-MM-dd');
      grid[dateKey] = [];
      
      for (let hour = 6; hour <= 19; hour++) {
        const isSelected = availabilities.some(availability => {
          const availDate = availability.availableDate;
          const startHour = parseInt(availability.startTime.split(':')[0]);
          return availDate === dateKey && startHour === hour;
        });
        
        grid[dateKey].push({
          hour,
          minute: 0,
          selected: isSelected,
          isPast: isSlotInPast(dateKey, hour),
          wasAvailable: isSelected
        });
      }
      
      currentDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
    }
    
    return grid;
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.accessToken || !scheduleId) return;

      try {
        const [barbersResponse, scheduleResponse, appointmentsResponse] = await Promise.all([
          axios.get('/barbers', {
            headers: { 'Authorization': `Bearer ${session.accessToken}` },
          }),
          axios.get(`/schedules/${scheduleId}`, {
            headers: { 'Authorization': `Bearer ${session.accessToken}` },
          }),
          axios.get(`/appointments/schedule/${scheduleId}`, {
            headers: { 'Authorization': `Bearer ${session.accessToken}` },
          })
        ]);

        setBarbers(barbersResponse.data);
        setSchedule(scheduleResponse.data);
        setAppointments(appointmentsResponse.data);
        
        const startDate = parseISO(scheduleResponse.data.startDate);
        const endDate = parseISO(scheduleResponse.data.endDate);
        
        const grid = initializeAvailabilityGrid(startDate, endDate);
        setAvailabilityGrid(grid);

        const dates = Object.keys(grid).sort();
        if (dates.length > 0) {
          setSelectedDate(dates[0]);
        }

        const grouped: GroupedAppointments = {};
        appointmentsResponse.data.forEach((appointment: Appointment) => {
          const date = appointment.availability.availableDate;
          if (!grouped[date]) {
            grouped[date] = [];
          }
          grouped[date].push(appointment);
        });

        Object.keys(grouped).forEach(date => {
          grouped[date].sort((a, b) => 
            a.availability.startTime.localeCompare(b.availability.startTime)
          );
        });

        setGroupedAppointments(grouped);

      } catch (error) {
        toast({
          title: "Error",
          description: "Error al cargar los datos",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [scheduleId, session?.accessToken, toast]);

  const fetchAppointmentsData = async () => {
    if (!scheduleId || !session?.accessToken) return;

    try {
      const appointmentsResponse = await axios.get(`/appointments/schedule/${scheduleId}`, {
        headers: { 'Authorization': `Bearer ${session.accessToken}` },
      });

      setAppointments(appointmentsResponse.data);

      const grouped: GroupedAppointments = {};
      appointmentsResponse.data.forEach((appointment: Appointment) => {
        const date = appointment.availability.availableDate;
        if (!grouped[date]) {
          grouped[date] = [];
        }
        grouped[date].push(appointment);
      });

      Object.keys(grouped).forEach(date => {
        grouped[date].sort((a, b) =>
            a.availability.startTime.localeCompare(b.availability.startTime)
        );
      });

      setGroupedAppointments(grouped);
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al recargar las citas",
        variant: "destructive",
      });
    }
  };

  const fetchScheduleAndAppointmentsData = async () => {
    if (!scheduleId || !session?.accessToken) return;

    try {
      const [scheduleResponse, appointmentsResponse] = await Promise.all([
        axios.get(`/schedules/${scheduleId}`, {
          headers: { 'Authorization': `Bearer ${session.accessToken}` },
        }),
        axios.get(`/appointments/schedule/${scheduleId}`, {
          headers: { 'Authorization': `Bearer ${session.accessToken}` },
        })
      ]);

      setSchedule(scheduleResponse.data);
      setAppointments(appointmentsResponse.data);

      const grouped: GroupedAppointments = {};
      appointmentsResponse.data.forEach((appointment: Appointment) => {
        const date = appointment.availability.availableDate;
        if (!grouped[date]) {
          grouped[date] = [];
        }
        grouped[date].push(appointment);
      });

      Object.keys(grouped).forEach(date => {
        grouped[date].sort((a, b) =>
            a.availability.startTime.localeCompare(b.availability.startTime)
        );
      });

      setGroupedAppointments(grouped);

      if (selectedBarber && scheduleResponse.data) {
        const barberAvailabilities = scheduleResponse.data.barberAvailabilities.filter(
            (availability: BarberAvailability) => availability.barber.id === selectedBarber
        );

        const startDate = parseISO(scheduleResponse.data.startDate);
        const endDate = parseISO(scheduleResponse.data.endDate);

        const grid = initializeAvailabilityGrid(startDate, endDate, barberAvailabilities);
        setAvailabilityGrid(grid);

        setHasExistingAvailability(barberAvailabilities.length > 0);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al recargar los datos de la agenda",
        variant: "destructive",
      });
    }
  };

  // Update booked slots when appointments or selected barber changes
  useEffect(() => {
    if (selectedBarber && appointments.length > 0) {
      const bookedSlotsSet = new Set<string>();
      
      appointments
        .filter(appointment => 
          appointment.barberId === selectedBarber && 
          appointment.status === 'Reservado'
        )
        .forEach(appointment => {
          const date = appointment.availability.availableDate;
          const hour = parseInt(appointment.availability.startTime.split(':')[0]);
          bookedSlotsSet.add(`${date}-${hour}`);
        });
      
      setBookedSlots(bookedSlotsSet);
    } else {
      setBookedSlots(new Set());
    }
  }, [selectedBarber, appointments]);

  useEffect(() => {
    if (selectedBarber && schedule) {
      const barberAvailabilities = schedule.barberAvailabilities.filter(
        (availability: BarberAvailability) => availability.barber.id === selectedBarber
      );
      
      const startDate = parseISO(schedule.startDate);
      const endDate = parseISO(schedule.endDate);
      
      const grid = initializeAvailabilityGrid(startDate, endDate, barberAvailabilities);
      setAvailabilityGrid(grid);
      
      setHasExistingAvailability(barberAvailabilities.length > 0);
    }
  }, [selectedBarber, schedule]);

  const toggleTimeSlot = (date: string, hour: number) => {
    if (!canEditSlot(date, hour)) {
      return;
    }

    setAvailabilityGrid(prev => ({
      ...prev,
      [date]: prev[date].map(slot => 
        slot.hour === hour ? { ...slot, selected: !slot.selected } : slot
      )
    }));
  };

  const handleSaveAvailability = async () => {
    if (!selectedBarber || !scheduleId || !session?.accessToken) return;

    setSaving(true);
    try {
      let availabilitiesToSend = [];

      if (hasExistingAvailability) {

        if (!schedule || !schedule.barberAvailabilities) {
          throw new Error('No se pudieron cargar las disponibilidades existentes');
        }

        const existingAvailabilities = schedule.barberAvailabilities.filter(
            (avail: any) => avail.barber.id === selectedBarber
        );

        const activeAppointments = appointments.filter(
            apt => apt.status === 'Reservado'
        );

        const availabilityIdsWithActiveCitas = new Set(
            activeAppointments.map(apt => apt.availability.id)
        );

        console.log(`Análisis de disponibilidades:
        - Existentes totales: ${existingAvailabilities.length}
        - Con citas activas: ${availabilityIdsWithActiveCitas.size}
        - Sin citas activas: ${existingAvailabilities.length - availabilityIdsWithActiveCitas.size}`);

        const finalAvailabilities = new Set<string>();

        existingAvailabilities.forEach((avail: any) => {
          if (availabilityIdsWithActiveCitas.has(avail.id)) {
            try {
              const availDate = typeof avail.availableDate === 'string'
                  ? avail.availableDate
                  : format(new Date(avail.availableDate), 'yyyy-MM-dd');
              const hour = parseInt(avail.startTime.split(':')[0]);

              finalAvailabilities.add(JSON.stringify({
                barberId: selectedBarber,
                availableDate: availDate,
                startTime: `${String(hour).padStart(2, '0')}:00:00`,
                endTime: `${String(hour + 1).padStart(2, '0')}:00:00`
              }));

              console.log(`Manteniendo (tiene citas): ${availDate} ${hour}:00`);
            } catch (error) {
              console.warn('Error procesando disponibilidad con citas:', avail, error);
            }
          }
        });

        existingAvailabilities.forEach((avail: any) => {
          if (!availabilityIdsWithActiveCitas.has(avail.id)) {
            try {
              const availDate = typeof avail.availableDate === 'string'
                  ? avail.availableDate
                  : format(new Date(avail.availableDate), 'yyyy-MM-dd');
              const hour = parseInt(avail.startTime.split(':')[0]);

              const isMarkedInGrid = availabilityGrid[availDate]?.find(
                  slot => slot.hour === hour && slot.selected
              );

              if (isMarkedInGrid) {
                finalAvailabilities.add(JSON.stringify({
                  barberId: selectedBarber,
                  availableDate: availDate,
                  startTime: `${String(hour).padStart(2, '0')}:00:00`,
                  endTime: `${String(hour + 1).padStart(2, '0')}:00:00`
                }));
                console.log(`Manteniendo (sin citas, marcada): ${availDate} ${hour}:00`);
              } else {
                console.log(`Eliminando (sin citas, desmarcada): ${availDate} ${hour}:00`);
              }
            } catch (error) {
              console.warn('Error procesando disponibilidad sin citas:', avail, error);
            }
          }
        });

        Object.entries(availabilityGrid).forEach(([date, slots]) => {
          slots.filter(slot => slot.selected && !slot.isPast).forEach(slot => {
            const availabilityKey = JSON.stringify({
              barberId: selectedBarber,
              availableDate: date,
              startTime: `${String(slot.hour).padStart(2, '0')}:00:00`,
              endTime: `${String(slot.hour + 1).padStart(2, '0')}:00:00`
            });

            if (!finalAvailabilities.has(availabilityKey)) {
              finalAvailabilities.add(availabilityKey);
              console.log(`Agregando nueva: ${date} ${slot.hour}:00`);
            }
          });
        });

        availabilitiesToSend = Array.from(finalAvailabilities).map(item => JSON.parse(item));

        console.log(`Actualizando disponibilidades:
        - Enviando al backend: ${availabilitiesToSend.length}
        - Con citas (obligatorias): ${availabilityIdsWithActiveCitas.size}
        - Nuevas/mantenidas: ${availabilitiesToSend.length - availabilityIdsWithActiveCitas.size}`);

      } else {
        availabilitiesToSend = Object.entries(availabilityGrid).flatMap(([date, slots]) =>
            slots.filter(slot => slot.selected && !slot.isPast).map(slot => ({
              barberId: selectedBarber,
              availableDate: date,
              startTime: `${String(slot.hour).padStart(2, '0')}:00:00`,
              endTime: `${String(slot.hour + 1).padStart(2, '0')}:00:00`
            }))
        );

        console.log(`Creando nuevas disponibilidades: ${availabilitiesToSend.length}`);
      }

      const payload = {
        scheduleId,
        barberAvailabilities: availabilitiesToSend
      };

      if (hasExistingAvailability) {
        await axios.patch(`/schedules/availability/${selectedBarber}`, payload, {
          headers: { 'Authorization': `Bearer ${session.accessToken}` },
        });
      } else {
        await axios.post('/schedules/availability', payload, {
          headers: { 'Authorization': `Bearer ${session.accessToken}` },
        });
      }

      toast({
        title: "Éxito",
        description: hasExistingAvailability ?
            "Disponibilidad actualizada correctamente" :
            "Disponibilidad guardada correctamente",
      });

      await fetchScheduleAndAppointmentsData();
      setSelectedBarber(null)
    } catch (error: any) {
      console.error('Error al guardar disponibilidades:', error.response?.data || error);

      toast({
        title: "Error",
        description: hasExistingAvailability ?
            (error.response?.data?.details?.[0] || error.message || "Error al actualizar la disponibilidad") :
            "Error al guardar la disponibilidad",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAppointmentClick = (appointment: Appointment) => {
    if (appointment.status === 'Reservado') {
      setSelectedAppointment(appointment);
      setShowStatusDialog(true);
    }
  };

  const handleActionSelect = (action: 'finalized' | 'cancel' | 'no-show') => {
    setSelectedAction(action);
    setShowConfirmDialog(true);
  };

  const handleStatusUpdate = async () => {
    if (!selectedAppointment || !session?.accessToken || !selectedAction) return;

    setUpdatingStatus(true);
    try {
      await axios.patch(
        `/appointments/${selectedAppointment.id}/${selectedAction}`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
          },
        }
      );

      toast({
        title: "Éxito",
        description: `Cita marcada como ${
          selectedAction === 'finalized' ? 'finalizada' : 
          selectedAction === 'no-show' ? 'no asistió' : 
          'cancelada'
        }`,
      });

      await fetchAppointmentsData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al actualizar el estado de la cita",
        variant: "destructive",
      });
    } finally {
      setUpdatingStatus(false);
      setShowConfirmDialog(false);
      setShowStatusDialog(false);
      setSelectedAppointment(null);
      setSelectedAction(null);
    }
  };

  const handleCloseSchedule = () => {
    setShowCloseScheduleDialog(true);
  };

  const handleConfirmCloseSchedule = async () => {
    if (!scheduleId || !session?.accessToken) return;

    setClosingSchedule(true);
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/schedules/${scheduleId}/close`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
          },
        }
      );
      
      toast({
        title: "Éxito",
        description: "La agenda ha sido cerrada correctamente",
      });

      router.push('/dashboard/schedules');
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al cerrar la agenda",
        variant: "destructive",
      });
    } finally {
      setClosingSchedule(false);
      setShowCloseScheduleDialog(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8 flex items-center justify-center">
        <BackButton />
        <p>Cargando...</p>
      </div>
    );
  }

  const dates = Object.keys(availabilityGrid).sort();

  const filteredAppointments = selectedBarberFilter === 'all'
    ? appointments 
    : appointments.filter(appointment => appointment.barberId === selectedBarberFilter);

  const totalAppointments = filteredAppointments.length;
  const completedAppointments = filteredAppointments.filter(apt => apt.status === 'Finalizado').length;
  const cancelledAppointments = filteredAppointments.filter(apt => apt.status === 'Cancelado' || apt.status === 'No asistió').length;
  const pendingAppointments = filteredAppointments.filter(apt => apt.status === 'Reservado').length;

  const filteredGroupedAppointments: GroupedAppointments = {};
  Object.keys(groupedAppointments).forEach(date => {
    const dateAppointments = selectedBarberFilter === 'all' 
      ? groupedAppointments[date] 
      : groupedAppointments[date].filter(appointment => appointment.barberId === selectedBarberFilter);
    
    if (dateAppointments.length > 0) {
      filteredGroupedAppointments[date] = dateAppointments;
    }
  });

  return (
    <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8">
      <BackButton />
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl font-bold">Configurar Disponibilidad</h1>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              className="bg-luxor-accent hover:bg-luxor-accent/90 text-white"
              onClick={() => setShowAdminAppointmentModal(true)}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Agendar Cita
            </Button>
            <Button
              variant="destructive"
              onClick={handleCloseSchedule}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Cerrar Agenda
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {barbers.map((barber) => (
            <Card 
              key={barber.id}
              className={`cursor-pointer transition-all ${
                selectedBarber === barber.id 
                  ? 'border-luxor-accent bg-luxor-accent/10' 
                  : 'border-gray-700 hover:border-luxor-accent/50'
              }`}
              onClick={() => setSelectedBarber(barber.id)}
            >
              <CardHeader>
                <CardTitle className="text-lg">
                  {barber.name} {barber.lastName}
                </CardTitle>
                <CardDescription>
                  Click para seleccionar
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {selectedBarber && (
          <>
            <div className="bg-[#121212] rounded-lg border border-gray-700 p-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {Object.entries(availabilityGrid).map(([date, slots]) => (
                  <div key={date} className="space-y-2">
                    <h3 className="font-semibold text-center mb-4">
                      {format(parseISO(date), 'EEEE d', { locale: es })}
                    </h3>
                    {slots.map((slot) => (
                      <div
                        key={`${date}-${slot.hour}`}
                        className={`p-2 text-center rounded transition-all ${
                          isSlotBooked(date, slot.hour)
                            ? 'bg-blue-600 text-white cursor-not-allowed border-2 border-blue-400'
                            : slot.isPast
                              ? session?.user?.role === 'super'
                                ? slot.selected
                                  ? 'bg-luxor-accent/70 text-white cursor-pointer border-2 border-yellow-400'
                                  : 'bg-gray-700 hover:bg-gray-600 cursor-pointer border border-yellow-400/50'
                                : slot.wasAvailable
                                  ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                  : 'bg-gray-900 text-gray-600 cursor-not-allowed'
                              : slot.selected
                                ? 'bg-luxor-accent text-white cursor-pointer'
                                : 'bg-gray-800 hover:bg-gray-700 cursor-pointer'
                        }`}
                        onClick={() => {
                          if (!isSlotBooked(date, slot.hour)) {
                            toggleTimeSlot(date, slot.hour);
                          }
                        }}
                      >
                        <span>{`${String(slot.hour).padStart(2, '0')}:00`}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-4 mb-8">
              {session?.user?.role === 'super' && (
                <div className="text-sm text-yellow-300 bg-yellow-900/20 px-3 py-2 rounded border border-yellow-700">
                  <span className="font-medium">Super Admin:</span> Puedes editar horarios pasados
                </div>
              )}
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard/schedules')}
              >
                Cancelar
              </Button>
              <Button
                className="bg-luxor-accent hover:bg-luxor-accent/90"
                onClick={handleSaveAvailability}
                disabled={saving}
              >
                {saving ? 'Guardando...' : hasExistingAvailability ? 'Actualizar Disponibilidad' : 'Guardar Disponibilidad'}
              </Button>
            </div>
          </>
        )}

        <div className="bg-[#121212] rounded-lg border border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-4">
            <Filter className="h-5 w-5 text-luxor-accent" />
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Filtrar métricas y citas por barbero
              </label>
              <Select value={selectedBarberFilter} onValueChange={setSelectedBarberFilter}>
                <SelectTrigger className="w-[280px] bg-[#1a1a1a] border-gray-700">
                  <SelectValue placeholder="Selecciona un barbero" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los barberos</SelectItem>
                  {barbers.map(barber => (
                    <SelectItem key={barber.id} value={barber.id}>
                      {barber.name} {barber.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-luxor-accent mb-2">Total Citas</p>
                <p className="text-3xl font-bold">{totalAppointments}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {selectedBarberFilter === 'all' ? 'Todos los barberos' : 
                    barbers.find(b => b.id === selectedBarberFilter)?.name + ' ' + 
                    barbers.find(b => b.id === selectedBarberFilter)?.lastName
                  }
                </p>
              </div>
              <div className="bg-blue-500/20 p-3 rounded-full">
                <Calendar className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </div>

          <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-luxor-accent mb-2">Completadas</p>
                <p className="text-3xl font-bold">{completedAppointments}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {totalAppointments > 0 ? `${Math.round((completedAppointments / totalAppointments) * 100)}%` : '0%'} del total
                </p>
              </div>
              <div className="bg-green-500/20 p-3 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </div>

          <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-luxor-accent mb-2">Pendientes</p>
                <p className="text-3xl font-bold">{pendingAppointments}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {totalAppointments > 0 ? `${Math.round((pendingAppointments / totalAppointments) * 100)}%` : '0%'} del total
                </p>
              </div>
              <div className="bg-yellow-500/20 p-3 rounded-full">
                <Calendar className="h-6 w-6 text-yellow-500" />
              </div>
            </div>
          </div>

          <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-luxor-accent mb-2">Canceladas</p>
                <p className="text-3xl font-bold">{cancelledAppointments}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {totalAppointments > 0 ? `${Math.round((cancelledAppointments / totalAppointments) * 100)}%` : '0%'} del total
                </p>
              </div>
              <div className="bg-red-500/20 p-3 rounded-full">
                <XCircle className="h-6 w-6 text-red-500" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#121212] rounded-lg border border-gray-700 p-6">
          <h2 className="text-xl font-bold mb-6">Citas Agendadas</h2>
          
          <div className="mb-6">
            <div className="flex items-center gap-4">
              <Calendar className="h-5 w-5 text-luxor-accent" />
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger className="w-[280px] bg-[#1a1a1a] border-gray-700">
                  <SelectValue placeholder="Selecciona una fecha" />
                </SelectTrigger>
                <SelectContent>
                  {dates.map(date => (
                    <SelectItem key={date} value={date}>
                      {format(parseISO(date), "EEEE d 'de' MMMM", { locale: es })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedDate && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hora</TableHead>
                  <TableHead>Barbero</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(filteredGroupedAppointments[selectedDate] || []).map(appointment => (
                  <TableRow 
                    key={appointment.id}
                    className={`${
                      appointment.status === 'Reservado' 
                        ? 'cursor-pointer hover:bg-gray-800/50' 
                        : ''
                    }`}
                    onClick={() => handleAppointmentClick(appointment)}
                  >
                    <TableCell>
                      {appointment.availability.startTime.substring(0, 5)}
                    </TableCell>
                    <TableCell>
                      {appointment.barber.name} {appointment.barber.lastName}
                    </TableCell>
                    <TableCell>
                      <div>
                        {appointment.user.info.name} {appointment.user.info.lastName}
                        {appointment.membership && (
                          <Badge
                            variant="default"
                            className="ml-2 bg-green-600 hover:bg-green-700 text-xs"
                          >
                            Miembro
                          </Badge>
                        )}
                        <p className="text-sm text-gray-400">{appointment.user.info.cellphone}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          appointment.status === 'Reservado' ? 'default' :
                          appointment.status === 'Finalizado' ? 'success' :
                          'destructive'
                        }
                      >
                        {appointment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {appointment.status === 'Reservado' && (
                        <div className="text-sm text-gray-400">
                          Click para actualizar estado
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {!filteredGroupedAppointments[selectedDate] && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      No hay citas agendadas para este día
                      {selectedBarberFilter !== 'all' && (
                        <span className="block text-sm text-gray-400 mt-1">
                          (Filtrado por: {barbers.find(b => b.id === selectedBarberFilter)?.name} {barbers.find(b => b.id === selectedBarberFilter)?.lastName})
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {scheduleId && (
          <AdminAppointmentModal
              isOpen={showAdminAppointmentModal}
              onClose={() => setShowAdminAppointmentModal(false)}
              scheduleId={scheduleId}
              onSuccess={fetchScheduleAndAppointmentsData}
          />
      )}

      <AlertDialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex justify-between items-start">
              <AlertDialogTitle>Actualizar Estado de la Cita</AlertDialogTitle>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setShowStatusDialog(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <AlertDialogDescription className="space-y-4">
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <p><strong>Cliente:</strong> {selectedAppointment?.user.info.name} {selectedAppointment?.user.info.lastName}</p>
                <p><strong>Barbero:</strong> {selectedAppointment?.barber.name} {selectedAppointment?.barber.lastName}</p>
                <p><strong>Fecha:</strong> {selectedAppointment && format(parseISO(selectedAppointment.availability.availableDate), "EEEE d 'de' MMMM", { locale: es })}</p>
                <p><strong>Hora:</strong> {selectedAppointment?.availability.startTime.substring(0, 5)}</p>
                
                {selectedAppointment?.membership ? (
                  <div className="mt-4">
                    <p><strong>Usos restantes en la membresía:</strong> {selectedAppointment.membership.remainingUsages}</p>
                  </div>
                ) : (
                  <div className="mt-4 p-3 bg-destructive/20 text-destructive rounded-lg">
                    <p className="font-semibold">¡Atención!</p>
                    <p>El cliente no tiene una membresía activa. Debe realizar el pago del servicio.</p>
                  </div>
                )}
              </div>
              
              <p className="text-center font-medium">¿Qué deseas hacer con esta cita?</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogAction
              onClick={() => handleActionSelect('no-show')}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              No Asistió
            </AlertDialogAction>
            <AlertDialogAction
              onClick={() => handleActionSelect('cancel')}
              className="bg-destructive hover:bg-destructive/90"
            >
              Cancelar Cita
            </AlertDialogAction>
            <AlertDialogAction
              onClick={() => handleActionSelect('finalized')}
              className="bg-luxor-accent hover:bg-luxor-accent/90"
            >
              Marcar como Finalizada
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex justify-between items-start">
              <AlertDialogTitle>Confirmar Acción</AlertDialogTitle>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setShowConfirmDialog(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <AlertDialogDescription>
              <p className="mb-4">¿Estás seguro de que deseas {
                selectedAction === 'finalized' ? 'marcar como finalizada' :
                selectedAction === 'no-show' ? 'marcar como no asistió' :
                'cancelar'
              } esta cita?</p>
              <p className="font-medium text-destructive">Esta acción no se puede deshacer.</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              className="bg-gray-500 hover:bg-gray-600"
              onClick={() => setShowConfirmDialog(false)}
            >
              No, Cancelar
            </AlertDialogAction>
            <AlertDialogAction
              onClick={handleStatusUpdate}
              className={
                selectedAction === 'finalized' ? 'bg-luxor-accent hover:bg-luxor-accent/90' :
                selectedAction === 'no-show' ? 'bg-yellow-600 hover:bg-yellow-700' :
                'bg-destructive hover:bg-destructive/90'
              }
              disabled={updatingStatus}
            >
              Sí, Continuar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showCloseScheduleDialog} onOpenChange={setShowCloseScheduleDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-red-500" />
              <AlertDialogTitle className="text-red-500">¿Cerrar Agenda?</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="space-y-4">
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="font-semibold text-red-800 dark:text-red-200 mb-2">⚠️ Advertencia Importante</p>
                <ul className="text-red-700 dark:text-red-300 space-y-1 text-sm">
                  <li>• Esta acción cerrará permanentemente la agenda</li>
                  <li>• Se recomienda hacer esto únicamente el último día de la agenda</li>
                  <li>• Una vez cerrada, no se podrán agendar más citas</li>
                  <li>• Esta acción NO es reversible</li>
                </ul>
              </div>
              
              <p className="text-center font-medium">
                ¿Estás seguro de que deseas cerrar esta agenda de forma permanente?
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              No, Mantener Abierta
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmCloseSchedule}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={closingSchedule}
            >
              {closingSchedule ? 'Cerrando...' : 'Sí, Cerrar Agenda'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}