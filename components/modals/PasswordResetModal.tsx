'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import axios from '@/lib/axios';

const resetPasswordSchema = z.object({
    newPassword: z
        .string()
        .min(8, 'La contraseña debe tener al menos 8 caracteres'),
    confirmPassword: z
        .string()
        .min(8, 'La contraseña debe tener al menos 8 caracteres'),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
});

type FormData = z.infer<typeof resetPasswordSchema>;

interface User {
    id: string;
    email: string;
    info: {
        name: string;
        lastName: string;
    };
}

interface PasswordResetModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
    userType: 'client' | 'admin' | 'barber';
    onPasswordReset?: () => void;
}

export default function PasswordResetModal({
                                               isOpen,
                                               onClose,
                                               user,
                                               userType,
                                               onPasswordReset
                                           }: PasswordResetModalProps) {
    const { data: session } = useSession();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const form = useForm<FormData>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            newPassword: '',
            confirmPassword: '',
        },
    });

    const onSubmit = async (data: FormData) => {
        if (!user || !session?.accessToken) return;

        setIsSubmitting(true);
        try {
            await axios.patch(
                `${process.env.NEXT_PUBLIC_API_URL}/auth/reset`,
                {
                    userId: user.id,
                    newPassword: data.newPassword,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                    },
                }
            );

            toast({
                title: "Contraseña actualizada",
                description: `La contraseña de ${user.info.name} ${user.info.lastName} ha sido actualizada exitosamente.`,
            });

            form.reset();
            onClose();
            onPasswordReset?.();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.response?.data?.details?.[0] || "No se pudo actualizar la contraseña",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        form.reset();
        onClose();
    };

    const getUserTypeLabel = () => {
        switch (userType) {
            case 'client': return 'del Cliente';
            case 'admin': return 'del Administrador';
            case 'barber': return 'del Barbero';
            default: return '';
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        Cambiar Contraseña {getUserTypeLabel()}
                    </DialogTitle>
                    {user && (
                        <p className="text-sm text-gray-600">
                            {user.info.name} {user.info.lastName} ({user.email})
                        </p>
                    )}
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="newPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nueva Contraseña</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Input
                                                {...field}
                                                type={showPassword ? 'text' : 'password'}
                                                placeholder="Ingrese la nueva contraseña"
                                                className="pr-10"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="confirmPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Confirmar Contraseña</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Input
                                                {...field}
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                placeholder="Confirme la nueva contraseña"
                                                className="pr-10"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            >
                                                {showConfirmPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleClose}
                                disabled={isSubmitting}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-luxor-accent hover:bg-luxor-accent/90"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Actualizando...
                                    </>
                                ) : (
                                    'Actualizar Contraseña'
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}