"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Crown } from "lucide-react";
import axios from "axios";

interface Plan {
    id: string;
    name: string;
    description: string[];
    price: string;
    isRecurring: boolean;
    monthlyLimit?: number;
    isActive: boolean;
    createdAt: string;
}

type ServiceProps = {
    title: string;
    price: string | React.ReactNode;
    description: string | React.ReactNode;
    featured?: boolean;
    isRecurring: boolean;
};

const ServiceCard = ({
    title,
    price,
    description,
    featured,
    isRecurring,
}: ServiceProps) => {
    const handleWhatsAppClick = () => {
        window.open(
            "https://api.whatsapp.com/send/?phone=573215213554&text&type=phone_number&app_absent=0&wame_ctl=1",
            "_blank"
        );
    };

    return (
        <div
            className={`service-card bg-gradient-to-br from-[#0a0a0a] to-[#1a1a1a] rounded-xl overflow-hidden shadow-2xl transition-all duration-500 border relative group hover:scale-105 ${
                featured
                    ? "border-luxor-accent shadow-luxor-accent/20"
                    : "border-gray-800 hover:border-luxor-accent/50"
            }`}
        >
            {featured && (
                <div className="absolute top-4 right-4 bg-gradient-to-r from-luxor-accent to-gray-400 text-black px-4 py-2 rounded-full z-10 flex items-center gap-2 shadow-lg">
                    <Crown className="h-4 w-4" />
                    <span className="text-sm font-bold">Más Popular</span>
                </div>
            )}

            {/* Elegant header with plan name */}
            <div className="relative h-32 flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black">
                <div className="absolute inset-0 bg-gradient-to-br from-luxor-accent/5 to-transparent"></div>
                <h3 className="font-playfair text-3xl font-bold text-white text-center leading-tight tracking-wide relative z-10">
                    {title}
                </h3>
                {featured && (
                    <div className="absolute inset-0 bg-gradient-to-br from-luxor-accent/10 to-transparent"></div>
                )}
            </div>

            <div className="p-6 space-y-6">
                {/* Price section */}
                <div className="text-center">
                    {typeof price === "string" ? (
                        <div className="space-y-1">
                            <span className="text-luxor-accent font-bold text-3xl">
                                {price}
                            </span>
                            <p className="text-gray-400 text-sm">
                                {isRecurring ? "/mes" : "/servicio"}
                            </p>
                        </div>
                    ) : (
                        price
                    )}
                </div>

                {/* Description/Features */}
                <div className="space-y-3">
                    {typeof description === "string" ? (
                        <p className="text-gray-300">{description}</p>
                    ) : (
                        <div className="text-gray-300 space-y-2">
                            {description}
                        </div>
                    )}
                </div>

                {/* CTA Button */}
                <Button
                    variant={featured ? "default" : "outline"}
                    className={`w-full transition-all duration-300 ${
                        featured
                            ? "bg-gradient-to-r from-luxor-accent to-gray-400 hover:from-gray-400 hover:to-luxor-accent text-black font-bold shadow-lg hover:shadow-luxor-accent/25"
                            : "border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-black font-semibold"
                    }`}
                    onClick={handleWhatsAppClick}
                >
                    Comprar Ahora
                </Button>
            </div>
        </div>
    );
};

const Services = () => {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const response = await axios.get(
                    `${process.env.NEXT_PUBLIC_API_URL}/plans`
                );
                // Filter only active plans
                const activePlans = response.data.filter(
                    (plan: Plan) => plan.isActive === true
                );
                setPlans(activePlans);
            } catch (error) {
                console.error("Error fetching plans:", error);
                // Fallback to empty array if API fails
                setPlans([]);
            } finally {
                setLoading(false);
            }
        };

        fetchPlans();
    }, []);

    const formatPrice = (price: string, isRecurring: boolean) => {
        const numericPrice = parseFloat(price);
        const formattedPrice = new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            minimumFractionDigits: 0,
        }).format(numericPrice);

        return formattedPrice;
    };

    const shouldBeFeatured = (planName: string) => {
        return planName?.toLowerCase().includes("royal") || false;
    };

    if (loading) {
        return (
            <section id="services" className="py-24 bg-[#080808]">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <span className="text-luxor-accent uppercase tracking-wider text-sm font-medium">
                            Nuestros Servicios
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4 text-white">
                            Elige tu experiencia Luxor
                        </h2>
                        <div className="w-24 h-1 bg-luxor-accent mx-auto"></div>
                        <p className="mt-6 text-gray-300 max-w-2xl mx-auto">
                            Cargando nuestros servicios...
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    if (plans.length === 0) {
        return (
            <section id="services" className="py-24 bg-[#080808]">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <span className="text-luxor-accent uppercase tracking-wider text-sm font-medium">
                            Nuestros Servicios
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4 text-white">
                            Elige tu experiencia Luxor
                        </h2>
                        <div className="w-24 h-1 bg-luxor-accent mx-auto"></div>
                        <p className="mt-6 text-gray-300 max-w-2xl mx-auto">
                            No hay servicios disponibles en este momento.
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section id="services" className="py-24 bg-[#080808]">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <span className="text-luxor-accent uppercase tracking-wider text-sm font-medium">
                        Nuestros Servicios
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4 text-white">
                        Elige tu experiencia Luxor
                    </h2>
                    <div className="w-24 h-1 bg-luxor-accent mx-auto"></div>
                    <p className="mt-6 text-gray-300 max-w-2xl mx-auto">
                        Descubre nuestras membresías diseñadas para cada estilo
                        de vida. Desde cortes premium hasta beneficios
                        exclusivos, tú decides cómo vivir el lujo.
                    </p>
                </div>

                <div
                    className={`grid grid-cols-1 ${
                        plans.length === 2
                            ? "md:grid-cols-2 max-w-4xl mx-auto"
                            : "md:grid-cols-2 lg:grid-cols-3"
                    } gap-8 max-w-7xl mx-auto`}
                >
                    {plans.map((plan) => (
                        <ServiceCard
                            key={plan.id}
                            title={plan.name}
                            price={formatPrice(plan.price, plan.isRecurring)}
                            description={
                                <ul className="space-y-2">
                                    {plan.description.map((item, index) => (
                                        <li
                                            key={index}
                                            className="flex items-start gap-2"
                                        >
                                            <span className="text-luxor-accent mt-1">
                                                •
                                            </span>
                                            <span className="text-sm leading-relaxed">
                                                {item}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            }
                            featured={shouldBeFeatured(plan.name)}
                            isRecurring={plan.isRecurring}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Services;
