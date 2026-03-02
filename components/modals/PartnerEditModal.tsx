'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import PartnerEditForm from "@/components/forms/PartnerEditForm";

interface Partner {
  id: string;
  name: string;
  partnershipDescription: string;
}

interface PartnerEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  partner: Partner | null;
  onPartnerUpdated: () => void;
}

export default function PartnerEditModal({ 
  isOpen, 
  onClose, 
  partner, 
  onPartnerUpdated 
}: PartnerEditModalProps) {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Comercio aliado actualizado",
      description: "El comercio aliado ha sido actualizado exitosamente.",
    });
    onPartnerUpdated();
    onClose();
  };

  const handleError = (error: string) => {
    toast({
      title: "Error",
      description: error,
      variant: "destructive",
    });
  };

  if (!partner) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Comercio Aliado</DialogTitle>
        </DialogHeader>
        <PartnerEditForm
          partner={partner}
          onSuccess={handleSuccess}
          onError={handleError}
        />
      </DialogContent>
    </Dialog>
  );
}