'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import { Key, Edit } from "lucide-react";
import axios from '@/lib/axios';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import PasswordResetModal from './PasswordResetModal';
import BarberEditModal from './BarberEditModal';

interface Barber {
  id: string;
  name: string;
  lastName: string;
  description: string;
  imageUrl?: string;
  created_at: string;
  user: {
    id: string;
    email: string;
    info: {
      name: string;
      lastName: string;
    };
  };
}

interface BarberListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BarberListModal({ isOpen, onClose }: BarberListModalProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [isPasswordResetModalOpen, setIsPasswordResetModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isSuperUser = session?.user?.role === 'super';

  useEffect(() => {
    const fetchBarbers = async () => {
      if (!session?.accessToken || !isOpen) return;

      try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/barbers`,
            {
              headers: {
                'Authorization': `Bearer ${session.accessToken}`,
              },
            }
        );
        setBarbers(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar los barberos",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      fetchBarbers();
    }
  }, [isOpen, session?.accessToken, toast]);

  const handlePasswordReset = (barber: Barber) => {
    if (!barber.user) {
      toast({
        title: "Error",
        description: "Este barbero no tiene un usuario asociado.",
        variant: "destructive",
      });
      return;
    }

    setSelectedBarber(barber);
    setIsPasswordResetModalOpen(true);
  };

  const handleEditClick = (barber: Barber) => {
    setSelectedBarber(barber);
    setIsEditModalOpen(true);
  };

  const handlePasswordResetComplete = () => {
    toast({
      title: "Contraseña actualizada",
      description: "La contraseña del barbero ha sido actualizada exitosamente.",
    });
  };

  const handleBarberUpdated = (updatedBarber: Barber) => {
    setBarbers(barbers.map(b =>
        b.id === updatedBarber.id ? updatedBarber : b
    ));
    setIsEditModalOpen(false);
    setSelectedBarber(null);
    toast({
      title: "Éxito",
      description: "Barbero actualizado correctamente",
    });
  };

  const prepareUserData = (barber: Barber) => ({
    id: barber.user.id,
    email: barber.user.email,
    info: {
      name: barber.user.info.name,
      lastName: barber.user.info.lastName,
    },
  });

  return (
      <>
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[1000px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Lista de Barberos</DialogTitle>
            </DialogHeader>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                  <p>Cargando barberos...</p>
                </div>
            ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombres</TableHead>
                      <TableHead>Apellidos</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Descripción</TableHead>
                      <TableHead>Fecha de Registro</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {barbers.map((barber) => (
                        <TableRow key={barber.id}>
                          <TableCell>{barber.name}</TableCell>
                          <TableCell>{barber.lastName}</TableCell>
                          <TableCell>
                            {barber.user ? (
                                barber.user.email
                            ) : (
                                <span className="text-gray-500 italic">Sin usuario asociado</span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="truncate" title={barber.description}>
                              {barber.description}
                            </div>
                          </TableCell>
                          <TableCell>
                            {format(new Date(barber.created_at), 'PPP', { locale: es })}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {isSuperUser && (
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
                                      onClick={() => handlePasswordReset(barber)}
                                      disabled={!barber.user}
                                  >
                                    <Key className="h-4 w-4 mr-1" />
                                    Cambiar Contraseña
                                  </Button>
                              )}
                              {isSuperUser && (
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
                                      onClick={() => handleEditClick(barber)}
                                  >
                                    <Edit className="h-4 w-4 mr-1" />
                                    Editar
                                  </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                    ))}
                    {barbers.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center">
                            No hay barberos registrados
                          </TableCell>
                        </TableRow>
                    )}
                  </TableBody>
                </Table>
            )}
          </DialogContent>
        </Dialog>

        <PasswordResetModal
            isOpen={isPasswordResetModalOpen}
            onClose={() => setIsPasswordResetModalOpen(false)}
            user={selectedBarber ? prepareUserData(selectedBarber) : null}
            userType="barber"
            onPasswordReset={handlePasswordResetComplete}
        />

        {isSuperUser && (
            <BarberEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                barber={selectedBarber}
                onBarberUpdated={handleBarberUpdated}
            />
        )}
      </>
  );
}