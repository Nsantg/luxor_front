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
import { Edit, Trash2 } from "lucide-react";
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
import axios from 'axios';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import PartnerEditModal from './PartnerEditModal';

interface Partner {
  id: string;
  name: string;
  partnershipDescription: string;
  createdAt: string;
}

interface PartnerListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PartnerListModal({ isOpen, onClose }: PartnerListModalProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [partnerToDelete, setPartnerToDelete] = useState<Partner | null>(null);

  const fetchPartners = async () => {
    if (!session?.accessToken || !isOpen) return;

    try {
      const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/partners`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );
      setPartners(response.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los comercios aliados",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchPartners();
    }
  }, [isOpen, session?.accessToken, toast]);

  const handleEditClick = (partner: Partner) => {
    setSelectedPartner(partner);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (partner: Partner) => {
    setPartnerToDelete(partner);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!session?.accessToken || !partnerToDelete) return;

    setDeletingId(partnerToDelete.id);
    try {
      await axios.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/partners/${partnerToDelete.id}`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );

      setPartners(partners.filter(p => p.id !== partnerToDelete.id));
      toast({
        title: "Éxito",
        description: "Comercio aliado eliminado correctamente",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "No se pudo eliminar el comercio aliado",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
      setShowDeleteDialog(false);
      setPartnerToDelete(null);
    }
  };

  const handlePartnerUpdated = () => {
    fetchPartners(); // Refresh the list
    setIsEditModalOpen(false);
    setSelectedPartner(null);
    toast({
      title: "Éxito",
      description: "Comercio aliado actualizado correctamente",
    });
  };

  const isSuperUser = session?.user?.role === 'super';

  return (
      <>
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Lista de Comercios Aliados</DialogTitle>
            </DialogHeader>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                  <p>Cargando comercios aliados...</p>
                </div>
            ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Descripción del Convenio</TableHead>
                      <TableHead>Fecha de Registro</TableHead>
                      {isSuperUser && <TableHead>Acciones</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {partners.map((partner) => (
                        <TableRow key={partner.id}>
                          <TableCell>{partner.name}</TableCell>
                          <TableCell className="max-w-xs">
                            <div className="truncate" title={partner.partnershipDescription}>
                              {partner.partnershipDescription}
                            </div>
                          </TableCell>
                          <TableCell>
                            {format(new Date(partner.createdAt), 'PPP', { locale: es })}
                          </TableCell>
                          {isSuperUser && (
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-gray-400 text-gray-400 hover:bg-gray-400 hover:text-white"
                                      onClick={() => handleEditClick(partner)}
                                  >
                                    <Edit className="h-4 w-4 mr-1" />
                                    Editar
                                  </Button>
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                      onClick={() => handleDeleteClick(partner)}
                                      disabled={deletingId === partner.id}
                                  >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Eliminar
                                  </Button>
                                </div>
                              </TableCell>
                          )}
                        </TableRow>
                    ))}
                    {partners.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={isSuperUser ? 4 : 3} className="text-center">
                            No hay comercios aliados registrados
                          </TableCell>
                        </TableRow>
                    )}
                  </TableBody>
                </Table>
            )}
          </DialogContent>
        </Dialog>

        {isSuperUser && (
            <PartnerEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                partner={selectedPartner}
                onPartnerUpdated={handlePartnerUpdated}
            />
        )}

        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent className="bg-[#121212] border-gray-700">
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Eliminación</AlertDialogTitle>
              <AlertDialogDescription>
                ¿Estás seguro de que deseas eliminar el comercio aliado <span className="font-semibold">"{partnerToDelete?.name}"</span>?
                <div className="mt-3 p-3 bg-red-900/20 border border-red-700 rounded-lg">
                  <p className="text-red-300 text-sm font-medium">Esta acción no se puede deshacer</p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowDeleteDialog(false)}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                  onClick={handleConfirmDelete}
                  disabled={deletingId === partnerToDelete?.id}
                  className="bg-red-600 hover:bg-red-700"
              >
                {deletingId === partnerToDelete?.id ? 'Eliminando...' : 'Eliminar'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
  );
}