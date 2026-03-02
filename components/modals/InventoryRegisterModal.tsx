'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { useSession } from 'next-auth/react';
import axios from 'axios';

interface InventoryRegisterModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function InventoryRegisterModal({ isOpen, onClose }: InventoryRegisterModalProps) {
    const { data: session } = useSession();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        productName: '',
        price: '',
        stock: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.productName || !formData.price || !formData.stock) {
            toast({
                title: "Error",
                description: "Todos los campos son obligatorios",
                variant: "destructive",
            });
            return;
        }

        const numericPrice = parseFloat(formData.price);
        const numericStock = parseInt(formData.stock);

        if (numericPrice <= 0 || numericStock < 0) {
            toast({
                title: "Error",
                description: "El precio debe ser mayor a 0 y el stock no puede ser negativo",
                variant: "destructive",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/inventory`,
                {
                    productName: formData.productName,
                    price: numericPrice,
                    stock: numericStock,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session?.accessToken}`,
                    },
                }
            );

            toast({
                title: "Éxito",
                description: "Producto agregado al inventario correctamente",
            });

            setFormData({ productName: '', price: '', stock: '' });
            onClose();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "Error al agregar el producto",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Agregar Producto al Inventario</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Nombre del Producto</label>
                        <Input
                            type="text"
                            placeholder="Ej: Cera para cabello"
                            value={formData.productName}
                            onChange={(e) => handleInputChange('productName', e.target.value)}
                            className="bg-[#1a1a1a] border-gray-600"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Precio</label>
                        <Input
                            type="number"
                            placeholder="25000"
                            value={formData.price}
                            onChange={(e) => handleInputChange('price', e.target.value)}
                            className="bg-[#1a1a1a] border-gray-600"
                            min="0"
                            step="0.01"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Stock Inicial</label>
                        <Input
                            type="number"
                            placeholder="10"
                            value={formData.stock}
                            onChange={(e) => handleInputChange('stock', e.target.value)}
                            className="bg-[#1a1a1a] border-gray-600"
                            min="0"
                        />
                    </div>

                    <div className="flex gap-2 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="flex-1"
                            disabled={isSubmitting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 bg-luxor-accent hover:bg-luxor-accent/90"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Agregando...' : 'Agregar Producto'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}