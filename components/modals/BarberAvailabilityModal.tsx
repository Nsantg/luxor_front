'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { format, parseISO, isBefore } from 'date-fns';
import { es } from 'date-fns/locale';
import { toZonedTime } from 'date-fns-tz';
import axios from '@/lib/axios';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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

interface TimeSlot {
  time: string;
  slots: {
    [date: string]: {
      id: string;
      isAvailable: boolean;
      isPast?: boolean;
    };
  };
}

interface ConfirmationDetails {
  availabilityId: string;
  date: string;
  time: string;
}

interface BarberAvailabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  barberId: string;
  barberName: string;
}

const isDateTimePast = (date: string, time: string): boolean => {
  try {
    const appointmentDateTime = parseISO(`${date}T${time}`);

    const currentDateTime = toZonedTime(new Date(), 'America/Bogota');

    return isBefore(appointmentDateTime, currentDateTime);
  } catch (error) {
    console.error('Error validating date/time:', error);
    return true;
  }
};

const BarberAvailabilityModal: React.FC<BarberAvailabilityModalProps> = ({
isOpen,
onClose,
barberId,
barberName
}) => {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [dates, setDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationDetails, setConfirmationDetails] = useState<ConfirmationDetails | null>(null);
  const [activeMembership, setActiveMembership] = useState<any>(null);

  useEffect(() => {
    const fetchAvailability = async () => {
      if (!session?.accessToken || !isOpen || !barberId) return;

      try {
        const schedulesResponse = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/schedules`,
            {
              headers: {
                'Authorization': `Bearer ${session.accessToken}`,
              },
            }
        );

        let allBarberAvailabilities: BarberAvailability[] = [];

        for (const schedule of schedulesResponse.data) {
          if (schedule.isActive) {
            const scheduleResponse = await axios.get<Schedule>(
                `${process.env.NEXT_PUBLIC_API_URL}/schedules/${schedule.id}`,
                {
                  headers: {
                    'Authorization': `Bearer ${session.accessToken}`,
                  },
                }
            );

            const barberAvails = scheduleResponse.data.barberAvailabilities.filter(
                availability => availability.barber.id === barberId
            );

            if (barberAvails.length > 0) {
              allBarberAvailabilities = allBarberAvailabilities.concat(barberAvails);
            }
          }
        }

        console.log(`Total disponibilidades encontradas: ${allBarberAvailabilities.length}`);
        console.log(`Agendas activas procesadas: ${schedulesResponse.data.filter((s: any) => s.isActive).length}`);

        const uniqueDates = Array.from(new Set(allBarberAvailabilities.map(item => item.availableDate))).sort();
        setDates(uniqueDates);

        const allTimeSlots = allBarberAvailabilities.reduce((acc: TimeSlot[], curr) => {
          const time = curr.startTime.substring(0, 5);
          const existingSlot = acc.find(slot => slot.time === time);

          const isPast = isDateTimePast(curr.availableDate, curr.startTime);
          const isAvailable = !curr.isBooked && !isPast;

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
            acc.push(newSlot);
          }

          return acc;
        }, []);

        allTimeSlots.sort((a, b) => a.time.localeCompare(b.time));
        setTimeSlots(allTimeSlots);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudo cargar la disponibilidad",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    const fetchMembership = async () => {
      if (!session?.accessToken || !session?.user?.id) return;

      try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/memberships/user/${session.user.id}`,
            {
              headers: {
                'Authorization': `Bearer ${session.accessToken}`,
              },
            }
        );

        const active = response.data.find((m: any) => m.isActive);
        setActiveMembership(active);
      } catch (error) {
        console.error('Error fetching membership:', error);
      }
    };

    if (isOpen) {
      fetchAvailability();
      fetchMembership();
    }
  }, [isOpen, barberId, session?.accessToken, session?.user?.id, toast]);

  const handleTimeSelect = (availabilityId: string, date: string, time: string) => {
    setConfirmationDetails({ availabilityId, date, time });
    setShowConfirmation(true);
  };

  const handleConfirmBooking = async () => {
    if (!session?.accessToken || !session?.user?.id || !confirmationDetails) return;

    setBooking(true);
    try {
      await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/appointments`,
          {
            userId: session.user.id,
            barberId: barberId,
            availabilityId: confirmationDetails.availabilityId,
            membershipId: activeMembership?.id || null
          },
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );

      toast({
        title: "¡Éxito!",
        description: "Tu cita ha sido agendada correctamente",
      });

      setShowConfirmation(false);
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "No se pudo agendar la cita",
        variant: "destructive",
      });
    } finally {
      setBooking(false);
    }
  };

  return (
      <>
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[900px]">
            <DialogHeader>
              <DialogTitle>Disponibilidad de {barberName}</DialogTitle>
            </DialogHeader>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                  <p>Cargando disponibilidad...</p>
                </div>
            ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-24">Hora</TableHead>
                        {dates.map(date => (
                            <TableHead key={date} className="text-center">
                              {format(parseISO(date), 'EEEE d', { locale: es })}
                            </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {timeSlots.map(slot => (
                          <TableRow key={slot.time}>
                            <TableCell className="font-medium text-center">
                              {slot.time}
                            </TableCell>
                            {dates.map(date => (
                                <TableCell key={date} className="text-center p-2">
                                  {slot.slots[date] && (
                                      <Button
                                          onClick={() => handleTimeSelect(slot.slots[date].id, date, slot.time)}
                                          className={`w-full ${
                                              slot.slots[date].isPast
                                                  ? 'opacity-50 cursor-not-allowed bg-gray-600 text-gray-400'
                                                  : ''
                                          }`}
                                          variant={
                                            slot.slots[date].isPast
                                                ? "secondary"
                                                : slot.slots[date].isAvailable
                                                    ? "outline"
                                                    : "secondary"
                                          }
                                          disabled={!slot.slots[date].isAvailable || booking}
                                      >
                                        {slot.slots[date].isPast
                                            ? 'Pasado'
                                            : slot.slots[date].isAvailable
                                                ? slot.time
                                                : 'Ocupado'
                                        }
                                      </Button>
                                  )}
                                </TableCell>
                            ))}
                          </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
            )}
          </DialogContent>
        </Dialog>

        <AlertDialog open={showConfirmation} onOpenChange={setShowConfirmation}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Cita</AlertDialogTitle>
              <AlertDialogDescription className="space-y-4">
                <p>¿Deseas confirmar tu cita con los siguientes detalles?</p>

                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p><strong>Barbero:</strong> {barberName}</p>
                  {confirmationDetails && (
                      <>
                        <p>
                          <strong>Fecha:</strong> {format(parseISO(confirmationDetails.date), 'EEEE d \'de\' MMMM', { locale: es })}
                        </p>
                        <p><strong>Hora:</strong> {confirmationDetails.time}</p>
                      </>
                  )}
                  {activeMembership && (
                      <p>
                        <strong>Usando membresía:</strong> {activeMembership.plan.name} ({activeMembership.remainingUsages} usos restantes)
                      </p>
                  )}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                  onClick={handleConfirmBooking}
                  className="bg-luxor-accent hover:bg-luxor-accent/90"
                  disabled={booking}
              >
                {booking ? 'Confirmando...' : 'Confirmar Cita'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
  );
};

export default BarberAvailabilityModal;