'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import axios from 'axios';
import { Calendar as CalendarIcon, ArrowLeft } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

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

interface Plan {
    id: string;
    name: string;
    description: string[];
    price: number;
    isRecurring: boolean;
    isActive: boolean;
    monthlyLimit?: number;
}

type PaymentMethod = 'Efectivo' | 'Tarjeta' | 'Transferencia';

export default function PlanSalePage() {
    const router = useRouter();
    const { data: session } = useSession();
    const { toast } = useToast();

    const [clients, setClients] = useState<Client[]>([]);
    const [filteredClients, setFilteredClients] = useState<Client[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [plans, setPlans] = useState<Plan[]>([]);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
    const [startDate, setStartDate] = useState<Date | undefined>();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!session?.accessToken) return;

            setLoading(true);
            try {
                const [clientsResponse, plansResponse] = await Promise.all([
                    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/clients`, {
                        headers: { 'Authorization': `Bearer ${session.accessToken}` },
                    }),
                    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/plans`, {
                        headers: { 'Authorization': `Bearer ${session.accessToken}` },
                    }),
                ]);

                setClients(clientsResponse.data);
                setFilteredClients(clientsResponse.data);
                setPlans(plansResponse.data);
            } catch (error) {
                console.error('Error fetching data:', error);
                toast({
                    title: "Error",
                    description: "Error al cargar los datos",
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [session, toast]);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredClients(clients);
        } else {
            const filtered = clients.filter(client =>
                `${client.info?.name || ''} ${client.info?.lastName || ''}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (client.email || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredClients(filtered);
        }
    }, [searchTerm, clients]);

    const handleSubmit = async () => {
        if (!session?.accessToken || !session?.user?.id) {
            toast({
                title: "Error",
                description: "Sesión no válida",
                variant: "destructive",
            });
            return;
        }

        if (!selectedClient || !selectedPlan || !paymentMethod) {
            toast({
                title: "Error",
                description: "Por favor selecciona cliente, plan y método de pago",
                variant: "destructive",
            });
            return;
        }

        if (selectedPlan.isRecurring && !startDate) {
            toast({
                title: "Error",
                description: "Por favor selecciona una fecha de inicio para la membresía",
                variant: "destructive",
            });
            return;
        }

        setSubmitting(true);
        try {
            const saleDate = selectedPlan.isRecurring ? startDate || new Date() : new Date();

            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/purchases/plans`,
                {
                    userId: selectedClient.id,
                    planId: selectedPlan.id,
                    amount: parseFloat(selectedPlan.price.toString()),
                    paymentMethod: paymentMethod,
                    adminId: session.user.id,
                    startDate: saleDate,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                    },
                }
            );

            toast({
                title: "Éxito",
                description: selectedPlan.isRecurring
                    ? "Membresía creada exitosamente"
                    : "Servicio vendido exitosamente",
            });

            router.push('/dashboard');
        } catch (error: any) {
            console.error('Error processing sale:', error);

            const errorMessage = error?.response?.data?.message;
            let displayMessage = "Error al procesar la venta";

            if (errorMessage === "El cliente ya tiene este plan como membresía vigente. Debe ser un plan diferente.") {
                displayMessage = "Este cliente ya tiene esta membresía, renuévala o compra un plan diferente.";
            }

            toast({
                title: "Error",
                description: displayMessage,
                variant: "destructive",
            });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8 flex items-center justify-center">
                <p>Cargando...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Button
                        variant="ghost"
                        className="text-luxor-accent hover:text-luxor-accent/80 hover:bg-transparent p-0"
                        onClick={() => router.push('/dashboard')}
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </Button>
                    <h1 className="text-2xl font-bold">Nueva Venta - Plan</h1>
                </div>

                <div className="space-y-6">
                    <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                        <h2 className="text-xl font-semibold mb-4">1. Seleccionar Cliente</h2>
                        <div className="space-y-4">
                            <Input
                                placeholder="Buscar cliente por nombre o email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-[#1a1a1a] border-gray-600"
                            />

                            <div className="max-h-80 overflow-y-auto">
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
                                                <TableCell>
                                                    {client.info.name} {client.info.lastName}
                                                </TableCell>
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
                        <h2 className="text-xl font-semibold mb-4">2. Seleccionar Plan</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {plans.map((plan) => (
                                <Card
                                    key={plan.id}
                                    className={`cursor-pointer transition-colors ${
                                        selectedPlan?.id === plan.id
                                            ? 'border-luxor-accent bg-[#1a1a1a]'
                                            : 'border-gray-600 hover:border-gray-500'
                                    }`}
                                    onClick={() => setSelectedPlan(plan)}
                                >
                                    <CardHeader className="pb-2">
                                        <div className="flex justify-between items-start">
                                            <CardTitle className="text-lg">{plan.name}</CardTitle>
                                            <div className="flex gap-2">
                                                <Badge variant={plan.isRecurring ? "default" : "secondary"}>
                                                    {plan.isRecurring ? "Mensual" : "Único"}
                                                </Badge>
                                                {!plan.isActive && (
                                                    <Badge variant="destructive">Inactivo</Badge>
                                                )}
                                            </div>
                                        </div>
                                        <CardDescription className="text-2xl font-bold text-luxor-accent">
                                            ${plan.price.toLocaleString()}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-1 text-sm">
                                            {plan.description.slice(0, 3).map((item, index) => (
                                                <li key={index}>• {item}</li>
                                            ))}
                                        </ul>
                                        {plan.monthlyLimit && (
                                            <p className="text-sm text-gray-400 mt-2">
                                                Límite mensual: {plan.monthlyLimit} usos
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {selectedPlan?.isRecurring && (
                        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                            <h2 className="text-xl font-semibold mb-4">3. Fecha de Inicio</h2>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium mb-2">Seleccionar fecha de inicio de la membresía</label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className="w-full justify-start text-left font-normal bg-[#1a1a1a] border-gray-600"
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {startDate ? format(startDate, "PPP", { locale: es }) : "Seleccionar fecha de inicio"}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0 bg-[#1a1a1a] border-gray-600">
                                        <Calendar
                                            mode="single"
                                            selected={startDate}
                                            onSelect={setStartDate}
                                            defaultMonth={new Date()}
                                            disabled={(date) => {
                                                const today = new Date();
                                                today.setHours(0, 0, 0, 0);
                                                const compareDate = new Date(date);
                                                compareDate.setHours(0, 0, 0, 0);
                                                return compareDate < today;
                                            }}
                                            initialFocus
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>
                    )}

                    <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                        <h2 className="text-xl font-semibold mb-4">
                            {selectedPlan?.isRecurring ? "4. Método de Pago" : "3. Método de Pago"}
                        </h2>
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

                    {selectedClient && selectedPlan && (
                        <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                            <h2 className="text-xl font-semibold mb-4">
                                {selectedPlan.isRecurring ? "5. Resumen de la Venta" : "4. Resumen de la Venta"}
                            </h2>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Cliente:</span>
                                    <span>{selectedClient.info.name} {selectedClient.info.lastName}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Plan:</span>
                                    <span>{selectedPlan.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Tipo:</span>
                                    <span>{selectedPlan.isRecurring ? "Mensual" : "Único"}</span>
                                </div>
                                {selectedPlan.isRecurring && startDate && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Fecha de inicio:</span>
                                        <span>{format(startDate, "PPP", { locale: es })}</span>
                                    </div>
                                )}
                                {paymentMethod && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Método de pago:</span>
                                        <span>{paymentMethod}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-lg font-semibold border-t border-gray-600 pt-3">
                                    <span>Total:</span>
                                    <span className="text-luxor-accent">${selectedPlan.price.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end space-x-4">
                        <Button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="bg-luxor-accent hover:bg-luxor-accent/90 min-w-[200px]"
                        >
                            {submitting ? "Procesando..." : "Confirmar Venta"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}