'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import PlanRegisterForm from "@/components/forms/PlanRegisterForm";

interface PlanRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PlanRegisterModal({ isOpen, onClose }: PlanRegisterModalProps) {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Plan registrado",
      description: "El plan ha sido registrado exitosamente.",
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
          <DialogTitle>Registrar Plan</DialogTitle>
        </DialogHeader>
        <PlanRegisterForm
          onSuccess={handleSuccess}
          onError={handleError}
        />
      </DialogContent>
    </Dialog>
  );
}