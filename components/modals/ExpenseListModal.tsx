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
import { Edit, Trash2 } from 'lucide-react';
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
import ExpenseEditModal from './ExpenseEditModal';

interface Expense {
  id: string;
  name: string;
  description: string;
  value: number;
  createdAt: string;
}

interface ExpenseListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ExpenseListModal({ isOpen, onClose }: ExpenseListModalProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);

  const fetchExpenses = async () => {
    if (!session?.accessToken || !isOpen) return;

    try {
      const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/expenses`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );
      setExpenses(response.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los gastos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchExpenses();
    }
  }, [isOpen, session?.accessToken, toast]);

  const handleEditClick = (expense: Expense) => {
    setSelectedExpense(expense);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (expense: Expense) => {
    setExpenseToDelete(expense);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!session?.accessToken || !expenseToDelete) return;

    setDeletingId(expenseToDelete.id);
    try {
      await axios.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/expenses/${expenseToDelete.id}`,
          {
            headers: {
              'Authorization': `Bearer ${session.accessToken}`,
            },
          }
      );

      setExpenses(expenses.filter(e => e.id !== expenseToDelete.id));
      toast({
        title: "Éxito",
        description: "Gasto eliminado correctamente",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "No se pudo eliminar el gasto",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
      setShowDeleteDialog(false);
      setExpenseToDelete(null);
    }
  };

  const handleExpenseUpdated = () => {
    fetchExpenses();
  };

  const isSuperUser = session?.user?.role === 'super';

  return (
      <>
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Lista de Gastos</DialogTitle>
            </DialogHeader>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                  <p>Cargando gastos...</p>
                </div>
            ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Descripción</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Fecha de Registro</TableHead>
                      {isSuperUser && <TableHead>Acciones</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((expense) => (
                        <TableRow key={expense.id}>
                          <TableCell>{expense.name}</TableCell>
                          <TableCell>{expense.description}</TableCell>
                          <TableCell>${Number(expense.value).toLocaleString()} COP</TableCell>
                          <TableCell>
                            {format(new Date(expense.createdAt), 'PPP', { locale: es })}
                          </TableCell>
                          {isSuperUser && (
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-gray-400 text-gray-400 hover:bg-gray-400 hover:text-white"
                                      onClick={() => handleEditClick(expense)}
                                  >
                                    <Edit className="h-4 w-4 mr-1" />
                                    Editar
                                  </Button>
                                  <Button
                                      size="sm"
                                      variant="outline"
                                      className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                      onClick={() => handleDeleteClick(expense)}
                                      disabled={deletingId === expense.id}
                                  >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Eliminar
                                  </Button>
                                </div>
                              </TableCell>
                          )}
                        </TableRow>
                    ))}
                    {expenses.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={isSuperUser ? 5 : 4} className="text-center">
                            No hay gastos registrados
                          </TableCell>
                        </TableRow>
                    )}
                  </TableBody>
                </Table>
            )}
          </DialogContent>
        </Dialog>

        {isSuperUser && (
            <ExpenseEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                expense={selectedExpense}
                onExpenseUpdated={handleExpenseUpdated}
            />
        )}

        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent className="bg-[#121212] border-gray-700">
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Eliminación</AlertDialogTitle>
              <AlertDialogDescription>
                ¿Estás seguro de que deseas eliminar el gasto <span className="font-semibold">"{expenseToDelete?.name}"</span>?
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
                  disabled={deletingId === expenseToDelete?.id}
                  className="bg-red-600 hover:bg-red-700"
              >
                {deletingId === expenseToDelete?.id ? 'Eliminando...' : 'Eliminar'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
  );
}