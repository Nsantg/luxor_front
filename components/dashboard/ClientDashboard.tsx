'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Calendar, User, Store, Handshake, CreditCard } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import axios, { AxiosError } from 'axios';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import BarberAvailabilityModal from '@/components/modals/BarberAvailabilityModal';
import ConveniosDashboard from './ConveniosDashboard';
import MembershipExpiredAlert from '@/components/dashboard/MembershipExpiredAlert';

interface Barber {
  id: string;
  name: string;
  lastName: string;
  description: string;
  imageUrl: string | null;
}

interface Membership {
  id: string;
  startDate: string;
  endDate: string;
  maxUsages: number;
  remainingUsages: number;
  isActive: boolean;
  isCurrent: boolean;
  plan: {
    name: string;
    description: string[];
    paymentLink?: string | null;
  };
}

interface Appointment {
  id: string;
  status: string;
  barber: {
    name: string;
    lastName: string;
    imageUrl: string | null;
  };
  availability: {
    availableDate: string;
    startTime: string;
    endTime: string;
    isBooked: boolean;
  };
}

export default function ClientDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [isBarberAvailabilityModalOpen, setIsBarberAvailabilityModalOpen] = useState(false);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [membershipForPayment, setMembershipForPayment] = useState<Membership | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [showConvenios, setShowConvenios] = useState(false);

  useEffect(() => {
    const fetchBarbers = async () => {
      if (!session?.accessToken) return;

      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/barbers`, {
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
          },
        });
        setBarbers(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar los barberos",
          variant: "destructive",
        });
      }
    };

    fetchBarbers();
  }, [session?.accessToken, toast]);

  useEffect(() => {
    const fetchMembership = async () => {
      if (!session?.accessToken || !session?.user?.id) return;

      try {
        // Primero intentamos obtener la membresía activa
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/memberships/user/${session.user.id}/current`, {
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
          },
        });

        if (response.data) {
          setMembership(response.data);
          setMembershipForPayment(response.data);
        }
      } catch (error) {
        if (error instanceof AxiosError && error.response?.status === 404) {
          setMembership(null);
        } else {
          toast({
            title: "Error",
            description: "No se pudo cargar la información de la membresía",
            variant: "destructive",
          });
        }
      }

      try {
        const paymentResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/memberships/user/${session.user.id}/current-for-payment`, {
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
          },
        });

        if (paymentResponse.data) {
          setMembershipForPayment(paymentResponse.data);
        } else {
          setMembershipForPayment(null);
        }
      } catch (paymentError) {
        // Si no hay membresía vigente para pago, no mostramos error
        setMembershipForPayment(null);
      }
    };

    fetchMembership();
  }, [session?.accessToken, session?.user?.id, toast]);

  const fetchAppointments = async () => {
    if (!session?.accessToken || !session?.user?.id) return;

    setLoadingAppointments(true);
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/appointments/user/${session.user.id}`, {
        headers: {
          'Authorization': `Bearer ${session.accessToken}`,
        },
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las citas",
        variant: "destructive",
      });
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [session?.accessToken, session?.user?.id, toast]);

  const handleBarberSelect = (barber: Barber) => {
    setSelectedBarber(barber);
    setIsBarberAvailabilityModalOpen(true);
  };

  if (showConvenios) {
    return (
        <ConveniosDashboard
            onBack={() => setShowConvenios(false)}
        />
    );
  }

  return (
      <div className="space-y-6">
        <MembershipExpiredAlert membership={membershipForPayment} />

        {membership && membership.isActive && (
            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold">Mi Membresía</h2>
                </div>
                <div className="bg-luxor-accent/20 p-2 rounded-full">
                  <CreditCard className="h-5 w-5 text-luxor-accent" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-4 sm:gap-6">
                  <div className="flex-1">
                    <p className="text-gray-400 mb-1 text-sm">Plan</p>
                    <p className="text-lg sm:text-xl font-semibold">{membership.plan.name}</p>
                    <Badge variant={membership.isActive ? "success" : "destructive"} className="mt-2">
                      {membership.isActive ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-400 mb-1 text-sm">Estado</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg sm:text-xl font-semibold">{membership.remainingUsages}</span>
                      <span className="text-gray-400 text-sm">de</span>
                      <span className="text-lg sm:text-xl font-semibold">{membership.maxUsages}</span>
                      <span className="text-gray-400 text-sm">servicios disponibles</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:justify-between gap-4 sm:gap-6">
                  <div className="flex-1">
                    <p className="text-gray-400 mb-1 text-sm">Fecha de Inicio</p>
                    <p className="text-sm sm:text-base break-words">
                      {format(parseISO(membership.startDate), 'PPPP', { locale: es })}
                    </p>
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-400 mb-1 text-sm">Fecha de Vencimiento</p>
                    <p className="text-sm sm:text-base break-words">
                      {format(parseISO(membership.endDate), 'PPPP', { locale: es })}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-gray-400 mb-2 text-sm">Beneficios</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-300 text-sm">
                    {membership.plan.description.map((benefit, index) => (
                        <li key={index} className="break-words">{benefit}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
        )}

        {!membership && (
            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Mi Membresía</h2>
                <div className="bg-gray-500/20 p-2 rounded-full">
                  <CreditCard className="h-5 w-5 text-gray-500" />
                </div>
              </div>
              <div className="text-center py-8">
                <CreditCard className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Sin Membresía Activa</h3>
                <p className="text-gray-400 mb-4">
                  Actualmente no tienes una membresía activa. Contacta con nuestro equipo para adquirir una.
                </p>
                <p className="text-sm text-gray-500">
                  Con una membresía activa podrás agendar citas y acceder a beneficios exclusivos.
                </p>
              </div>
            </div>
        )}

        {membership && membership.isActive && (
            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Beneficios y Convenios</h2>
                <div className="bg-green-500/20 p-2 rounded-full">
                  <Handshake className="h-5 w-5 text-green-500" />
                </div>
              </div>
              <p className="text-gray-400 mb-4">
                Como miembro activo, tienes acceso exclusivo a descuentos y beneficios en nuestros comercios aliados.
              </p>
              <Button
                  onClick={() => setShowConvenios(true)}
                  className="bg-luxor-accent hover:bg-luxor-accent/90"
              >
                <Store className="h-4 w-4 mr-2" />
                Ver Convenios Disponibles
              </Button>
            </div>
        )}

        {membership && membership.isActive && (
            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Nuestros Barberos</h2>
                <div className="bg-luxor-accent/20 p-2 rounded-full">
                  <User className="h-5 w-5 text-luxor-accent" />
                </div>
              </div>
              <p className="text-gray-400 mb-4">
                Selecciona tu barbero preferido para agendar una cita.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {barbers.map((barber) => (
                    <div
                        key={barber.id}
                        className="bg-[#1a1a1a] p-4 rounded-lg border border-gray-600 hover:border-luxor-accent transition-colors cursor-pointer"
                        onClick={() => handleBarberSelect(barber)}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-700">
                          {barber.imageUrl ? (
                              <Image
                                  src={barber.imageUrl}
                                  alt={`${barber.name} ${barber.lastName}`}
                                  fill
                                  className="object-cover"
                              />
                          ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <User className="h-6 w-6 text-gray-400" />
                              </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">
                            {barber.name} {barber.lastName}
                          </h3>
                          <p className="text-sm text-gray-400 line-clamp-2">
                            {barber.description}
                          </p>
                        </div>
                      </div>
                    </div>
                ))}
              </div>
            </div>
        )}

        {membership && membership.isActive && (
            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Mis Citas</h2>
                <div className="bg-blue-500/20 p-2 rounded-full">
                  <Calendar className="h-5 w-5 text-blue-500" />
                </div>
              </div>

              {loadingAppointments ? (
                  <div className="flex justify-center items-center py-8">
                    <p>Cargando citas...</p>
                  </div>
              ) : appointments.length > 0 ? (
                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                        <div
                            key={appointment.id}
                            className="bg-[#1a1a1a] p-4 rounded-lg border border-gray-600"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-semibold">
                                {appointment.barber.name} {appointment.barber.lastName}
                              </h3>
                              <p className="text-sm text-gray-400">
                                {format(parseISO(appointment.availability.availableDate), 'PPPP', { locale: es })}
                              </p>
                              <p className="text-sm text-gray-400">
                                {appointment.availability.startTime.substring(0, 5)} - {appointment.availability.endTime.substring(0, 5)}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <Badge variant={
                                appointment.status === 'Reservado' ? 'default' :
                                    appointment.status === 'Finalizado' ? 'success' :
                                        'destructive'
                              }>
                                {appointment.status}
                              </Badge>
                            </div>
                          </div>
                        </div>
                    ))}
                  </div>
              ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No tienes citas agendadas</h3>
                    <p className="text-gray-400">
                      Selecciona un barbero para agendar tu primera cita.
                    </p>
                  </div>
              )}
            </div>
        )}

        <BarberAvailabilityModal
            isOpen={isBarberAvailabilityModalOpen}
            onClose={() => {
              setIsBarberAvailabilityModalOpen(false);
              fetchAppointments();
            }}
            barberId={selectedBarber?.id || ''}
            barberName={selectedBarber ? `${selectedBarber.name} ${selectedBarber.lastName}` : ''}
        />
      </div>
  );
}
