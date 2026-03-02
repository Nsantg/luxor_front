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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import { Plus, X } from "lucide-react";
import axios from 'axios';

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

interface PlanEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    plan: Plan | null;
    onPlanUpdated: (plan: Plan) => void;
}

export default function PlanEditModal({
isOpen,
onClose,
plan,
onPlanUpdated
}: PlanEditModalProps) {
    const { data: session } = useSession();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        isVisible: true,
        isRecurring: false,
        servicesLimit: '',
        duration_type: 'months' as 'days' | 'months',
        duration_value: '',
        paymentLink: '',
        description: ['']
    });

    useEffect(() => {
        if (plan && isOpen) {
            setFormData({
                name: plan.name,
                price: plan.price.toString(),
                isVisible: plan.isActive,
                isRecurring: plan.isRecurring,
                servicesLimit: plan.monthlyLimit?.toString() || '',
                duration_type: plan.duration_days ? 'days' : 'months',
                duration_value: (plan.duration_days || plan.duration_months || '').toString(),
                paymentLink: plan.paymentLink || '',
                description: plan.description.length > 0 ? plan.description : ['']
            });
        }
    }, [plan, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!plan || !session?.accessToken) return;


        if (formData.isRecurring && !formData.servicesLimit) {
            toast({
                title: "Error",
                description: "Los planes recurrentes requieren un límite de servicios",
                variant: "destructive",
            });
            return;
        }

        if (formData.isRecurring && !formData.duration_value) {
            toast({
                title: "Error",
                description: "Los planes recurrentes requieren una duración",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);
        try {
            const updateData: any = {
                name: formData.name,
                description: formData.description.filter(desc => desc.trim() !== ''),
                price: parseFloat(formData.price),
                isVisible: formData.isVisible,
                isRecurring: formData.isRecurring,
                paymentLink: formData.paymentLink
            };

            if (formData.isRecurring && formData.servicesLimit) {
                updateData.servicesLimit = parseInt(formData.servicesLimit);
            }

            if (formData.isRecurring && formData.duration_value) {
                if (formData.duration_type === 'days') {
                    updateData.duration_days = parseInt(formData.duration_value);
                    updateData.duration_months = null;
                } else {
                    updateData.duration_months = parseInt(formData.duration_value);
                    updateData.duration_days = null;
                }
            } else if (!formData.isRecurring) {
                updateData.duration_days = null;
                updateData.duration_months = null;
            }

            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/plans/${plan.id}`,
                updateData,
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            onPlanUpdated({
                ...plan,
                ...response.data
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "No se pudo actualizar el plan",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({
            name: '',
            price: '',
            isVisible: true,
            isRecurring: false,
            servicesLimit: '',
            duration_type: 'months',
            duration_value: '',
            paymentLink: '',
            description: ['']
        });
        onClose();
    };

    const addDescriptionField = () => {
        setFormData(prev => ({
            ...prev,
            description: [...prev.description, '']
        }));
    };

    const removeDescriptionField = (index: number) => {
        setFormData(prev => ({
            ...prev,
            description: prev.description.filter((_, i) => i !== index)
        }));
    };

    const updateDescriptionField = (index: number, value: string) => {
        setFormData(prev => ({
            ...prev,
            description: prev.description.map((desc, i) => i === index ? value : desc)
        }));
    };

    if (!plan) return null;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Editar Plan</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nombre del Plan *</Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="price">Precio *</Label>
                        <Input
                            id="price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.price}
                            onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                            required
                        />
                    </div>

                    <div className="flex items-center space-x-2">
                        <Switch
                            id="isVisible"
                            checked={formData.isVisible}
                            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isVisible: checked }))}
                        />
                        <Label htmlFor="isVisible">Plan visible/activo</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Switch
                            id="isRecurring"
                            checked={formData.isRecurring}
                            onCheckedChange={(checked) => setFormData(prev => ({
                                ...prev,
                                isRecurring: checked,
                                duration_value: checked ? prev.duration_value : '',
                                servicesLimit: checked ? prev.servicesLimit : ''
                            }))}
                        />
                        <Label htmlFor="isRecurring">Plan recurrente (membresía)</Label>
                    </div>

                    {formData.isRecurring && (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="servicesLimit">Límite de Servicios *</Label>
                                <Input
                                    id="servicesLimit"
                                    type="number"
                                    min="1"
                                    value={formData.servicesLimit}
                                    onChange={(e) => setFormData(prev => ({ ...prev, servicesLimit: e.target.value }))}
                                    placeholder="Número de servicios incluidos"
                                    required={formData.isRecurring}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="duration_type">Tipo de Duración *</Label>
                                    <Select
                                        value={formData.duration_type}
                                        onValueChange={(value: 'days' | 'months') => setFormData(prev => ({ ...prev, duration_type: value }))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="days">Días</SelectItem>
                                            <SelectItem value="months">Meses</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="duration_value">Duración *</Label>
                                    <Input
                                        id="duration_value"
                                        type="number"
                                        min="1"
                                        value={formData.duration_value}
                                        onChange={(e) => setFormData(prev => ({ ...prev, duration_value: e.target.value }))}
                                        placeholder={`Número de ${formData.duration_type === 'days' ? 'días' : 'meses'}`}
                                        required={formData.isRecurring}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="paymentLink">Enlace de Pago</Label>
                        <Input
                            id="paymentLink"
                            type="url"
                            value={formData.paymentLink}
                            onChange={(e) => setFormData(prev => ({ ...prev, paymentLink: e.target.value }))}
                            placeholder="https://ejemplo.com/pago"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Descripción/Beneficios *</Label>
                        {formData.description.map((desc, index) => (
                            <div key={index} className="flex gap-2">
                                <Input
                                    value={desc}
                                    onChange={(e) => updateDescriptionField(index, e.target.value)}
                                    placeholder={`Beneficio ${index + 1}`}
                                    required={index === 0}
                                />
                                {formData.description.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => removeDescriptionField(index)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        ))}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addDescriptionField}
                            className="w-full"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Agregar beneficio
                        </Button>
                    </div>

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