'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, UserCheck, UserX, Calendar, Search, ArrowLeft, Check, UserPlus } from 'lucide-react';
import { format, parseISO, isBefore, startOfHour } from 'date-fns';
import { es } from 'date-fns/locale';
import axios from 'axios';
import RegisterForm from '@/components/forms/RegisterForm';

interface User {
  id: string;
  email: string;
  info: {
    name: string;
    lastName: string;
    cellphone?: string;
  };
  memberships?: Array<{
    id: string;
    isActive: boolean;
    endDate: string;
    remainingUsages: number;
    plan?: {
      name: string;
    };
  }>;
}

interface Barber {
  id: string;
  name: string;
  lastName: string;
  description: string;
}

interface TimeSlot {
  time: string;
  slots: {
    [date: string]: {
      id: string;
      isAvailable: boolean;
      isPast: boolean;
    };
  };
}

interface AdminAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheduleId: string;
  onSuccess?: () => void;
}

const AdminAppointmentModal: React.FC<AdminAppointmentModalProps> = ({
isOpen,
onClose,
scheduleId,
onSuccess
}) => {

  const { data: session } = useSession();
  const { toast } = useToast();

  const [membershipFilter, setMembershipFilter] = useState<'with' | 'without' | ''>('');
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [dates, setDates] = useState<string[]>([]);
  const [selectedAvailability, setSelectedAvailability] = useState<{id: string, date: string, time: string} | null>(null);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      resetModal();
    }
  }, [isOpen]);

  const resetModal = () => {
    setCurrentStep(1);
    setMembershipFilter('');
    setUsers([]);
    setFilteredUsers([]);
    setSearchTerm('');
    setSelectedUser(null);
    setBarbers([]);
    setSelectedBarber(null);
    setTimeSlots([]);
    setDates([]);
    setSelectedAvailability(null);
    setShowRegisterForm(false);
  };

  const isDateTimePast = (date: string, time: string): boolean => {
    try {
      const appointmentDateTime = parseISO(`${date}T${time}`);
      return isBefore(appointmentDateTime, new Date());
    } catch (error) {
      console.error('Error validating date/time:', error);
      return true;
    }
  };

  const fetchUsers = async (type: 'with' | 'without') => {
    if (!session?.accessToken) return;

    setLoading(true);
    try {
      console.log('Fetching users with type:', type);

      const endpoint = type === 'with'
          ? '/users/clients/with-any-membership'
          : '/users/clients/without-any-membership';

      const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );

      console.log('Users fetched:', response.data);
      setUsers(response.data);
      setFilteredUsers(response.data);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Error al cargar los usuarios",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchBarbers = async () => {
    if (!session?.accessToken) return;

    setLoading(true);
    try {
      console.log('Fetching barbers...');

      const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/barbers`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );

      console.log('Barbers fetched:', response.data);
      setBarbers(response.data);
    } catch (error: any) {
      console.error('Error fetching barbers:', error);
      toast({
        title: "Error",
        description: "Error al cargar los barberos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTimeSlots = async () => {
    if (!session?.accessToken || !selectedBarber) return;

    setLoading(true);
    try {
      console.log('Fetching time slots for barber:', selectedBarber.id);

      const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/schedules/barber-availability/${selectedBarber.id}`,
          {
            headers: { 'Authorization': `Bearer ${session.accessToken}` },
          }
      );

      console.log('Raw availability data:', response.data);

      if (!response.data || response.data.length === 0) {
        console.log('No availability found for this barber');
        setTimeSlots([]);
        setDates([]);
        return;
      }

      const allDates = new Set<string>();
      const allTimeSlots: TimeSlot[] = [];

      response.data.forEach((curr: any) => {
        allDates.add(curr.availableDate);

        const time = curr.startTime.substring(0, 5);
        const isPast = isDateTimePast(curr.availableDate, curr.startTime);
        const isSuperAdmin = session?.user?.role === 'super';
        const isAvailable = !curr.isBooked && (isSuperAdmin || !isPast);

        const existingSlot = allTimeSlots.find(slot => slot.time === time);

        if (existingSlot) {
          existingSlot.slots[curr.availableDate] = {
            id: curr.id,
            isAvailable: isAvailable,
            isPast: isPast
          };
        } else {
          const newSlot: TimeSlot = {
            time,
            slots: {
              [curr.availableDate]: {
                id: curr.id,
                isAvailable: isAvailable,
                isPast: isPast
              }
            }
          };
          allTimeSlots.push(newSlot);
        }
      });

      allTimeSlots.sort((a, b) => a.time.localeCompare(b.time));
      setTimeSlots(allTimeSlots);
      setDates(Array.from(allDates).sort());

      console.log('Final time slots:', allTimeSlots);
      console.log('Final dates:', Array.from(allDates).sort());

    } catch (error: any) {
      console.error('Error fetching time slots:', error);
      toast({
        title: "Error",
        description: `Error al cargar los horarios disponibles: ${error?.response?.data?.message || error?.message || 'Error desconocido'}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const filtered = users.filter(user =>
        `${user.info?.name || ''} ${user.info?.lastName || ''}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  useEffect(() => {
    if (selectedBarber && currentStep === 3) {
      console.log('useEffect disparado por cambio de selectedBarber:', selectedBarber.id);
      fetchTimeSlots();
    }
  }, [selectedBarber, currentStep]);

  const handleMembershipFilterChange = (value: string) => {
    console.log('Cambiando filtro de membresía:', value);
    setMembershipFilter(value as 'with' | 'without');
    setSelectedUser(null);
    setUsers([]);

    if (value === 'with' || value === 'without') {
      fetchUsers(value);
    }
  };

  const handleUserSelect = (user: User) => {
    console.log('Usuario seleccionado:', user);
    setSelectedUser(user);
    setCurrentStep(2);
    fetchBarbers();
  };

  const handleBarberSelect = (barber: Barber) => {
    console.log('=== SELECCIONANDO BARBERO ===');
    console.log('Barbero seleccionado:', barber);

    setSelectedBarber(barber);
    setCurrentStep(3);

    console.log('Estado actualizado, el useEffect debería disparar fetchTimeSlots');
  };

  const handleTimeSelect = (availabilityId: string, date: string, time: string) => {
    console.log('Horario seleccionado:', { availabilityId, date, time });
    setSelectedAvailability({
      id: availabilityId,
      date: date,
      time: time
    });
    setCurrentStep(4);
  };

  const handleBookAppointment = async () => {
    if (!session?.accessToken || !selectedUser || !selectedBarber || !selectedAvailability) return;

    setBooking(true);
    try {
      console.log('Creando cita con datos:', {
        userId: selectedUser.id,
        barberId: selectedBarber.id,
        availabilityId: selectedAvailability.id,
        membershipId: getActiveMembership(selectedUser)?.id || null
      });

      const activeMembership = getActiveMembership(selectedUser);

      const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/appointments`,
          {
            userId: selectedUser.id,
            barberId: selectedBarber.id,
            availabilityId: selectedAvailability.id,
            membershipId: activeMembership?.id || null
          },
          {
            headers: { 'Authorization': `Bearer ${session.accessToken}` },
          }
      );

      console.log('Cita creada exitosamente:', response.data);

      toast({
        title: "¡Éxito!",
        description: "La cita ha sido agendada correctamente",
      });

      onClose();
      if (onSuccess) {
        await onSuccess();
      }
    } catch (error: any) {
      console.error('Error creando cita:', error);

      toast({
        title: "Error",
        description: error?.response?.data?.message || error?.response?.data?.details?.[0] || error?.message || "No se pudo agendar la cita",
        variant: "destructive",
      });
    } finally {
      setBooking(false);
    }
  };

  const getActiveMembership = (user: User) => {
    return user.memberships?.find(m => m.isActive);
  };

  const renderStepIndicator = () => (
      <div className="flex items-center justify-center mb-6">
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                    currentStep >= step
                        ? 'bg-luxor-accent text-white'
                        : 'bg-gray-600 text-gray-400'
                }`}>
                  {step}
                </div>
                {step < 4 && (
                    <div className={`h-px w-6 ${
                        currentStep > step
                            ? 'bg-luxor-accent'
                            : 'bg-gray-600'
                    }`} />
                )}
              </div>
          ))}
        </div>
      </div>
  );

  return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-[#121212] border border-gray-700">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Calendar className="h-5 w-5 text-luxor-accent" />
              Agendar Cita para Cliente
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {currentStep === 1 && "Selecciona el tipo de cliente"}
              {currentStep === 2 && "Selecciona el barbero"}
              {currentStep === 3 && "Selecciona fecha y hora"}
              {currentStep === 4 && "Confirma los detalles de la cita"}
            </DialogDescription>
          </DialogHeader>

          {renderStepIndicator()}

          <div className="space-y-6">
            {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="membership-filter" className="text-white">
                      ¿El cliente tiene membresía?
                    </Label>
                    <Select value={membershipFilter} onValueChange={handleMembershipFilterChange}>
                      <SelectTrigger className="bg-[#080808] border-gray-700 text-white">
                        <SelectValue placeholder="Selecciona filtro" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="with">Con membresía</SelectItem>
                        <SelectItem value="without">Sin membresía</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="p-4 bg-[#1a1a1a] rounded-lg border border-gray-600">
                    <div className="text-center space-y-3">
                      <p className="text-gray-300">¿Cliente no registrado?</p>

                      {!showRegisterForm ? (
                          <Button
                              type="button"
                              variant="outline"
                              className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
                              onClick={() => setShowRegisterForm(true)}
                          >
                            <UserPlus className="h-4 w-4 mr-2" />
                            Registrar
                          </Button>
                      ) : (
                          <div className="space-y-4">
                            <div className="text-left">
                              <h3 className="text-lg font-semibold text-white mb-4">Registrar Nuevo Cliente</h3>
                              <RegisterForm
                                  type="client"
                                  onSuccess={() => {
                                    if (membershipFilter === 'with' || membershipFilter === 'without') {
                                      fetchUsers(membershipFilter);
                                    }

                                    setShowRegisterForm(false);

                                    toast({
                                      title: "Cliente registrado",
                                      description: "Cliente registrado exitosamente",
                                    });
                                  }}
                                  onError={(error) => {
                                    toast({
                                      title: "Error",
                                      description: error,
                                      variant: "destructive",
                                    });
                                  }}
                              />
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                className="text-gray-400 hover:text-white"
                                onClick={() => setShowRegisterForm(false)}
                            >
                              Cancelar Registro
                            </Button>
                          </div>
                      )}
                    </div>
                  </div>

                  {membershipFilter && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Buscar cliente por nombre o email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 bg-[#080808] border-gray-700 text-white placeholder:text-gray-500"
                            />
                          </div>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center p-4">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-luxor-accent"></div>
                            </div>
                        ) : filteredUsers.length > 0 ? (
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                              {filteredUsers.map((user) => {
                                const activeMembership = getActiveMembership(user);
                                return (
                                    <Card
                                        key={user.id}
                                        className="cursor-pointer hover:bg-gray-800 border-gray-700 bg-[#080808] transition-colors"
                                        onClick={() => handleUserSelect(user)}
                                    >
                                      <CardContent className="p-4">
                                        <div className="flex justify-between items-start">
                                          <div className="flex-1">
                                            <div className="font-medium text-white">
                                              {user.info.name} {user.info.lastName}
                                            </div>
                                            <div className="text-sm text-gray-400">
                                              {user.email || 'Sin email'}
                                              {user.info.cellphone && ` • ${user.info.cellphone}`}
                                            </div>
                                            {activeMembership && (
                                                <div className="text-xs text-green-400 mt-1">
                                                  {activeMembership.plan?.name || 'Plan no disponible'} • {activeMembership.remainingUsages} usos restantes
                                                </div>
                                            )}
                                          </div>
                                          <Badge
                                              variant="secondary"
                                              className={membershipFilter === 'with'
                                                  ? 'bg-green-900/50 text-green-300 border-green-700'
                                                  : 'bg-orange-900/50 text-orange-300 border-orange-700'
                                              }
                                          >
                                            {membershipFilter === 'with' ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                                          </Badge>
                                        </div>
                                      </CardContent>
                                    </Card>
                                );
                              })}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                              <Users className="h-12 w-12 text-gray-600 mx-auto mb-2" />
                              <p className="text-gray-400">
                                {searchTerm
                                    ? 'No se encontraron clientes con ese criterio'
                                    : `No hay clientes ${membershipFilter === 'with' ? 'con' : 'sin'} membresía`}
                              </p>
                            </div>
                        )}
                      </div>
                  )}
                </div>
            )}

            {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="p-4 bg-[#080808] rounded-lg border border-gray-700">
                    <h3 className="font-semibold mb-2 text-white">Cliente seleccionado:</h3>
                    <p className="text-gray-300">{selectedUser?.info.name} {selectedUser?.info.lastName}</p>
                    <p className="text-sm text-gray-400">{selectedUser?.email || 'Sin email'}</p>
                  </div>

                  {loading ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxor-accent mx-auto"></div>
                        <p className="text-gray-400 mt-2">Cargando barberos...</p>
                      </div>
                  ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {barbers.map((barber) => (
                            <Card
                                key={barber.id}
                                className={`cursor-pointer transition-all border ${
                                    selectedBarber?.id === barber.id
                                        ? 'border-luxor-accent bg-luxor-accent/10'
                                        : 'border-gray-700 bg-[#080808] hover:border-gray-600'
                                }`}
                                onClick={() => handleBarberSelect(barber)}
                            >
                              <CardContent className="p-4">
                                <h3 className="font-semibold text-white">{barber.name} {barber.lastName}</h3>
                                <p className="text-sm text-gray-400 mt-1">{barber.description}</p>
                                {selectedBarber?.id === barber.id && (
                                    <div className="mt-2">
                                      <Badge className="bg-luxor-accent">Seleccionado</Badge>
                                    </div>
                                )}
                              </CardContent>
                            </Card>
                        ))}
                      </div>
                  )}

                  <Button
                      variant="outline"
                      onClick={() => setCurrentStep(1)}
                      className="w-full bg-[#080808] border-gray-700 text-white hover:bg-gray-800"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Volver a selección de cliente
                  </Button>
                </div>
            )}

            {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="p-4 bg-[#080808] rounded-lg border border-gray-700">
                    <h3 className="font-semibold mb-2 text-white">Detalles seleccionados:</h3>
                    <p className="text-gray-300">Cliente: {selectedUser?.info.name} {selectedUser?.info.lastName}</p>
                    <p className="text-gray-300">Barbero: {selectedBarber?.name} {selectedBarber?.lastName}</p>
                  </div>

                  {loading ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxor-accent mx-auto"></div>
                        <p className="text-gray-400 mt-2">Cargando horarios disponibles...</p>
                      </div>
                  ) : timeSlots.length > 0 ? (
                      <ScrollArea className="h-96">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-24">Hora</TableHead>
                              {dates.map((date) => (
                                  <TableHead key={date} className="text-center min-w-32">
                                    {format(parseISO(date), "EEE dd/MM", { locale: es })}
                                  </TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {timeSlots.map((slot) => (
                                <TableRow key={slot.time}>
                                  <TableCell className="font-medium">{slot.time}</TableCell>
                                  {dates.map((date) => (
                                      <TableCell key={date} className="text-center">
                                        {slot.slots[date] ? (
                                            <Button
                                                size="sm"
                                                variant={
                                                  selectedAvailability?.date === date && selectedAvailability?.time === slot.time
                                                      ? "default"
                                                      : slot.slots[date].isAvailable || (session?.user?.role === 'super' && !slot.slots[date].isPast)
                                                          ? "outline"
                                                          : "secondary"
                                                }
                                                disabled={
                                                    slot.slots[date].isPast && session?.user?.role !== 'super' || booking
                                                }
                                                onClick={() => {
                                                  if (session?.user?.role === 'super' || slot.slots[date].isAvailable) {
                                                    handleTimeSelect(slot.slots[date].id, date, slot.time);
                                                  }
                                                }}
                                            >
                                              {slot.slots[date].isPast && session?.user?.role !== 'super'
                                                  ? 'Pasado'
                                                  : slot.slots[date].isAvailable
                                                      ? slot.time
                                                      : 'Ocupado'
                                              }
                                            </Button>
                                        ) : (
                                            <span className="text-gray-500">-</span>
                                        )}
                                      </TableCell>
                                  ))}
                                </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </ScrollArea>
                  ) : (
                      <div className="text-center py-8">
                        <Calendar className="h-12 w-12 text-gray-600 mx-auto mb-2" />
                        <p className="text-gray-400">No hay horarios disponibles para este barbero</p>
                      </div>
                  )}

                  <Button
                      variant="outline"
                      onClick={() => setCurrentStep(2)}
                      className="w-full bg-[#080808] border-gray-700 text-white hover:bg-gray-800"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Volver a selección de barbero
                  </Button>
                </div>
            )}

            {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="p-4 bg-[#080808] rounded-lg border border-gray-700">
                    <h3 className="font-semibold mb-3 text-white">Confirmar detalles de la cita:</h3>
                    <div className="space-y-2 text-sm text-gray-300">
                      <div><strong>Cliente:</strong> {selectedUser?.info.name} {selectedUser?.info.lastName}</div>
                      <div><strong>Email:</strong> {selectedUser?.email || 'Sin email'}</div>
                      <div><strong>Barbero:</strong> {selectedBarber?.name} {selectedBarber?.lastName}</div>
                      <div><strong>Fecha:</strong> {selectedAvailability && format(parseISO(selectedAvailability.date), "EEEE d 'de' MMMM", { locale: es })}</div>
                      <div><strong>Hora:</strong> {selectedAvailability?.time}</div>

                      {(() => {
                        const activeMembership = selectedUser && getActiveMembership(selectedUser);
                        return activeMembership ? (
                            <div className="mt-3 p-2 bg-green-900/20 rounded border border-green-700">
                              <div className="text-green-300 text-xs">
                                <div><strong>Membresía:</strong> {activeMembership.plan?.name || 'Plan no disponible'}</div>
                                <div><strong>Usos restantes:</strong> {activeMembership.remainingUsages}</div>
                              </div>
                            </div>
                        ) : (
                            <div className="mt-3 p-2 bg-orange-900/20 rounded border border-orange-700">
                              <div className="text-orange-300 text-xs">
                                <strong>Nota:</strong> Cita sin membresía activa
                              </div>
                            </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                        variant="outline"
                        onClick={() => setCurrentStep(3)}
                        className="flex-1 bg-[#080808] border-gray-700 text-white hover:bg-gray-800"
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Volver
                    </Button>
                    <Button
                        onClick={handleBookAppointment}
                        disabled={booking}
                        className="flex-1 bg-luxor-accent hover:bg-luxor-accent/90 text-white"
                    >
                      {booking ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                          <Check className="h-4 w-4 mr-2" />
                      )}
                      {booking ? 'Agendando...' : 'Confirmar Cita'}
                    </Button>
                  </div>
                </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
  );
};

export default AdminAppointmentModal;