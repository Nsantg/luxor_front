'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import BackButton from '@/components/ui/back-button';
import { differenceInDays, addDays, startOfDay, isBefore, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';
import axios from 'axios';

export default function NewSchedulePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const today = startOfDay(new Date());

  const handleStartDateSelect = (date: Date | undefined) => {
    if (date) {
      const normalizedDate = startOfDay(date);
      setStartDate(normalizedDate);
      
      // Reset end date if it's before the new start date
      if (endDate && isBefore(endDate, normalizedDate)) {
        setEndDate(undefined);
      }
    } else {
      setStartDate(undefined);
      setEndDate(undefined);
    }
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (date) {
      const normalizedDate = startOfDay(date);
      
      // Only set end date if it's valid
      if (startDate && !isBefore(normalizedDate, startDate) && !isAfter(normalizedDate, addDays(startDate, 7))) {
        setEndDate(normalizedDate);
      }
    } else {
      setEndDate(undefined);
    }
  };

  const handleCreateSchedule = async () => {
    if (!startDate || !endDate) {
      toast({
        title: "Error",
        description: "Por favor selecciona ambas fechas",
        variant: "destructive",
      });
      return;
    }

    if (!session?.accessToken || !session?.user?.id) {
      toast({
        title: "Error",
        description: "No hay una sesión activa",
        variant: "destructive",
      });
      return;
    }

    const daysDiff = differenceInDays(endDate, startDate);
    if (daysDiff < 0) {
      toast({
        title: "Error",
        description: "La fecha de fin debe ser posterior a la fecha de inicio",
        variant: "destructive",
      });
      return;
    }

    if (daysDiff > 7) {
      toast({
        title: "Error",
        description: "El rango no puede superar 7 días",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/schedules`,
        {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          createdBy: session.user.id // Include the user ID in the request
        },
        {
          headers: {
            'Authorization': `Bearer ${session.accessToken}`,
          },
        }
      );

      router.push(`/dashboard/schedules/availability?scheduleId=${response.data.id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al crear la agenda",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8">
      <BackButton />
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold mb-8">Crear Nueva Agenda</h1>
        
        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-lg font-semibold mb-4">Fecha de Inicio</h2>
              <div className="bg-[#1a1a1a] rounded-lg p-4">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={handleStartDateSelect}
                  disabled={(date) => isBefore(date, today)}
                  locale={es}
                  className="rounded-md border text-white [&_.rdp-day]:text-white [&_.rdp-day_button:hover]:bg-luxor-accent [&_.rdp-day_button:focus]:bg-luxor-accent [&_.rdp-day_button:focus]:text-white [&_.rdp-day_button:hover]:text-white [&_.rdp-day_button.rdp-day_selected]:bg-luxor-accent [&_.rdp-head_cell]:text-white [&_.rdp-button:hover:not([disabled])]:bg-luxor-accent/50"
                />
              </div>
              {startDate && (
                <p className="mt-2 text-sm text-gray-400">
                  Fecha seleccionada: {startDate.toLocaleDateString('es-ES', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              )}
            </div>
            
            <div>
              <h2 className="text-lg font-semibold mb-4">Fecha de Fin</h2>
              <div className="bg-[#1a1a1a] rounded-lg p-4">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={handleEndDateSelect}
                  disabled={(date) => {
                    if (!startDate) return true;
                    return isBefore(date, startDate) || isAfter(date, addDays(startDate, 7));
                  }}
                  locale={es}
                  className="rounded-md border text-white [&_.rdp-day]:text-white [&_.rdp-day_button:hover]:bg-luxor-accent [&_.rdp-day_button:focus]:bg-luxor-accent [&_.rdp-day_button:focus]:text-white [&_.rdp-day_button:hover]:text-white [&_.rdp-day_button.rdp-day_selected]:bg-luxor-accent [&_.rdp-head_cell]:text-white [&_.rdp-button:hover:not([disabled])]:bg-luxor-accent/50"
                />
              </div>
              {endDate && (
                <p className="mt-2 text-sm text-gray-400">
                  Fecha seleccionada: {endDate.toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard/schedules')}
              className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              className="bg-luxor-accent hover:bg-luxor-accent/90"
              onClick={handleCreateSchedule}
              disabled={!startDate || !endDate || isSubmitting}
            >
              {isSubmitting ? 'Creando...' : 'Crear Agenda'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}