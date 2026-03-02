'use client';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import axios from 'axios';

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
    } | null;
}

interface Client {
    id: string;
    email: string;
    info: {
        name: string;
        lastName: string;
        cellphone: string;
    };
}

interface Plan {
    id: string;
    name: string;
    price: number;
    isRecurring: boolean;
}

interface PurchaseEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    purchase: Purchase | null;
    onPurchaseUpdated: (purchase: Purchase) => void;
}

export default function PurchaseEditModal({
isOpen,
onClose,
purchase,
onPurchaseUpdated
}: PurchaseEditModalProps) {
    const { data: session } = useSession();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [clients, setClients] = useState<Client[]>([]);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [formData, setFormData] = useState({
        userId: '',
        planId: '',
        amount: '',
        paymentMethod: '',
        description: ''
    });

    useEffect(() => {
        if (purchase && isOpen) {
            setFormData({
                userId: purchase.userId || '',
                planId: purchase.planId || '',
                amount: purchase.amount,
                paymentMethod: purchase.paymentMethod,
                description: purchase.description || ''
            });
            fetchClients();
            if (purchase.planId) {
                fetchPlans();
            }
        }
    }, [purchase, isOpen]);

    const fetchClients = async () => {
        if (!session?.accessToken) return;

        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/users/clients`,
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                    },
                }
            );
            setClients(response.data);
        } catch (error) {
            console.error('Error fetching clients:', error);
        }
    };

    const fetchPlans = async () => {
        if (!session?.accessToken) return;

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
            console.error('Error fetching plans:', error);
        }
    };

    const handlePlanChange = (planId: string) => {
        const selectedPlan = plans.find(plan => plan.id === planId);
        if (selectedPlan) {
            setFormData(prev => ({
                ...prev,
                planId: planId,
                amount: selectedPlan.price.toString()
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!purchase || !session?.accessToken) return;

        setLoading(true);
        try {
            const updateData: any = {};

            if (formData.userId !== purchase.userId) {
                updateData.userId = formData.userId;
            }
            if (formData.planId !== (purchase.planId || '')) {
                updateData.planId = formData.planId || null;
            }
            if (formData.amount !== purchase.amount) {
                updateData.amount = parseFloat(formData.amount);
            }
            if (formData.paymentMethod !== purchase.paymentMethod) {
                updateData.paymentMethod = formData.paymentMethod;
            }
            if (formData.description !== (purchase.description || '')) {
                updateData.description = formData.description;
            }

            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/purchases/${purchase.id}`,
                updateData,
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            onPurchaseUpdated({
                ...purchase,
                ...response.data
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "No se pudo actualizar la venta",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({
            userId: '',
            planId: '',
            amount: '',
            paymentMethod: '',
            description: ''
        });
        setClients([]);
        setPlans([]);
        onClose();
    };

    if (!purchase) return null;

    const selectedClient = clients.find(client => client.id === formData.userId);

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Editar Venta</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="client">Cliente *</Label>
                        <Select
                            value={formData.userId}
                            onValueChange={(value) => setFormData(prev => ({ ...prev, userId: value }))}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona un cliente" />
                            </SelectTrigger>
                            <SelectContent>
                                {clients.map((client) => (
                                    <SelectItem key={client.id} value={client.id}>
                                        {client.info.name} {client.info.lastName} - {client.email}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {purchase.plan ? (
                        <div className="space-y-2">
                            <Label htmlFor="plan">Plan *</Label>
                            <Select
                                value={formData.planId}
                                onValueChange={handlePlanChange}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona un plan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {plans.map((plan) => (
                                        <SelectItem key={plan.id} value={plan.id}>
                                            {plan.name} - ${plan.price.toLocaleString()}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Input
                                value="Producto"
                                disabled
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="amount">Monto *</Label>
                        <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.amount}
                            onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="paymentMethod">Método de Pago *</Label>
                        <Select
                            value={formData.paymentMethod}
                            onValueChange={(value) => setFormData(prev => ({ ...prev, paymentMethod: value }))}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona un método de pago" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Efectivo">Efectivo</SelectItem>
                                <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                                <SelectItem value="Transferencia">Transferencia</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {!purchase.plan && (
                        <div className="space-y-2">
                            <Label htmlFor="description">Descripción</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Descripción de la venta de producto"
                                rows={3}
                            />
                        </div>
                    )}

                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={handleClose}>
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            className="bg-luxor-accent hover:bg-luxor-accent/90"
                            disabled={loading}
                        >
                            {loading ? 'Actualizando...' : 'Actualizar'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}