'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useSession } from 'next-auth/react';
import axios from '@/lib/axios';
import { AxiosError } from 'axios';

interface PartnerFormData {
  name: string;
  partnershipDescription: string;
  contactUrl?: string;
  contactNumber?: string;
}

interface Partner {
  id: string;
  name: string;
  partnershipDescription: string;
  contactUrl?: string;
  contactNumber?: string;
}

interface PartnerEditFormProps {
  partner: Partner;
  onSuccess: () => void;
  onError: (error: string) => void;
}

export default function PartnerEditForm({ partner, onSuccess, onError }: PartnerEditFormProps) {
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<PartnerFormData>({
    defaultValues: {
      name: partner.name,
      partnershipDescription: partner.partnershipDescription,
      contactUrl: partner.contactUrl || '',
      contactNumber: partner.contactNumber || ''
    }
  });

  useEffect(() => {
    reset({
      name: partner.name,
      partnershipDescription: partner.partnershipDescription,
      contactUrl: partner.contactUrl || '',
      contactNumber: partner.contactNumber || ''
    });
  }, [partner, reset]);

  const onSubmit = async (data: PartnerFormData) => {
    if (!session?.accessToken) {
      onError('No hay sesión activa');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/partners/${partner.id}`,
        data,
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
        onError('Error al actualizar el comercio aliado');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="name">Nombre del Comercio</Label>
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
        <Label htmlFor="partnershipDescription">Descripción del Convenio</Label>
        <Textarea
          id="partnershipDescription"
          className="mt-1"
          {...register('partnershipDescription', {
            required: 'La descripción del convenio es requerida'
          })}
        />
        {errors.partnershipDescription && (
          <p className="text-sm text-red-500 mt-1">{errors.partnershipDescription.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="contactUrl">URL de Contacto (Opcional)</Label>
        <Input
            id="contactUrl"
            type="url"
            placeholder="https://ejemplo.com/contacto"
            className="mt-1"
            {...register('contactUrl')}
        />
        {errors.contactUrl && (
            <p className="text-sm text-red-500 mt-1">{errors.contactUrl.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="contactNumber">Número de Contacto (Opcional)</Label>
        <Input
            id="contactNumber"
            type="tel"
            placeholder="300-123-4567"
            className="mt-1"
            {...register('contactNumber', {
              pattern: {
                value: /^[\d\s\-\+\(\)]+$/,
                message: 'Formato de número no válido'
              }
            })}
        />
        {errors.contactNumber && (
            <p className="text-sm text-red-500 mt-1">{errors.contactNumber.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-luxor-accent hover:bg-luxor-accent/90"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Actualizando...' : 'Actualizar Comercio Aliado'}
      </Button>
    </form>
  );
}