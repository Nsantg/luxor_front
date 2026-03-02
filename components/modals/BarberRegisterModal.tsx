'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import BarberRegisterForm from "@/components/forms/BarberRegisterForm";

interface BarberRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BarberRegisterModal({ isOpen, onClose }: BarberRegisterModalProps) {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Barbero registrado",
      description: "El barbero ha sido registrado exitosamente.",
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
          <DialogTitle>Registrar Barbero</DialogTitle>
        </DialogHeader>
        <BarberRegisterForm
          onSuccess={handleSuccess}
          onError={handleError}
        />
      </DialogContent>
    </Dialog>
  );
}