'use client';

import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';


interface Membership {
    id: string;
    startDate: string;
    endDate: string;
    maxUsages: number;
    remainingUsages: number;
    isActive: boolean;
    isCurrent: boolean;
    plan: {
        name: string;
        description: string[];
        paymentLink?: string | null;
    };
}

interface MembershipExpiredAlertProps {
    membership: Membership | null;
}

export default function MembershipExpiredAlert({ membership }: MembershipExpiredAlertProps) {
    const shouldShowAlert = membership && (!membership.isActive || membership.remainingUsages <= 0);

    if (!shouldShowAlert) {
        return null;
    }

    const handleRenewClick = () => {
        if (membership?.plan?.paymentLink) {
            window.open(membership.plan.paymentLink, '_blank', 'noopener,noreferrer');
        }
    };

    const hasPaymentLink = membership?.plan?.paymentLink;

    return (
        <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/50 rounded-lg p-4 sm:p-6 mb-6">
            <div className="space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-red-400">
                    🚨 Información importante
                </h2>

                <div className="text-gray-300 space-y-3 text-sm sm:text-base">
                    <p>
                        Tu membresía ha expirado o te has quedado sin cortes, puedes realizar el pago para su reactivación dando click en el botón de abajo 👇
                    </p>

                    <p>
                        Al momento de realizar el pago, debes enviar un pantallazo a WhatsApp del comprobante con tu nombre completo para poder verificarlo y activar tu membresía.
                    </p>

                    <p className="font-semibold">
                        ¡Muchas gracias!
                    </p>
                </div>

                {hasPaymentLink ? (
                    <Button
                        onClick={handleRenewClick}
                        className="w-full sm:w-auto bg-luxor-accent hover:bg-luxor-accent/90 text-white flex items-center justify-center gap-2"
                    >
                        <ExternalLink className="h-4 w-4" />
                        Renovar Membresía
                    </Button>
                ) : (
                    <div className="bg-gray-800/50 p-3 sm:p-4 rounded-lg border border-gray-600">
                        <p className="text-gray-400 text-xs sm:text-sm">
                            Para renovar tu membresía, contacta con nuestro equipo de atención al cliente.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}