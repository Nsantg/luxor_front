'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { useSession } from 'next-auth/react';
import { Edit2, Trash2 } from 'lucide-react';
import axios from 'axios';

interface Inventory {
    id: string;
    productName: string;
    price: number;
    stock: number;
    createdAt: string;
}

interface InventoryListModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function InventoryListModal({ isOpen, onClose }: InventoryListModalProps) {
    const { data: session } = useSession();
    const [inventory, setInventory] = useState<Inventory[]>([]);
    const [loading, setLoading] = useState(false);
    const [editingItem, setEditingItem] = useState<Inventory | null>(null);
    const [editData, setEditData] = useState({ productName: '', price: '', stock: '' });

    useEffect(() => {
        if (isOpen) {
            fetchInventory();
        }
    }, [isOpen]);

    const fetchInventory = async () => {
        if (!session?.accessToken) return;

        setLoading(true);
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/inventory`,
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                    },
                }
            );
            setInventory(response.data);
        } catch (error) {
            toast({
                title: "Error",
                description: "No se pudo cargar el inventario",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item: Inventory) => {
        setEditingItem(item);
        setEditData({
            productName: item.productName,
            price: item.price.toString(),
            stock: item.stock.toString()
        });
    };

    const handleSaveEdit = async () => {
        if (!editingItem) return;

        const numericPrice = parseFloat(editData.price);
        const numericStock = parseInt(editData.stock);

        if (!editData.productName || numericPrice <= 0 || numericStock < 0) {
            toast({
                title: "Error",
                description: "Datos inválidos",
                variant: "destructive",
            });
            return;
        }

        try {
            await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/inventory/${editingItem.id}`,
                {
                    productName: editData.productName,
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
                description: "Producto actualizado correctamente",
            });

            setEditingItem(null);
            fetchInventory();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "Error al actualizar el producto",
                variant: "destructive",
            });
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) return;

        try {
            await axios.delete(
                `${process.env.NEXT_PUBLIC_API_URL}/inventory/${id}`,
                {
                    headers: {
                        'Authorization': `Bearer ${session?.accessToken}`,
                    },
                }
            );

            toast({
                title: "Éxito",
                description: "Producto eliminado correctamente",
            });

            fetchInventory();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "Error al eliminar el producto",
                variant: "destructive",
            });
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Gestión de Inventario</DialogTitle>
                </DialogHeader>

                {loading ? (
                    <div className="flex justify-center items-center py-8">
                        <p>Cargando inventario...</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Producto</TableHead>
                                    <TableHead>Precio</TableHead>
                                    <TableHead>Stock</TableHead>
                                    <TableHead className="text-center">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {inventory.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            {editingItem?.id === item.id ? (
                                                <Input
                                                    value={editData.productName}
                                                    onChange={(e) => setEditData({...editData, productName: e.target.value})}
                                                    className="bg-[#1a1a1a] border-gray-600"
                                                />
                                            ) : (
                                                item.productName
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {editingItem?.id === item.id ? (
                                                <Input
                                                    type="number"
                                                    value={editData.price}
                                                    onChange={(e) => setEditData({...editData, price: e.target.value})}
                                                    className="bg-[#1a1a1a] border-gray-600"
                                                />
                                            ) : (
                                                formatCurrency(item.price)
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {editingItem?.id === item.id ? (
                                                <Input
                                                    type="number"
                                                    value={editData.stock}
                                                    onChange={(e) => setEditData({...editData, stock: e.target.value})}
                                                    className="bg-[#1a1a1a] border-gray-600"
                                                />
                                            ) : (
                                                item.stock
                                            )}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {editingItem?.id === item.id ? (
                                                <div className="flex gap-2 justify-center">
                                                    <Button
                                                        size="sm"
                                                        className="bg-green-600 hover:bg-green-700"
                                                        onClick={handleSaveEdit}
                                                    >
                                                        Guardar
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => setEditingItem(null)}
                                                    >
                                                        Cancelar
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="flex gap-2 justify-center">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleEdit(item)}
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => handleDelete(item.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}