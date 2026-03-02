'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import RegisterForm from "@/components/forms/RegisterForm";

interface RegisterModalProps {
  type: 'admin' | 'client';
  isOpen: boolean;
  onClose: () => void;
}

export default function RegisterModal({ type, isOpen, onClose }: RegisterModalProps) {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Usuario registrado",
      description: "El usuario ha sido registrado exitosamente.",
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
          <DialogTitle>
            Registrar {type === 'admin' ? 'Administrador' : 'Cliente'}
          </DialogTitle>
        </DialogHeader>
        <RegisterForm
          type={type}
          onSuccess={handleSuccess}
          onError={handleError}
        />
      </DialogContent>
    </Dialog>
  );
}