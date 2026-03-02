'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import BackButton from '@/components/ui/back-button';
import { PaymentMethod } from '@/types/payment-method';
import axios from 'axios';

interface User {
    id: string;
    email: string;
    info: {
        name: string;
        lastName: string;
        cellphone?: string;
    };
}

interface InventoryItem {
    id: string;
    productName: string;
    price: number;
    stock: number;
}

export default function InventoryProductSalePage() {
    const router = useRouter();
    const { data: session } = useSession();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [clients, setClients] = useState<User[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [selectedClient, setSelectedClient] = useState<User | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null);
    const [quantity, setQuantity] = useState('1');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        if (session?.accessToken) {
            fetchClients();
            fetchInventory();
        }
    }, [session?.accessToken]);

    const filteredClients = clients.filter(client =>
        (client.info?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.info?.lastName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (client.info?.cellphone && client.info.cellphone.includes(searchTerm))
    );

    const fetchClients = async () => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/users/clients`,
                {
                    headers: {
                        'Authorization': `Bearer ${session?.accessToken}`,
                    },
                }
            );
            setClients(response.data);
        } catch (error) {
            toast({
                title: "Error",
                description: "No se pudieron cargar los clientes",
                variant: "destructive",
            });
        }
    };

    const fetchInventory = async () => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/inventory`,
                {
                    headers: {
                        'Authorization': `Bearer ${session?.accessToken}`,
                    },
                }
            );
            setInventory(response.data.filter((item: InventoryItem) => item.stock > 0));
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

    const calculateTotal = () => {
        if (!selectedProduct || !quantity) return 0;
        return selectedProduct.price * parseInt(quantity);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedClient) {
            toast({
                title: "Error",
                description: "Selecciona un cliente",
                variant: "destructive",
            });
            return;
        }

        if (!selectedProduct) {
            toast({
                title: "Error",
                description: "Selecciona un producto",
                variant: "destructive",
            });
            return;
        }

        if (!paymentMethod) {
            toast({
                title: "Error",
                description: "Selecciona un método de pago",
                variant: "destructive",
            });
            return;
        }

        const numericQuantity = parseInt(quantity);
        if (numericQuantity <= 0 || numericQuantity > selectedProduct.stock) {
            toast({
                title: "Error",
                description: `La cantidad debe ser entre 1 y ${selectedProduct.stock}`,
                variant: "destructive",
            });
            return;
        }

        setSubmitting(true);
        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/inventory/sales`,
                {
                    userId: selectedClient.id,
                    inventoryId: selectedProduct.id,
                    quantity: numericQuantity,
                    paymentMethod,
                    adminId: session?.user.id,
                    description: description || `${numericQuantity}x ${selectedProduct.productName}`,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session?.accessToken}`,
                    },
                }
            );

            toast({
                title: "Éxito",
                description: "Venta de producto realizada correctamente",
            });

            router.push('/dashboard');
        } catch (error: any) {
            console.error('Error processing sale:', error);
            toast({
                title: "Error",
                description: error.response?.data?.message || "Error al procesar la venta",
                variant: "destructive",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8 flex items-center justify-center">
                <BackButton />
                <p>Cargando...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8">
            <BackButton />
            <div className="max-w-4xl mx-auto">
                <h1 className="text-2xl font-bold mb-8">Nueva Venta - Productos del Inventario</h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                        <h2 className="text-xl font-semibold mb-4">1. Seleccionar Cliente</h2>
                        <div className="space-y-4">
                            <Input
                                placeholder="Buscar cliente por nombre, email o teléfono..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-[#1a1a1a] border-gray-600"
                            />

                            <div className="max-h-80 overflow-y-auto border border-gray-600 rounded-md">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nombre</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Teléfono</TableHead>
                                            <TableHead className="text-center">Acción</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredClients.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center text-gray-400">
                                                    {searchTerm ? 'No se encontraron clientes con ese criterio de búsqueda' : 'No hay clientes disponibles'}
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredClients.map((client) => (
                                                <TableRow key={client.id}>
                                                    <TableCell>
                                                        {client.info.name} {client.info.lastName}
                                                    </TableCell>
                                                    <TableCell>{client.email || 'Sin email'}</TableCell>
                                                    <TableCell>{client.info.cellphone || 'Sin teléfono'}</TableCell>
                                                    <TableCell className="text-center">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant={selectedClient?.id === client.id ? "default" : "outline"}
                                                            onClick={() => setSelectedClient(client)}
                                                        >
                                                            {selectedClient?.id === client.id ? "Seleccionado" : "Seleccionar"}
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {selectedClient && (
                                <div className="p-4 bg-[#1a1a1a] rounded-lg border border-gray-600">
                                    <p className="font-semibold">Cliente seleccionado:</p>
                                    <p>{selectedClient.info.name} {selectedClient.info.lastName}</p>
                                    <p className="text-sm text-gray-400">{selectedClient.email || 'Sin email'}</p>
                                    {selectedClient.info.cellphone && (
                                        <p className="text-sm text-gray-400">{selectedClient.info.cellphone}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                        <h2 className="text-xl font-semibold mb-4">2. Seleccionar Producto</h2>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Producto</TableHead>
                                        <TableHead>Precio</TableHead>
                                        <TableHead>Stock</TableHead>
                                        <TableHead className="text-center">Acción</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {inventory.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center text-gray-400">
                                                No hay productos disponibles en inventario
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        inventory.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell>{item.productName}</TableCell>
                                                <TableCell>{formatCurrency(item.price)}</TableCell>
                                                <TableCell>{item.stock}</TableCell>
                                                <TableCell className="text-center">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant={selectedProduct?.id === item.id ? "default" : "outline"}
                                                        onClick={() => setSelectedProduct(item)}
                                                    >
                                                        {selectedProduct?.id === item.id ? "Seleccionado" : "Seleccionar"}
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {selectedProduct && (
                            <div className="p-4 bg-[#1a1a1a] rounded-lg border border-gray-600 mt-4">
                                <p className="font-semibold">Producto seleccionado:</p>
                                <p>{selectedProduct.productName}</p>
                                <p className="text-sm text-gray-400">
                                    Precio: {formatCurrency(selectedProduct.price)} | Stock disponible: {selectedProduct.stock}
                                </p>
                            </div>
                        )}
                    </div>

                    {selectedProduct && (
                        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                            <h2 className="text-xl font-semibold mb-4">3. Cantidad</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Cantidad a vender</label>
                                    <Input
                                        type="number"
                                        placeholder="1"
                                        value={quantity}
                                        onChange={(e) => setQuantity(e.target.value)}
                                        className="bg-[#1a1a1a] border-gray-600 max-w-xs"
                                        min="1"
                                        max={selectedProduct.stock}
                                    />
                                    <p className="text-sm text-gray-400 mt-1">
                                        Stock disponible: {selectedProduct.stock}
                                    </p>
                                </div>

                                <div className="p-4 bg-[#1a1a1a] rounded-lg border border-gray-600">
                                    <p className="font-semibold">Total a cobrar:</p>
                                    <p className="text-2xl text-luxor-accent">{formatCurrency(calculateTotal())}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                        <h2 className="text-xl font-semibold mb-4">4. Método de Pago</h2>
                        <Select value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                            <SelectTrigger className="bg-[#1a1a1a] border-gray-600">
                                <SelectValue placeholder="Selecciona método de pago" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={PaymentMethod.EFECTIVO}>Efectivo</SelectItem>
                                <SelectItem value={PaymentMethod.TARJETA}>Tarjeta</SelectItem>
                                <SelectItem value={PaymentMethod.TRANSFERENCIA}>Transferencia</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            className="bg-luxor-accent hover:bg-luxor-accent/90 px-8"
                            disabled={submitting || !selectedClient || !selectedProduct || !paymentMethod}
                        >
                            {submitting ? 'Procesando...' : 'Procesar Venta'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}