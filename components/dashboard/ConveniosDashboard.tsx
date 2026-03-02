'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Store, CheckCircle, Clock, Tag } from 'lucide-react';
import Image from 'next/image';
import axios from 'axios';

interface Partner {
    id: string;
    name: string;
    logoUrl?: string;
    partnershipDescription: string;
    createdAt: string;
    contactUrl?: string;
    contactNumber?: string;
}

interface Membership {
    id: string;
    isActive: boolean;
    endDate: string;
    startDate: string;
    remainingUsages: number;
    maxUsages: number;
    plan: {
        name: string;
        description: string[];
    };
}

interface ConveniosDashboardProps {
    onBack?: () => void;
}

export default function ConveniosDashboard({ onBack }: ConveniosDashboardProps) {
    const { data: session } = useSession();
    const router = useRouter();
    const { toast } = useToast();
    const [partners, setPartners] = useState<Partner[]>([]);
    const [userMemberships, setUserMemberships] = useState<Membership[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasActiveMembership, setHasActiveMembership] = useState(false);

    useEffect(() => {
        checkMembershipAndLoadData();
    }, [session?.accessToken]);

    const handleBackClick = () => {
        console.log('Back button clicked'); // Para debug
        if (onBack) {
            console.log('Calling onBack function'); // Para debug
            onBack();
        } else {
            console.log('Using router.push'); // Para debug
            router.push('/dashboard');
        }
    };

    const checkMembershipAndLoadData = async () => {
        if (!session?.accessToken) return;

        try {
            const membershipResponse = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/memberships/user/${session.user.id}`,
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                    },
                }
            );

            let memberships = membershipResponse.data;

            if (!Array.isArray(memberships)) {
                memberships = memberships ? [memberships] : [];
            }

            setUserMemberships(memberships);

            const activeMembership = memberships.some((membership: Membership) => membership.isActive);
            setHasActiveMembership(activeMembership);

            if (!activeMembership) {
                toast({
                    title: "Acceso denegado",
                    description: "Necesitas una membresía activa para acceder a los convenios.",
                    variant: "destructive",
                });
                handleBackClick();
                return;
            }

            const partnersResponse = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/partners`,
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                    },
                }
            );

            setPartners(partnersResponse.data);
        } catch (error) {
            console.error('Error al cargar datos:', error);
            toast({
                title: "Error",
                description: "No se pudieron cargar los convenios disponibles.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="text-white">Cargando convenios...</div>
            </div>
        );
    }

    if (!hasActiveMembership) {
        return (
            <div className="text-center py-8">
                <Store className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Acceso Restringido</h2>
                <p className="text-gray-400 mb-4">
                    Necesitas una membresía activa para acceder a los convenios exclusivos.
                </p>
                <Button
                    onClick={handleBackClick}
                    className="bg-luxor-accent hover:bg-luxor-accent/90"
                >
                    Volver al Dashboard
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    className="text-luxor-accent hover:text-luxor-accent/80 hover:bg-transparent p-0"
                    onClick={handleBackClick}
                >
                    <ArrowLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-2xl sm:text-3xl font-bold">Convenios y Beneficios</h1>
            </div>

            <div className="bg-gradient-to-r from-green-500/20 to-luxor-accent/20 p-6 rounded-lg border border-green-500/50">
                <div className="flex items-center gap-4 mb-4">
                    <div className="bg-green-500/20 p-3 rounded-full">
                        <CheckCircle className="h-8 w-8 text-green-500" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-green-400">Membresía Verificada</h2>
                        <p className="text-gray-300">Tienes acceso a todos los beneficios exclusivos</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {userMemberships
                        .filter(membership => membership.isActive)
                        .map((membership, index) => (
                            <div key={membership.id} className="bg-black/30 p-4 rounded-lg">
                                <h3 className="font-semibold text-luxor-accent">{membership.plan.name}</h3>
                                <p className="text-sm text-gray-400">
                                    Vigente hasta: {new Date(membership.endDate).toLocaleDateString('es-ES')}
                                </p>
                            </div>
                        ))}
                </div>
            </div>

            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
                <h3 className="text-lg font-bold mb-4">¿Cómo usar tus beneficios?</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                        <div className="bg-luxor-accent/20 p-3 rounded-full w-fit mx-auto mb-3">
                            <CheckCircle className="h-6 w-6 text-luxor-accent" />
                        </div>
                        <h4 className="font-semibold mb-2">1. Verifica tu membresía</h4>
                        <p className="text-sm text-gray-400">Tu membresía debe estar activa y vigente</p>
                    </div>
                    <div className="text-center">
                        <div className="bg-luxor-accent/20 p-3 rounded-full w-fit mx-auto mb-3">
                            <Store className="h-6 w-6 text-luxor-accent" />
                        </div>
                        <h4 className="font-semibold mb-2">2. Visita el comercio</h4>
                        <p className="text-sm text-gray-400">Dirígete al comercio aliado de tu elección</p>
                    </div>
                    <div className="text-center">
                        <div className="bg-luxor-accent/20 p-3 rounded-full w-fit mx-auto mb-3">
                            <Tag className="h-6 w-6 text-luxor-accent" />
                        </div>
                        <h4 className="font-semibold mb-2">3. Presenta tu membresía</h4>
                        <p className="text-sm text-gray-400">Muestra tu membresía para acceder al descuento</p>
                    </div>
                </div>
            </div>

            <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Store className="h-6 w-6 text-luxor-accent" />
                    Comercios Aliados Disponibles
                </h2>

                {partners.length === 0 ? (
                    <div className="bg-[#121212] p-8 rounded-lg border border-gray-700 text-center">
                        <Store className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">Próximamente</h3>
                        <p className="text-gray-400">
                            Estamos trabajando para traerte los mejores convenios y descuentos exclusivos.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {partners.map((partner) => (
                            <div
                                key={partner.id}
                                className="bg-[#121212] p-6 rounded-lg border border-gray-700 hover:border-luxor-accent/50 transition-all duration-300 hover:shadow-lg"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-white mb-2">{partner.name}</h3>
                                        <div className="flex items-center gap-1 mb-2">
                                            <Tag className="h-4 w-4 text-luxor-accent" />
                                            <span className="text-sm text-luxor-accent font-medium">Beneficio Exclusivo</span>
                                        </div>
                                    </div>
                                    <div className="bg-luxor-accent/20 rounded-full w-16 h-16 flex items-center justify-center relative overflow-hidden">
                                        {partner.logoUrl ? (
                                            <Image
                                                src={partner.logoUrl}
                                                alt={`Logo de ${partner.name}`}
                                                fill
                                                className="object-cover rounded-full"
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.style.display = 'none';
                                                }}
                                            />
                                        ) : (
                                            <Store className="h-8 w-8 text-luxor-accent" />
                                        )}
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <p className="text-gray-300 text-sm leading-relaxed">
                                        {partner.partnershipDescription}
                                    </p>
                                    {(partner.contactNumber || partner.contactUrl) && (
                                        <div className="mt-4 pt-4 border-t border-gray-700">
                                            <h4 className="text-sm font-semibold text-luxor-accent mb-3">Información de Contacto</h4>
                                            <div className="space-y-3">
                                                {partner.contactNumber && (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2 h-2 bg-luxor-accent rounded-full"></div>
                                                        <span className="text-sm text-gray-300">
                        Teléfono: {partner.contactNumber}
                    </span>
                                                    </div>
                                                )}
                                                {partner.contactUrl && (
                                                    <div className="flex justify-start">
                                                        <a
                                                            href={partner.contactUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center px-3 py-2 bg-luxor-accent/20 hover:bg-luxor-accent/30 text-luxor-accent hover:text-white border border-luxor-accent/30 hover:border-luxor-accent rounded-md text-sm font-medium transition-all duration-200 gap-2"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                            </svg>
                                                            Contacto
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <Clock className="h-4 w-4" />
                                        <span>Beneficio válido con membresía activa</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        <span>Verificación automática</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}