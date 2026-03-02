'use client';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from "@/hooks/use-toast";
import axios from 'axios';

interface Membership {
    id: string;
    startDate: string;
    endDate: string;
    maxUsages: number;
    remainingUsages: number;
    isActive: boolean;
    isCurrent: boolean;
    isAuto: boolean;
    user: {
        email: string;
        info: {
            name: string;
            lastName: string;
            cellphone: string;
        };
    };
    plan: {
        name: string;
        isActive: boolean;
    };
}

interface MembershipEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    membership: Membership | null;
    onMembershipUpdated: (membership: Membership) => void;
}

export default function MembershipEditModal({
isOpen,
onClose,
membership,
onMembershipUpdated
}: MembershipEditModalProps) {
    const { data: session } = useSession();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'date' | 'usages' | 'auto'>('date');
    const [startDate, setStartDate] = useState<Date | undefined>(undefined);
    const [remainingUsages, setRemainingUsages] = useState('');
    const [isAuto, setIsAuto] = useState(false);


    useEffect(() => {
        if (membership && isOpen) {
            setStartDate(new Date(membership.startDate));
            setRemainingUsages(membership.remainingUsages.toString());
            setIsAuto(membership.isAuto);
        }
    }, [membership, isOpen]);

    const handleUpdateStartDate = async () => {
        if (!membership || !session?.accessToken || !startDate) return;

        setLoading(true);
        try {
            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/memberships/${membership.id}/start-date`,
                {
                    startDate: startDate.toISOString()
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            onMembershipUpdated({
                ...membership,
                ...response.data
            });

            toast({
                title: "Éxito",
                description: "Fecha de inicio actualizada correctamente",
            });
            onClose();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "No se pudo actualizar la fecha de inicio",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateUsages = async () => {
        if (!membership || !session?.accessToken) return;

        const usagesNumber = parseInt(remainingUsages);

        if (isNaN(usagesNumber) || usagesNumber < 0) {
            toast({
                title: "Error",
                description: "Los usos restantes deben ser un número válido mayor o igual a 0",
                variant: "destructive",
            });
            return;
        }

        if (usagesNumber > membership.maxUsages) {
            toast({
                title: "Error",
                description: `Los usos restantes no pueden ser mayores al límite del plan (${membership.maxUsages})`,
                variant: "destructive",
            });
            return;
        }

        setLoading(true);
        try {
            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/memberships/${membership.id}/usages`,
                {
                    remainingUsages: usagesNumber
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            onMembershipUpdated({
                ...membership,
                ...response.data
            });

            toast({
                title: "Éxito",
                description: "Usos restantes actualizados correctamente",
            });
            onClose();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "No se pudieron actualizar los usos restantes",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateIsAuto = async () => {
        if (!membership || !session?.accessToken) return;

        setLoading(true);
        try {
            const response = await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/memberships/${membership.id}/is-auto`,
                {
                    isAuto: isAuto
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            onMembershipUpdated({
                ...membership,
                ...response.data
            });

            toast({
                title: "Éxito",
                description: `Renovación automática ${isAuto ? 'activada' : 'desactivada'} correctamente`,
            });
            onClose();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.message || "No se pudo actualizar la renovación automática",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setStartDate(undefined);
        setRemainingUsages('');
        setIsAuto(false);
        setActiveTab('date');
        onClose();
    };

    if (!membership) return null;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Editar Membresía</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Tabs */}
                    <div className="flex border-b">
                        <button
                            className={`px-4 py-2 font-medium ${activeTab === 'date'
                                ? 'border-b-2 border-luxor-accent text-luxor-accent'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                            onClick={() => setActiveTab('date')}
                        >
                            Fecha de Inicio
                        </button>
                        <button
                            className={`px-4 py-2 font-medium ${activeTab === 'usages'
                                ? 'border-b-2 border-luxor-accent text-luxor-accent'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                            onClick={() => setActiveTab('usages')}
                        >
                            Usos Restantes
                        </button>
                        <button
                            className={`px-4 py-2 font-medium ${activeTab === 'auto'
                                ? 'border-b-2 border-luxor-accent text-luxor-accent'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                            onClick={() => setActiveTab('auto')}
                        >
                            Renovación Automática
                        </button>
                    </div>

                    {activeTab === 'date' && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Nueva Fecha de Inicio</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className="w-full justify-start text-left font-normal"
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {startDate ? format(startDate, "PPP", { locale: es }) : "Seleccionar fecha"}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0 calendar-all-white" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={startDate}
                                            onSelect={setStartDate}
                                            locale={es}
                                            initialFocus
                                        />
                                        <style dangerouslySetInnerHTML={{
                                            __html: `
                                                .calendar-all-white .rdp-day_disabled,
                                                .calendar-all-white .rdp-day_outside,
                                                .calendar-all-white .rdp-day,
                                                .calendar-all-white button[disabled] {
                                                    color: white !important;
                                                    opacity: 1 !important;
                                                }
                                                .calendar-all-white .rdp-day:hover,
                                                .calendar-all-white button:hover {
                                                    background-color: rgba(255, 255, 255, 0.1) !important;
                                                }
                                            `
                                        }} />
                                    </PopoverContent>
                                </Popover>
                                <p className="text-sm text-gray-500">
                                    Nota: La fecha de fin se actualizará automáticamente según la duración del plan. Puedes seleccionar fechas pasadas si es necesario.
                                </p>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={handleClose}>
                                    Cancelar
                                </Button>
                                <Button
                                    onClick={handleUpdateStartDate}
                                    className="bg-luxor-accent hover:bg-luxor-accent/90"
                                    disabled={loading || !startDate}
                                >
                                    {loading ? 'Actualizando...' : 'Actualizar Fecha'}
                                </Button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'usages' && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="remainingUsages">Usos Restantes</Label>
                                <Input
                                    id="remainingUsages"
                                    type="number"
                                    min="0"
                                    max={membership.maxUsages}
                                    value={remainingUsages}
                                    onChange={(e) => setRemainingUsages(e.target.value)}
                                    placeholder="Número de usos restantes"
                                />
                                <p className="text-sm text-gray-500">
                                    Actual: {membership.remainingUsages} de {membership.maxUsages} usos disponibles
                                </p>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={handleClose}>
                                    Cancelar
                                </Button>
                                <Button
                                    onClick={handleUpdateUsages}
                                    className="bg-luxor-accent hover:bg-luxor-accent/90"
                                    disabled={loading}
                                >
                                    {loading ? 'Actualizando...' : 'Actualizar Usos'}
                                </Button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'auto' && (
                        <div className="space-y-4">
                            <div>
                                <Label>Renovación Automática</Label>
                                <p className="text-sm text-gray-500 mb-4">
                                    Cuando está activada, la membresía se renovará automáticamente el día que vence.
                                </p>
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        id="isAuto"
                                        checked={isAuto}
                                        onChange={(e) => setIsAuto(e.target.checked)}
                                        className="w-4 h-4 accent-black bg-white border-gray-300 rounded focus:ring-2 focus:ring-black cursor-pointer"
                                    />
                                    <label
                                        htmlFor="isAuto"
                                        className="text-sm font-medium leading-none cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    >
                                        Activar renovación automática
                                    </label>
                                </div>
                            </div>
                            <Button
                                onClick={handleUpdateIsAuto}
                                disabled={loading}
                                className="w-full"
                            >
                                {loading ? 'Actualizando...' : 'Actualizar Renovación Automática'}
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}