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
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import axios from 'axios';

interface Client {
    id: string;
    email: string;
    created_at: string;
    info: {
        name: string;
        lastName: string;
        cellphone: string;
    };
}

interface ClientEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    client: Client | null;
    onClientUpdated: (client: Client) => void;
}

export default function ClientEditModal({
isOpen,
onClose,
client,
onClientUpdated
}: ClientEditModalProps) {
    const { data: session } = useSession();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        name: '',
        lastName: '',
        cellphone: '',
    });

    useEffect(() => {
        if (client && isOpen) {
            setFormData({
                email: client.email,
                name: client.info.name,
                lastName: client.info.lastName,
                cellphone: client.info.cellphone,
            });
        }
    }, [client, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!client || !session?.accessToken) return;

        setLoading(true);
        try {
            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/clients/${client.id}`,
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            onClientUpdated({
                ...client,
                email: formData.email,
                info: {
                    ...client.info,
                    name: formData.name,
                    lastName: formData.lastName,
                    cellphone: formData.cellphone
                }
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "No se pudo actualizar el cliente",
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
            cellphone: '',
        });
        onClose();
    };

    if (!client) return null;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Editar Cliente</DialogTitle>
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
                        <Label htmlFor="cellphone">Teléfono *</Label>
                        <Input
                            id="cellphone"
                            value={formData.cellphone}
                            onChange={(e) => setFormData(prev => ({ ...prev, cellphone: e.target.value }))}
                            required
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