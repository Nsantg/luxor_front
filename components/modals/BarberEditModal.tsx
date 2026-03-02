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
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import axios from 'axios';

interface Barber {
    id: string;
    name: string;
    lastName: string;
    description: string;
    imageUrl?: string;
    created_at: string;
    user: {
        id: string;
        email: string;
        info: {
            name: string;
            lastName: string;
        };
    };
}

interface BarberEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    barber: Barber | null;
    onBarberUpdated: (barber: Barber) => void;
}

export default function BarberEditModal({
isOpen,
onClose,
barber,
onBarberUpdated
}: BarberEditModalProps) {
    const { data: session } = useSession();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        name: '',
        lastName: '',
        description: '',
        imageUrl: ''
    });

    useEffect(() => {
        if (barber && isOpen) {
            setFormData({
                email: barber.user?.email || '',
                name: barber.name,
                lastName: barber.lastName,
                description: barber.description,
                imageUrl: barber.imageUrl || ''
            });
        }
    }, [barber, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!barber || !session?.accessToken) return;

        setLoading(true);
        try {
            const updateData = {
                name: formData.name,
                lastName: formData.lastName,
                description: formData.description,
                imageUrl: formData.imageUrl || null,
                email: formData.email
            };

            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/barbers/${barber.id}`,
                updateData,
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            onBarberUpdated({
                ...barber,
                ...response.data,
                user: {
                    ...barber.user,
                    email: formData.email,
                    info: {
                        ...barber.user.info,
                        name: formData.name,
                        lastName: formData.lastName
                    }
                }
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "No se pudo actualizar el barbero",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({
            email: '',
            name: '',
            lastName: '',
            description: '',
            imageUrl: ''
        });
        onClose();
    };

    if (!barber) return null;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Editar Barbero</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nombre *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Apellido *</Label>
                            <Input
                                id="lastName"
                                value={formData.lastName}
                                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Descripción *</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Descripción del barbero"
                            rows={3}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="imageUrl">URL de Imagen</Label>
                        <Input
                            id="imageUrl"
                            type="url"
                            value={formData.imageUrl}
                            onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                            placeholder="https://ejemplo.com/imagen.jpg"
                        />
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