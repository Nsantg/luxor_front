'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import BackButton from '@/components/ui/back-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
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

type PaymentMethod = 'Efectivo' | 'Tarjeta' | 'Transferencia';

export default function ProductSalePage() {
    const router = useRouter();
    const { data: session } = useSession();
    const { toast } = useToast();

    const [clients, setClients] = useState<Client[]>([]);
    const [filteredClients, setFilteredClients] = useState<Client[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
    const [amount, setAmount] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!session?.accessToken) return;

            setLoading(true);
            try {
                const clientsResponse = await axios.get<Client[]>(`${process.env.NEXT_PUBLIC_API_URL}/users/clients`, {
                    headers: { 'Authorization': `Bearer ${session.accessToken}` },
                });

                if (Array.isArray(clientsResponse.data)) {
                    setClients(clientsResponse.data);
                    setFilteredClients(clientsResponse.data);
                } else {
                    setClients([]);
                    setFilteredClients([]);
                    console.error('Clients data is not an array:', clientsResponse.data);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                toast({
                    title: "Error",
                    description: "Error al cargar los datos",
                    variant: "destructive",
                });
                setClients([]);
                setFilteredClients([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [session?.accessToken, toast]);

    useEffect(() => {
        const filtered = clients.filter(client =>
            `${client.info?.name || ''} ${client.info?.lastName || ''}`.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredClients(filtered);
    }, [searchTerm, clients]);

    const handleSubmit = async () => {
        if (!selectedClient || !paymentMethod || !amount || !description || !session?.user?.id || !session?.accessToken) {
            toast({
                title: "Error",
                description: "Por favor completa todos los campos",
                variant: "destructive",
            });
            return;
        }

        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            toast({
                title: "Error",
                description: "El monto debe ser un número válido mayor a 0",
                variant: "destructive",
            });
            return;
        }

        setSubmitting(true);
        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/purchases/products`,
                {
                    userId: selectedClient.id,
                    amount: numericAmount,
                    paymentMethod,
                    adminId: session.user.id,
                    description: description,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                    },
                }
            );

            toast({
                title: "Éxito",
                description: "Venta de producto realizada correctamente",
            });

            router.push('/dashboard');
        } catch (error) {
            console.error('Error processing sale:', error);
            toast({
                title: "Error",
                description: "Error al procesar la venta",
                variant: "destructive",
            });
        } finally {
            setSubmitting(false);
        }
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
                <h1 className="text-2xl font-bold mb-8">Nueva Venta - Producto</h1>

                <div className="space-y-6">
                    {/* Cliente */}
                    <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                        <h2 className="text-xl font-semibold mb-4">1. Seleccionar Cliente</h2>
                        <div className="space-y-4">
                            <Input
                                placeholder="Buscar cliente por nombre..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-[#1a1a1a] border-gray-600"
                            />

                            <div className="max-h-64 overflow-y-auto border border-gray-600 rounded-md">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nombre</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Teléfono</TableHead>
                                            <TableHead>Acción</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredClients.map((client) => (
                                            <TableRow key={client.id}>
                                                <TableCell>{client.info.name} {client.info.lastName}</TableCell>
                                                <TableCell>{client.email}</TableCell>
                                                <TableCell>{client.info.cellphone}</TableCell>
                                                <TableCell>
                                                    <Button
                                                        size="sm"
                                                        variant={selectedClient?.id === client.id ? "default" : "outline"}
                                                        onClick={() => setSelectedClient(client)}
                                                    >
                                                        {selectedClient?.id === client.id ? "Seleccionado" : "Seleccionar"}
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {selectedClient && (
                                <div className="p-4 bg-[#1a1a1a] rounded-lg border border-gray-600">
                                    <p className="font-semibold">Cliente seleccionado:</p>
                                    <p>{selectedClient.info.name} {selectedClient.info.lastName}</p>
                                    <p className="text-sm text-gray-400">{selectedClient.email}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                        <h2 className="text-xl font-semibold mb-4">2. Detalles del Producto</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Precio de Venta</label>
                                <Input
                                    type="number"
                                    placeholder="Ejemplo: 25000"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="bg-[#1a1a1a] border-gray-600"
                                    min="0"
                                    step="0.01"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Descripción de la Venta</label>
                                <Textarea
                                    placeholder="Ejemplo: Cera para cabello marca X, Loción aftershave, etc."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="bg-[#1a1a1a] border-gray-600"
                                    rows={4}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                        <h2 className="text-xl font-semibold mb-4">3. Método de Pago</h2>
                        <Select value={paymentMethod || ""} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                            <SelectTrigger className="bg-[#1a1a1a] border-gray-600">
                                <SelectValue placeholder="Selecciona método de pago" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Efectivo">Efectivo</SelectItem>
                                <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                                <SelectItem value="Transferencia">Transferencia</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {selectedClient && amount && description && (
                        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                            <h2 className="text-xl font-semibold mb-4">4. Resumen de la Venta</h2>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span>Cliente:</span>
                                    <span>{selectedClient.info.name} {selectedClient.info.lastName}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Descripción:</span>
                                    <span className="text-right max-w-xs">{description}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Método de Pago:</span>
                                    <span>{paymentMethod || "No seleccionado"}</span>
                                </div>
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total:</span>
                                    <span className="text-luxor-accent">
                        ${parseFloat(amount || '0').toLocaleString()}
                      </span>
                                </div>
                            </div>
                        </div>
                    )}

                    <Button
                        onClick={handleSubmit}
                        disabled={submitting || !selectedClient || !paymentMethod || !amount || !description}
                        className="w-full bg-luxor-accent hover:bg-luxor-accent/90"
                    >
                        {submitting ? "Procesando..." : "Realizar Venta"}
                    </Button>
                </div>
            </div>
        </div>
    );
}