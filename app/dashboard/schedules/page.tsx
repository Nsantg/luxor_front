'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Plus, ArrowLeft } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import axios from 'axios';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from '@/hooks/use-toast';

interface Schedule {
  id: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  isActive: boolean;
  createdBy: {
    email: string;
    info: {
      name: string;
      lastName: string;
    };
  };
}

export default function SchedulesPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedules = async () => {
      if (!session?.accessToken) return;

      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/schedules`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
        );
        setSchedules(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar las agendas",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSchedules();
  }, [session?.accessToken, toast]);

  const handleRowClick = (scheduleId: string) => {
    router.push(`/dashboard/schedules/availability?scheduleId=${scheduleId}`);
  };

  // Function to format dates correctly without timezone issues
  const formatDateSafely = (dateString: string) => {
    // Parse the date string and format it directly without timezone conversion
    const date = parseISO(dateString + 'T00:00:00');
    return format(date, 'PPP', { locale: es });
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
          <h1 className="text-2xl font-bold">Gestión de Agenda</h1>
        </div>

        <div className="flex justify-end mb-8">
          <Button 
            className="bg-luxor-accent hover:bg-luxor-accent/90 flex items-center gap-2 w-auto h-auto px-4 py-2"
            onClick={() => router.push('/dashboard/schedules/new')}
          >
            <Plus className="h-4 w-4" />
            <span className="whitespace-nowrap">Crear Nueva Agenda</span>
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <p>Cargando agendas...</p>
          </div>
        ) : (
          <div className="bg-[#121212] rounded-lg border border-gray-700 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha de Inicio</TableHead>
                  <TableHead>Fecha de Fin</TableHead>
                  <TableHead>Creado Por</TableHead>
                  <TableHead>Fecha de Creación</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.map((schedule) => (
                  <TableRow 
                    key={schedule.id}
                    className="cursor-pointer hover:bg-luxor-accent/10 transition-colors"
                    onClick={() => handleRowClick(schedule.id)}
                  >
                    <TableCell>
                      {formatDateSafely(schedule.startDate)}
                    </TableCell>
                    <TableCell>
                      {formatDateSafely(schedule.endDate)}
                    </TableCell>
                    <TableCell>
                      {`${schedule.createdBy.info.name} ${schedule.createdBy.info.lastName}`}
                    </TableCell>
                    <TableCell>
                      {format(new Date(schedule.createdAt), 'PPP', { locale: es })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={schedule.isActive ? "success" : "destructive"}>
                        {schedule.isActive ? 'Activa' : 'Cerrada'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {schedules.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      No hay agendas registradas
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}