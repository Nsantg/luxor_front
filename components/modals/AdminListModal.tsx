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
import { Key, Edit, Trash2 } from "lucide-react";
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
import axios from '@/lib/axios';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import PasswordResetModal from './PasswordResetModal';
import AdminEditModal from './AdminEditModal';

interface Admin {
  id: string;
  email: string;
  created_at: string;
  info: {
    name: string;
    lastName: string;
    cellphone: string;
  };
}

interface AdminListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminListModal({ isOpen, onClose }: AdminListModalProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isPasswordResetModalOpen, setIsPasswordResetModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState<Admin | null>(null);

  const isSuperUser = session?.user?.role === 'super';

  useEffect(() => {
    const fetchAdmins = async () => {
      if (!session?.accessToken || !isOpen) return;

      try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/users/admins`,
            {
              headers: {
                'Authorization': `Bearer ${session.accessToken}`,
              },
            }
        );
        setAdmins(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar los administradores",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      fetchAdmins();
    }
  }, [isOpen, session?.accessToken, toast]);

  const handlePasswordReset = (admin: Admin) => {
    setSelectedAdmin(admin);
    setIsPasswordResetModalOpen(true);
  };

  const handleEditClick = (admin: Admin) => {
    setSelectedAdmin(admin);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (admin: Admin) => {
    setAdminToDelete(admin);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!session?.accessToken || !adminToDelete) return;

    setDeletingId(adminToDelete.id);
    try {
      await axios.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/users/admins/${adminToDelete.id}`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );

      setAdmins(admins.filter(a => a.id !== adminToDelete.id));
      toast({
        title: "Éxito",
        description: "Administrador eliminado correctamente",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "No se pudo eliminar el administrador",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
      setShowDeleteDialog(false);
      setAdminToDelete(null);
    }
  };

  const handlePasswordResetComplete = () => {
    toast({
      title: "Contraseña actualizada",
      description: "La contraseña del administrador ha sido actualizada exitosamente.",
    });
  };

  const handleAdminUpdated = (updatedAdmin: Admin) => {
    setAdmins(admins.map(a =>
        a.id === updatedAdmin.id ? updatedAdmin : a
    ));
    setIsEditModalOpen(false);
    setSelectedAdmin(null);
    toast({
      title: "Éxito",
      description: "Administrador actualizado correctamente",
    });
  };

  return (
      <>
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[1100px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Lista de Administradores</DialogTitle>
            </DialogHeader>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                  <p>Cargando administradores...</p>
                </div>
            ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombres</TableHead>
                      <TableHead>Apellidos</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Celular</TableHead>
                      <TableHead>Fecha de Registro</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {admins.map((admin) => (
                        <TableRow key={admin.id}>
                          <TableCell>{admin.info.name}</TableCell>
                          <TableCell>{admin.info.lastName}</TableCell>
                          <TableCell>{admin.email}</TableCell>
                          <TableCell>{admin.info.cellphone}</TableCell>
                          <TableCell>
                            {format(new Date(admin.created_at), 'PPP', { locale: es })}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {isSuperUser && (
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
                                      onClick={() => handlePasswordReset(admin)}
                                  >
                                    <Key className="h-4 w-4 mr-1" />
                                    Cambiar Contraseña
                                  </Button>
                              )}
                              {isSuperUser && (
                                  <>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-gray-400 text-gray-400 hover:bg-gray-400 hover:text-white"
                                        onClick={() => handleEditClick(admin)}
                                    >
                                      <Edit className="h-4 w-4 mr-1" />
                                      Editar
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                        onClick={() => handleDeleteClick(admin)}
                                        disabled={deletingId === admin.id}
                                    >
                                      <Trash2 className="h-4 w-4 mr-1" />
                                      Eliminar
                                    </Button>
                                  </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                    ))}
                    {admins.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center">
                            No hay administradores registrados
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
            user={selectedAdmin}
            userType="admin"
            onPasswordReset={handlePasswordResetComplete}
        />

        {isSuperUser && (
            <AdminEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                admin={selectedAdmin}
                onAdminUpdated={handleAdminUpdated}
            />
        )}

        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent className="bg-[#121212] border-gray-700">
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Eliminación</AlertDialogTitle>
              <AlertDialogDescription>
                ¿Estás seguro de que deseas eliminar al administrador <span className="font-semibold">{adminToDelete?.info.name} {adminToDelete?.info.lastName}</span>?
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
                  disabled={deletingId === adminToDelete?.id}
                  className="bg-red-600 hover:bg-red-700"
              >
                {deletingId === adminToDelete?.id ? 'Eliminando...' : 'Eliminar'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
  );
}