'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, TrendingUp, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import BackButton from '@/components/ui/back-button';
interface Purchase {
    id: string;
    amount: number;
    createdAt: string;
    description: string;
    paymentMethod: string;
    user: {
        info: {
            name: string;
            lastName: string;
        };
    } | null;
    plan?: {
        name: string;
    };
}

interface Membership {
    id: string;
    amount: number;  // CAMBIAR: usar amount de purchase
    createdAt: string;
    description: string | null;
    user: {
        info: {
            name: string;
            lastName: string;
        };
    } | null;
    plan: {
        name: string;
        price: number;
    };
}

export default function DailyReportsPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const { toast } = useToast();
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [memberships, setMemberships] = useState<Membership[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session?.user?.role !== 'super') {
            router.push('/dashboard');
            return;
        }

        const fetchDailyData = async () => {
            if (!session?.accessToken) return;

            const today = new Date().toISOString().split('T')[0];

            try {
                const [purchasesResponse, planPurchasesResponse] = await Promise.all([
                    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/purchases`, {
                        params: { startDate: today, endDate: today, onlyProducts: 'true' },
                        headers: { 'Authorization': `Bearer ${session.accessToken}` },
                    }),
                    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/purchases/plans`, {
                        params: { startDate: today, endDate: today },
                        headers: { 'Authorization': `Bearer ${session.accessToken}` },
                    }),
                ]);

                setPurchases(purchasesResponse.data);
                setMemberships(planPurchasesResponse.data);
            } catch (error) {
                toast({
                    title: "Error",
                    description: "No se pudieron cargar los reportes del día",
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchDailyData();
    }, [session, router, toast]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const totalSales = purchases.reduce((sum, purchase) => sum + Number(purchase.amount), 0);
    const totalRenewals = memberships.reduce((sum, membership) => sum + Number(membership.amount), 0);
    const totalRevenue = totalSales + totalRenewals;

    if (loading) {
        return (
            <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8 flex items-center justify-center">
                <BackButton />
                <p>Cargando reportes...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8">
            <BackButton />
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-3 mb-6">
                    <Calendar className="h-8 w-8 text-luxor-accent" />
                    <h1 className="text-3xl font-bold">Reportes Diarios</h1>
                </div>
                <p className="text-gray-400 mb-6">
                    {new Date().toLocaleDateString('es-CO', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    })}
                </p>

                {/* Métricas principales */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <Card className="bg-[#121212] border-gray-700">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-luxor-accent">Ventas del Día</CardDescription>
                            <CardTitle className="text-3xl">{formatCurrency(totalSales)}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center text-sm text-gray-400">
                                <DollarSign className="h-4 w-4 mr-1" />
                                {purchases.length} ventas realizadas
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-[#121212] border-gray-700">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-luxor-accent">Renovaciones del Día</CardDescription>
                            <CardTitle className="text-3xl">{formatCurrency(totalRenewals)}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center text-sm text-gray-400">
                                <Users className="h-4 w-4 mr-1" />
                                {memberships.length} membresías renovadas
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-[#121212] border-gray-700">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-luxor-accent">Total del Día</CardDescription>
                            <CardTitle className="text-3xl">{formatCurrency(totalRevenue)}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center text-sm text-gray-400">
                                <TrendingUp className="h-4 w-4 mr-1" />
                                Ingresos totales
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Detalle de ventas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-[#121212] border-gray-700">
                        <CardHeader>
                            <CardTitle>Ventas Realizadas</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {purchases.length === 0 ? (
                                <p className="text-gray-400 text-center py-4">No hay ventas registradas hoy</p>
                            ) : (
                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                    {purchases.map((purchase) => (
                                        <div key={purchase.id} className="bg-[#1a1a1a] p-4 rounded-lg border border-gray-600">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <p className="font-semibold">
                                                        {purchase.user
                                                            ? `${purchase.user.info.name} ${purchase.user.info.lastName}`
                                                            : 'Cliente espontáneo'}
                                                    </p>
                                                    <p className="text-sm text-gray-400">
                                                        {purchase.plan ? purchase.plan.name : purchase.description}
                                                    </p>
                                                </div>
                                                <p className="text-luxor-accent font-bold">
                                                    {formatCurrency(purchase.amount)}
                                                </p>
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                {new Date(purchase.createdAt).toLocaleTimeString('es-CO')} • {purchase.paymentMethod}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="bg-[#121212] border-gray-700">
                        <CardHeader>
                            <CardTitle>Membresías Renovadas</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {memberships.length === 0 ? (
                                <p className="text-gray-400 text-center py-4">No hay renovaciones hoy</p>
                            ) : (
                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                    {memberships.map((membership) => (
                                        <div key={membership.id} className="bg-[#1a1a1a] p-4 rounded-lg border border-gray-600">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <p className="font-semibold">
                                                        {membership.user
                                                            ? `${membership.user.info.name} ${membership.user.info.lastName}`
                                                            : 'Cliente espontáneo'}
                                                    </p>
                                                    <p className="text-sm text-gray-400">
                                                        {membership.plan.name}
                                                    </p>
                                                </div>
                                                <p className="text-luxor-accent font-bold">
                                                    {formatCurrency(membership.amount)}
                                                </p>
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                {new Date(membership.createdAt).toLocaleTimeString('es-CO')}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}