'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import ExpenseEditForm from "@/components/forms/ExpenseEditForm";

interface Expense {
  id: string;
  name: string;
  description: string;
  value: number;
}

interface ExpenseEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  expense: Expense | null;
  onExpenseUpdated: () => void;
}

export default function ExpenseEditModal({ 
  isOpen, 
  onClose, 
  expense, 
  onExpenseUpdated 
}: ExpenseEditModalProps) {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Gasto actualizado",
      description: "El gasto ha sido actualizado exitosamente.",
    });
    onExpenseUpdated();
    onClose();
  };

  const handleError = (error: string) => {
    toast({
      title: "Error",
      description: error,
      variant: "destructive",
    });
  };

  if (!expense) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Gasto</DialogTitle>
        </DialogHeader>
        <ExpenseEditForm
          expense={expense}
          onSuccess={handleSuccess}
          onError={handleError}
        />
      </DialogContent>
    </Dialog>
  );
}