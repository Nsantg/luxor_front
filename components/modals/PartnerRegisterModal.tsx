'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import PartnerRegisterForm from "@/components/forms/PartnerRegisterForm";

interface PartnerRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PartnerRegisterModal({ isOpen, onClose }: PartnerRegisterModalProps) {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Comercio aliado registrado",
      description: "El comercio aliado ha sido registrado exitosamente.",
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
          <DialogTitle>Registrar Comercio Aliado</DialogTitle>
        </DialogHeader>
        <PartnerRegisterForm
          onSuccess={handleSuccess}
          onError={handleError}
        />
      </DialogContent>
    </Dialog>
  );
}