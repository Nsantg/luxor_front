'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useSession } from 'next-auth/react';
import axios from '@/lib/axios';
import { AxiosError } from 'axios';

interface RegisterFormData {
    email?: string;
    password?: string;
    name: string;
    lastName: string;
    cellphone: string;
    isAffiliated: boolean;
}

interface RegisterFormProps {
    type: 'admin' | 'client';
    onSuccess: () => void;
    onError: (error: string) => void;
}

export default function RegisterForm({ type, onSuccess, onError }: RegisterFormProps) {
    const { data: session } = useSession();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAffiliated, setIsAffiliated] = useState(false);

    const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<RegisterFormData>({
        defaultValues: {
            isAffiliated: false
        }
    });

    const watchIsAffiliated = watch('isAffiliated');

    const onSubmit = async (data: RegisterFormData) => {
        if (!session?.accessToken) {
            onError('No hay sesión activa');
            return;
        }

        if (type === 'client' && data.isAffiliated && !data.password) {
            onError('La contraseña es requerida para clientes afiliados');
            return;
        }

        setIsSubmitting(true);
        try {
            const requestData: any = {
                name: data.name,
                lastName: data.lastName,
                cellphone: data.cellphone
            };


            if (data.email && data.email.trim() !== '') {
                requestData.email = data.email;
            }

            if (type === 'client') {
                requestData.isAffiliated = data.isAffiliated;
                if (data.isAffiliated && data.password) {
                    requestData.password = data.password;
                }
            } else {
                requestData.password = data.password;
            }

            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/auth/register/${type}`,
                requestData,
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
                onError('Error al registrar usuario');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAffiliatedChange = (checked: boolean) => {
        setIsAffiliated(checked);
        setValue('isAffiliated', checked);
        if (!checked) {
            setValue('password', '');
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
                <Label htmlFor="email" className="text-white">
                    Correo Electrónico {type === 'client' && '(Opcional)'}
                </Label>
                <Input
                    id="email"
                    type="email"
                    className="mt-1 bg-[#080808] border-gray-700 text-white placeholder:text-gray-500 focus:border-luxor-accent"
                    {...register('email', {
                        required: type === 'admin' ? 'El correo es requerido' : false,
                        pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Correo inválido'
                        },
                        validate: (value) => {
                            if (value && value.trim() === '') {
                                return true;
                            }
                            return true;
                        }
                    })}
                />
                {errors.email && (
                    <p className="text-sm text-red-400 mt-1">{errors.email.message}</p>
                )}
            </div>

            {type === 'client' && (
                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="isAffiliated"
                        checked={watchIsAffiliated}
                        onCheckedChange={handleAffiliatedChange}
                        className="border-gray-700 data-[state=checked]:bg-luxor-accent data-[state=checked]:border-luxor-accent"
                    />
                    <Label htmlFor="isAffiliated" className="text-sm font-medium text-white">
                        ¿Es un cliente afiliado? (Podrá acceder a la aplicación)
                    </Label>
                </div>
            )}

            {(type !== 'client' || watchIsAffiliated) && (
                <div>
                    <Label htmlFor="password" className="text-white">
                        Contraseña {type === 'client' && watchIsAffiliated && '(Requerida para afiliados)'}
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        className="mt-1 bg-[#080808] border-gray-700 text-white placeholder:text-gray-500 focus:border-luxor-accent"
                        {...register('password', {
                            required: type !== 'client' || watchIsAffiliated ? 'La contraseña es requerida' : false,
                            minLength: {
                                value: 8,
                                message: 'La contraseña debe tener al menos 8 caracteres'
                            }
                        })}
                    />
                    {errors.password && (
                        <p className="text-sm text-red-400 mt-1">{errors.password.message}</p>
                    )}
                </div>
            )}

            <div>
                <Label htmlFor="name" className="text-white">Nombres</Label>
                <Input
                    id="name"
                    type="text"
                    className="mt-1 bg-[#080808] border-gray-700 text-white placeholder:text-gray-500 focus:border-luxor-accent"
                    {...register('name', {
                        required: 'El nombre es requerido'
                    })}
                />
                {errors.name && (
                    <p className="text-sm text-red-400 mt-1">{errors.name.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="lastName" className="text-white">Apellidos</Label>
                <Input
                    id="lastName"
                    type="text"
                    className="mt-1 bg-[#080808] border-gray-700 text-white placeholder:text-gray-500 focus:border-luxor-accent"
                    {...register('lastName', {
                        required: 'El apellido es requerido'
                    })}
                />
                {errors.lastName && (
                    <p className="text-sm text-red-400 mt-1">{errors.lastName.message}</p>
                )}
            </div>

            <div>
                <Label htmlFor="cellphone" className="text-white">Celular</Label>
                <Input
                    id="cellphone"
                    type="tel"
                    className="mt-1 bg-[#080808] border-gray-700 text-white placeholder:text-gray-500 focus:border-luxor-accent"
                    {...register('cellphone', {
                        required: 'El celular es requerido',
                        pattern: {
                            value: /^[0-9]{10}$/,
                            message: 'Ingrese un número de celular válido (10 dígitos)'
                        }
                    })}
                />
                {errors.cellphone && (
                    <p className="text-sm text-red-400 mt-1">{errors.cellphone.message}</p>
                )}
            </div>

            <Button
                type="submit"
                className="w-full bg-luxor-accent hover:bg-luxor-accent/90 text-white"
                disabled={isSubmitting}
            >
                {isSubmitting ? 'Registrando...' : 'Registrar'}
            </Button>

            {type === 'client' && !watchIsAffiliated && (
                <div className="mt-4 p-3 bg-luxor-dark border border-gray-700 rounded-lg">
                    <p className="text-sm text-white">
                        <strong>Nota:</strong> Los clientes no afiliados pueden realizar compras y recibir servicios,
                        pero no podrán acceder a la aplicación para agendar citas por su cuenta.
                    </p>
                </div>
            )}
        </form>
    );
}