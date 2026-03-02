'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useSession } from 'next-auth/react';
import { Eye, EyeOff } from 'lucide-react';
import axios from '@/lib/axios';
import { AxiosError } from 'axios';

interface BarberFormData {
    email: string;
    password: string;
    name: string;
    lastName: string;
    description: string;
}

interface BarberRegisterFormProps {
    onSuccess: () => void;
    onError: (error: string) => void;
}

export default function BarberRegisterForm({ onSuccess, onError }: BarberRegisterFormProps) {
    const { data: session } = useSession();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<BarberFormData>();

    const onSubmit = async (data: BarberFormData) => {
        if (!session?.accessToken) {
            onError('No hay sesión activa');
            return;
        }

        setIsSubmitting(true);
        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/auth/register/barber`,
                {
                    email: data.email,
                    password: data.password,
                    name: data.name,
                    lastName: data.lastName,
                    description: data.description,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            onSuccess();
        } catch (error) {
            const axiosError = error as AxiosError<{ details?: string[] }>;
            if (axiosError.response?.data?.details && axiosError.response.data.details.length > 0) {
                onError(axiosError.response.data.details[0]);
            } else {
                onError('Error al registrar barbero');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input
                    id="email"
                    type="email"
                    className="mt-1"
                    {...register('email', {
                        required: 'El correo es requerido',
                        pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Correo inválido'
                        }
                    })}
                />
                {errors.email && (
                    <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                    <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        className="mt-1 pr-10"
                        {...register('password', {
                            required: 'La contraseña es requerida',
                            minLength: {
                                value: 8,
                                message: 'La contraseña debe tener al menos 8 caracteres'
                            }
                        })}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-1 h-9 px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                        ) : (
                            <Eye className="h-4 w-4" />
                        )}
                    </Button>
                </div>
                {errors.password && (
                    <p className="text-sm text-red-500 mt-1">{errors.password.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="name">Nombres</Label>
                <Input
                    id="name"
                    type="text"
                    className="mt-1"
                    {...register('name', {
                        required: 'El nombre es requerido'
                    })}
                />
                {errors.name && (
                    <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="lastName">Apellidos</Label>
                <Input
                    id="lastName"
                    type="text"
                    className="mt-1"
                    {...register('lastName', {
                        required: 'El apellido es requerido'
                    })}
                />
                {errors.lastName && (
                    <p className="text-sm text-red-500 mt-1">{errors.lastName.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                    id="description"
                    className="mt-1"
                    {...register('description', {
                        required: 'La descripción es requerida'
                    })}
                />
                {errors.description && (
                    <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>
                )}
            </div>

            <Button
                type="submit"
                className="w-full bg-luxor-accent hover:bg-luxor-accent/90"
                disabled={isSubmitting}
            >
                {isSubmitting ? 'Registrando...' : 'Registrar Barbero'}
            </Button>
        </form>
    );
}