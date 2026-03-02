'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import ExpenseRegisterForm from "@/components/forms/ExpenseRegisterForm";

interface ExpenseRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ExpenseRegisterModal({ isOpen, onClose }: ExpenseRegisterModalProps) {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Gasto registrado",
      description: "El gasto ha sido registrado exitosamente.",
    });
    onClose();
  };

  const handleError = (error: string) => {
    toast({
      title: "Error",
      description: error,
      variant: "destructive",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Registrar Gasto</DialogTitle>
        </DialogHeader>
        <ExpenseRegisterForm
          onSuccess={handleSuccess}
          onError={handleError}
        />
      </DialogContent>
    </Dialog>
  );
}