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
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import { Edit } from "lucide-react";
import axios from 'axios';
import PlanEditModal from './PlanEditModal';

interface Plan {
  id: string;
  name: string;
  description: string[];
  price: number;
  isRecurring: boolean;
  monthlyLimit?: number;
  isActive: boolean;
  duration_days?: number;
  duration_months?: number;
  paymentLink?: string;
}

interface PlanListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PlanListModal({ isOpen, onClose }: PlanListModalProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isSuperUser = session?.user?.role === 'super';

  useEffect(() => {
    const fetchPlans = async () => {
      if (!session?.accessToken || !isOpen) return;

      try {
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/plans`,
            {
              headers: {
                'Authorization': `Bearer ${session.accessToken}`,
              },
            }
        );
        setPlans(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar los planes",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      fetchPlans();
    }
  }, [isOpen, session?.accessToken, toast]);

  const handleEditClick = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsEditModalOpen(true);
  };

  const handlePlanUpdated = (updatedPlan: Plan) => {
    setPlans(plans.map(p =>
        p.id === updatedPlan.id ? updatedPlan : p
    ));
    setIsEditModalOpen(false);
    setSelectedPlan(null);
    toast({
      title: "Éxito",
      description: "Plan actualizado correctamente",
    });
  };

  return (
      <>
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Lista de Planes</DialogTitle>
            </DialogHeader>

            {loading ? (
                <div className="flex justify-center items-center py-8">
                  <p>Cargando planes...</p>
                </div>
            ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Descripción</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Estado</TableHead>
                      {isSuperUser && <TableHead>Acciones</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plans.map((plan) => (
                        <TableRow key={plan.id}>
                          <TableCell>{plan.name}</TableCell>
                          <TableCell>
                            <ul className="list-disc list-inside">
                              {plan.description.map((item, index) => (
                                  <li key={index} className="text-sm">{item}</li>
                              ))}
                            </ul>
                          </TableCell>
                          <TableCell>${plan.price.toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant={plan.isRecurring ? "default" : "secondary"}>
                              {plan.isRecurring ? `Mensual (${plan.monthlyLimit} usos)` : 'Único'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={plan.isActive ? "success" : "destructive"}>
                              {plan.isActive ? 'Activo' : 'Inactivo'}
                            </Badge>
                          </TableCell>
                          {isSuperUser && (
                              <TableCell>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
                                    onClick={() => handleEditClick(plan)}
                                >
                                  <Edit className="h-4 w-4 mr-1" />
                                  Editar
                                </Button>
                              </TableCell>
                          )}
                        </TableRow>
                    ))}
                    {plans.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={isSuperUser ? 6 : 5} className="text-center">
                            No hay planes registrados
                          </TableCell>
                        </TableRow>
                    )}
                  </TableBody>
                </Table>
            )}
          </DialogContent>
        </Dialog>

        {isSuperUser && (
            <PlanEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                plan={selectedPlan}
                onPlanUpdated={handlePlanUpdated}
            />
        )}
      </>
  );
}