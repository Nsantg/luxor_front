"use client";

import { useEffect, useState } from 'react';
import { Handshake } from 'lucide-react';
import Image from 'next/image';
import axios from 'axios';

interface Partner {
    id: string;
    name: string;
    logoUrl?: string;
    createdAt: string;
}

const PartnerCard = ({ partner }: { partner: Partner }) => {
    return (
        <div className="group relative bg-gradient-to-br from-[#0a0a0a] to-[#1a1a1a] rounded-xl overflow-hidden shadow-2xl transition-all duration-500 border border-gray-800 hover:border-luxor-accent/50 hover:scale-105">

            <div className="relative z-10 transition-all duration-300 group-hover:opacity-0">
                <div className="relative h-40 flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black">
                    <div className="absolute inset-0 bg-gradient-to-br from-luxor-accent/5 to-transparent"></div>

                    <div className="relative z-10 w-24 h-24 rounded-full bg-luxor-accent/20 flex items-center justify-center overflow-hidden border-2 border-luxor-accent/30">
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
                            <Handshake className="h-12 w-12 text-luxor-accent" />
                        )}
                    </div>
                </div>

                <div className="p-6 space-y-4">
                    <div className="text-center">
                        <h3 className="font-playfair text-xl font-bold text-white leading-tight tracking-wide">
                            {partner.name}
                        </h3>
                        <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-luxor-accent to-transparent mx-auto mt-2"></div>
                    </div>

                    <div className="flex justify-center">
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-luxor-accent/20 border border-luxor-accent/30">
                            <Handshake className="h-3 w-3 text-luxor-accent" />
                            <span className="text-xs font-medium text-luxor-accent">Aliado Exclusivo</span>
                        </span>
                    </div>
                </div>
            </div>

            <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-gray-700 to-zinc-900 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center p-6">
                <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-white/10"></div>
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                <div className="absolute bottom-0 right-0 w-full h-px bg-gradient-to-l from-transparent via-white/15 to-transparent"></div>

                <div className="text-center text-white relative z-10">
                    <h4 className="font-playfair text-2xl font-bold mb-4 text-white leading-tight drop-shadow-lg">
                        {partner.name}
                    </h4>

                    <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-white/60 to-transparent mx-auto mb-4"></div>

                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full border border-white/20 backdrop-blur-sm">
                        <span className="text-white font-medium text-xs">✓ Aliado Verificado</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Partners = () => {
    const [partners, setPartners] = useState<Partner[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPartners = async () => {
            try {
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/partners`);
                setPartners(response.data);
            } catch (error) {
                console.error('Error fetching partners:', error);
                setPartners([]);
            } finally {
                setLoading(false);
            }
        };

        fetchPartners();
    }, []);

    if (loading || partners.length === 0) {
        return null;
    }

    const getGridClasses = () => {
        if (partners.length === 1) {
            return 'grid grid-cols-1 gap-6 max-w-sm mx-auto';
        } else if (partners.length === 2) {
            return 'grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-2xl mx-auto';
        } else if (partners.length === 3) {
            return 'grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8 max-w-4xl mx-auto';
        } else {
            return 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8 max-w-7xl mx-auto';
        }
    };

    return (
        <section className="py-24 bg-[#080808]">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <span className="text-luxor-accent uppercase tracking-wider text-sm font-medium">
                        Nuestros Aliados
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4 text-white">
                        Comercios Aliados Exclusivos
                    </h2>
                    <div className="w-24 h-1 bg-luxor-accent mx-auto"></div>
                    <p className="mt-6 text-gray-300 max-w-2xl mx-auto">
                        Disfruta de beneficios exclusivos en nuestros comercios aliados.
                        Con tu membresía activa accedes a descuentos y promociones especiales.
                    </p>
                </div>

                <div className={getGridClasses()}>
                    {partners.map((partner) => (
                        <PartnerCard key={partner.id} partner={partner} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Partners;