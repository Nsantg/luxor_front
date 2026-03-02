'use client';

import { useState } from 'react';
import { useForm, useFieldArray, FormProvider } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useSession } from 'next-auth/react';
import { Plus, X } from 'lucide-react';
import axios from '@/lib/axios';
import { AxiosError } from 'axios';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

interface PlanFormData {
  name: string;
  description: { value: string }[];
  price: number;
  isRecurring: boolean;
  servicesLimit?: number;
  isVisible: boolean;
  duration_type: 'days' | 'months';
  duration_days?: number;
  duration_months?: number;
  paymentLink?: string;
}

interface PlanRegisterFormProps {
  onSuccess: () => void;
  onError: (error: string) => void;
}

export default function PlanRegisterForm({ onSuccess, onError }: PlanRegisterFormProps) {
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<PlanFormData>({
    defaultValues: {
      description: [{ value: '' }],
      isRecurring: false,
      isVisible: true,
      duration_type: 'months',
      paymentLink: '',
    },
  });

  const { control, handleSubmit, watch, register, formState: { errors } } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'description',
  });

  const isRecurring = watch('isRecurring');
  const durationType = watch('duration_type');

  const onSubmit = async (data: PlanFormData) => {
    if (!session?.accessToken) {
      onError('No hay sesión activa');
      return;
    }

    if (data.isRecurring && !data.servicesLimit) {
      onError('La cantidad de servicios es requerida para planes recurrentes');
      return;
    }

    if (data.isRecurring && data.duration_type === 'days' && !data.duration_days) {
      onError('La duración en días es requerida para planes recurrentes');
      return;
    }

    if (data.isRecurring && data.duration_type === 'months' && !data.duration_months) {
      onError('La duración en meses es requerida para planes recurrentes');
      return;
    }

    const formattedData = {
      name: data.name,
      description: data.description.map((item) => item.value),
      price: Number(data.price),
      isRecurring: data.isRecurring,
      servicesLimit: data.isRecurring ? Number(data.servicesLimit) : undefined,
      isVisible: data.isVisible,
      duration_days: data.isRecurring && data.duration_type === 'days' ? Number(data.duration_days) : undefined,
      duration_months: data.isRecurring && data.duration_type === 'months' ? Number(data.duration_months) : undefined,
      paymentLink: data.paymentLink?.trim() || undefined,
    };

    setIsSubmitting(true);
    try {
      await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/plans`,
          formattedData,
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
      if (
          axiosError.response?.data?.details &&
          axiosError.response.data.details.length > 0
      ) {
        onError(axiosError.response.data.details[0]);
      } else {
        onError('Error al registrar el plan');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Nombre del Plan</Label>
            <Input id="name" type="text" className="mt-1" {...register('name', { required: 'El nombre es requerido' })} />
            {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <Label>Descripción</Label>
            <div className="space-y-2">
              {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <Input
                        placeholder="Característica del plan"
                        {...register(`description.${index}.value` as const, {
                          required: 'La descripción es requerida',
                        })}
                    />
                    <Button type="button" variant="outline" size="icon" onClick={() => remove(index)} className="shrink-0">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => append({ value: '' })} className="w-full mt-2">
                <Plus className="h-4 w-4 mr-2" />
                Agregar característica
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="price">Precio</Label>
            <Input
                id="price"
                type="number"
                step="0.01"
                className="mt-1"
                {...register('price', {
                  required: 'El precio es requerido',
                  valueAsNumber: true,
                  min: { value: 0, message: 'El precio debe ser un número positivo' },
                })}
            />
            {errors.price && <p className="text-sm text-red-500 mt-1">{errors.price.message}</p>}
          </div>

          <div>
            <Label htmlFor="paymentLink">Enlace de Pago</Label>
            <Input
                id="paymentLink"
                type="url"
                placeholder="https://checkout.bold.co/payment/..."
                className="mt-1"
                {...register('paymentLink')}
            />
            {errors.paymentLink && <p className="text-sm text-red-500 mt-1">{errors.paymentLink.message}</p>}
          </div>

          <FormField
              control={control}
              name="isRecurring"
              render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="font-normal">Plan recurrente</FormLabel>
                  </FormItem>
              )}
          />

          {isRecurring && (
              <div>
                <Label htmlFor="servicesLimit">Cantidad de Servicios</Label>
                <Input
                    id="servicesLimit"
                    type="number"
                    className="mt-1"
                    {...register('servicesLimit', {
                      required: isRecurring ? 'La cantidad de servicios es requerida para planes recurrentes' : false,
                      valueAsNumber: true,
                      min: { value: 1, message: 'Debe ser al menos 1 servicio' },
                    })}
                />
                {errors.servicesLimit && <p className="text-sm text-red-500 mt-1">{errors.servicesLimit.message}</p>}
              </div>
          )}

          {isRecurring && (
              <div>
                <Label>Tipo de Duración</Label>
                <FormField
                    control={control}
                    name="duration_type"
                    render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormControl>
                            <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col space-y-1"
                            >
                              <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                  <RadioGroupItem value="months" />
                                </FormControl>
                                <FormLabel className="font-normal">Meses</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                  <RadioGroupItem value="days" />
                                </FormControl>
                                <FormLabel className="font-normal">Días</FormLabel>
                              </FormItem>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                    )}
                />

                {durationType === 'days' ? (
                    <div>
                      <Label htmlFor="duration_days">Duración en Días</Label>
                      <Input
                          id="duration_days"
                          type="number"
                          className="mt-1"
                          {...register('duration_days', {
                            required: isRecurring ? 'La duración es requerida para planes recurrentes' : false,
                            valueAsNumber: true,
                            min: { value: 1, message: 'Debe ser al menos 1 día' },
                          })}
                      />
                      {errors.duration_days && <p className="text-sm text-red-500 mt-1">{errors.duration_days.message}</p>}
                    </div>
                ) : (
                    <div>
                      <Label htmlFor="duration_months">Duración en Meses</Label>
                      <Input
                          id="duration_months"
                          type="number"
                          className="mt-1"
                          {...register('duration_months', {
                            required: isRecurring ? 'La duración es requerida para planes recurrentes' : false,
                            valueAsNumber: true,
                            min: { value: 1, message: 'Debe ser al menos 1 mes' },
                          })}
                      />
                      {errors.duration_months && <p className="text-sm text-red-500 mt-1">{errors.duration_months.message}</p>}
                    </div>
                )}
              </div>
          )}

          <FormField
              control={control}
              name="isVisible"
              render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="font-normal">Visible al público</FormLabel>
                  </FormItem>
              )}
          />

          <Button type="submit" className="w-full bg-luxor-accent hover:bg-luxor-accent/90" disabled={isSubmitting}>
            {isSubmitting ? 'Registrando...' : 'Registrar Plan'}
          </Button>
        </form>
      </FormProvider>
  );
}