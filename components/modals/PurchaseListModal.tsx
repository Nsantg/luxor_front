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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import { Edit, Trash2, AlertTriangle } from "lucide-react";
import axios from 'axios';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import PurchaseEditModal from './PurchaseEditModal';

interface Purchase {
  id: string;
  userId: string | null;
  planId: string | null;
  adminId: string;
  amount: string;
  paymentMethod: string;
  description: string | null;
  createdAt: string;
  user: {
    email: string;
    info: {
      name: string;
      lastName: string;
      cellphone: string;
    };
  } | null;
  plan: {
    name: string;
    isRecurring?: boolean;
  } | null;
}

interface PurchaseListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PurchaseListModal({ isOpen, onClose }: PurchaseListModalProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [purchaseToDelete, setPurchaseToDelete] = useState<Purchase | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isSuperUser = session?.user?.role === 'super';

  useEffect(() => {
    const fetchPurchases = async () => {
      if (!session?.accessToken || !isOpen) return;

      try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/purchases`,
            {
              headers: {
                'Authorization': `Bearer ${session.accessToken}`,
              },
            }
        );
        setPurchases(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar las compras",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      setLoading(true);
      fetchPurchases();
    }
  }, [isOpen, session?.accessToken, toast]);

  const handleEditClick = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (purchase: Purchase) => {
    setPurchaseToDelete(purchase);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!purchaseToDelete || !session?.accessToken) return;

    setIsDeleting(true);
    try {
      await axios.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/purchases/${purchaseToDelete.id}`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );

      setPurchases(purchases.filter(p => p.id !== purchaseToDelete.id));

      const isRecurringPlan = purchaseToDelete.plan?.isRecurring;
      const message = isRecurringPlan
          ? "Venta eliminada correctamente. Las membresías y citas asociadas también fueron eliminadas."
          : "Venta eliminada correctamente";

      toast({
        title: "Éxito",
        description: message,
      });
    } catch (error: any) {
      let errorMessage = "No se pudo eliminar la venta";

      if (error.response?.status === 500) {
        errorMessage = "Error interno del servidor. Es posible que esta venta tenga dependencias activas.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      setPurchaseToDelete(null);
    }
  };

  const handlePurchaseUpdated = (updatedPurchase: Purchase) => {
    setPurchases(purchases.map(p =>
        p.id === updatedPurchase.id ? { ...p, ...updatedPurchase } : p
    ));
    setIsEditModalOpen(false);
    setSelectedPurchase(null);
    toast({
      title: "Éxito",
      description: "Venta actualizada correctamente",
    });
  };

  const getDeleteWarningMessage = (purchase: Purchase) => {
    const clientName = purchase.user
        ? `${purchase.user.info.name} ${purchase.user.info.lastName}`
        : 'sin cliente asociado';

    if (purchase.plan?.isRecurring) {
      return `Esta venta corresponde a un plan recurrente (${purchase.plan.name}). Al eliminarla se eliminarán también las membresías y citas asociadas del cliente ${clientName}.`;
    }
    return `Esto eliminará permanentemente la venta ${clientName}.`;
  };

  return (
      <>
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[1200px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Historial de Ventas</DialogTitle>
            </DialogHeader>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                  <p>Cargando ventas...</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Descripción</TableHead>
                        <TableHead>Método de Pago</TableHead>
                        <TableHead>Monto</TableHead>
                        {isSuperUser && <TableHead className="text-center">Acciones</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {purchases.map((purchase) => (
                          <TableRow key={purchase.id}>
                            <TableCell className="whitespace-nowrap">
                              {format(new Date(purchase.createdAt), 'dd/MM/yyyy', { locale: es })}
                            </TableCell>
                            <TableCell>
                              {purchase.user
                                  ? `${purchase.user.info.name} ${purchase.user.info.lastName}`
                                  : 'Sin cliente (Venta rápida)'}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Badge variant={purchase.plan ? "default" : "secondary"}>
                                  {purchase.plan ? "Plan" : "Producto"}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[200px] truncate">
                              {purchase.plan ? purchase.plan.name : (purchase.description || "Venta de producto")}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {purchase.paymentMethod}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-medium text-green-600">
                              ${Number(purchase.amount).toLocaleString()} COP
                            </TableCell>
                            {isSuperUser && (
                                <TableCell>
                                  <div className="flex gap-2 justify-center">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
                                        onClick={() => handleEditClick(purchase)}
                                    >
                                      <Edit className="h-4 w-4 mr-1" />
                                      Editar
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                        onClick={() => handleDeleteClick(purchase)}
                                    >
                                      <Trash2 className="h-4 w-4 mr-1" />
                                      Eliminar
                                    </Button>
                                  </div>
                                </TableCell>
                            )}
                          </TableRow>
                      ))}
                      {purchases.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={isSuperUser ? 7 : 6} className="text-center py-8">
                              No hay ventas registradas
                            </TableCell>
                          </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
            )}
          </DialogContent>
        </Dialog>

        {isSuperUser && (
            <PurchaseEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                purchase={selectedPurchase}
                onPurchaseUpdated={handlePurchaseUpdated}
            />
        )}

        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent className="sm:max-w-[500px]">
            <AlertDialogHeader>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <AlertDialogTitle>¿Estás seguro de eliminar esta venta?</AlertDialogTitle>
                </div>
              </div>
              <AlertDialogDescription className="text-left">
                {purchaseToDelete && getDeleteWarningMessage(purchaseToDelete)}
                <br /><br />
                <strong>Esta acción no se puede deshacer.</strong>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  className="bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
  );
}