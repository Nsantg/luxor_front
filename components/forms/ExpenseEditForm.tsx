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

interface ExpenseFormData {
  name: string;
  description: string;
  value: number;
}

interface Expense {
  id: string;
  name: string;
  description: string;
  value: number;
}

interface ExpenseEditFormProps {
  expense: Expense;
  onSuccess: () => void;
  onError: (error: string) => void;
}

export default function ExpenseEditForm({ expense, onSuccess, onError }: ExpenseEditFormProps) {
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<ExpenseFormData>({
    defaultValues: {
      name: expense.name,
      description: expense.description,
      value: expense.value
    }
  });

  useEffect(() => {
    reset({
      name: expense.name,
      description: expense.description,
      value: expense.value
    });
  }, [expense, reset]);

  const onSubmit = async (data: ExpenseFormData) => {
    if (!session?.accessToken) {
      onError('No hay sesión activa');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/expenses/${expense.id}`,
        {
          name: data.name,
          description: data.description,
          value: Number(data.value)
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
        onError('Error al actualizar el gasto');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="name">Nombre del Gasto</Label>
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

      <div>
        <Label htmlFor="value">Valor</Label>
        <Input
          id="value"
          type="number"
          step="0.01"
          className="mt-1"
          {...register('value', {
            required: 'El valor es requerido',
            min: {
              value: 0,
              message: 'El valor debe ser mayor a 0'
            }
          })}
        />
        {errors.value && (
          <p className="text-sm text-red-500 mt-1">{errors.value.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-luxor-accent hover:bg-luxor-accent/90"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Actualizando...' : 'Actualizar Gasto'}
      </Button>
    </form>
  );
}