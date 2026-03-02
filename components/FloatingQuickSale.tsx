'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { ShoppingCart } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';

export default function FloatingQuickSale() {
    const { data: session } = useSession();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('');
    const [loading, setLoading] = useState(false);

    if (session?.user?.role !== 'super') {
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!description || !amount || !paymentMethod) {
            toast({
                title: "Error",
                description: "Por favor completa todos los campos",
                variant: "destructive",
            });
            return;
        }

        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            toast({
                title: "Error",
                description: "El monto debe ser un número válido mayor a 0",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);
        try {
            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/purchases/products`,
                {
                    adminId: session.user.id,
                    amount: numericAmount,
                    paymentMethod,
                    description,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${session.accessToken}`,
                    },
                }
            );

            toast({
                title: "Éxito",
                description: "Venta registrada correctamente",
            });

            setDescription('');
            setAmount('');
            setPaymentMethod('');
            setIsOpen(false);
        } catch (error) {
            console.error('Error processing quick sale:', error);
            toast({
                title: "Error",
                description: "Error al procesar la venta",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-24 right-6 bg-gray-400 border-gray-950 text-white rounded-full p-3 shadow-lg hover:bg-luxor-dark transition-all duration-300 z-50 flex items-center justify-center border"
                aria-label="Venta Rápida"
                style={{ width: '55px', height: '55px' }}
            >
                <ShoppingCart className="h-6 w-6" />
            </button>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Venta Rápida</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="description">Descripción de la venta</Label>
                            <Textarea
                                id="description"
                                placeholder="Ej: Corte de cabello cliente espontáneo"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="mt-1"
                                rows={3}
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="amount">Monto pagado</Label>
                            <Input
                                id="amount"
                                type="number"
                                placeholder="Ej: 25000"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="mt-1"
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="paymentMethod">Método de pago</Label>
                            <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
                                <SelectTrigger className="mt-1">
                                    <SelectValue placeholder="Selecciona un método" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Efectivo">Efectivo</SelectItem>
                                    <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                                    <SelectItem value="Transferencia">Transferencia</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex gap-2 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsOpen(false)}
                                className="flex-1"
                                disabled={loading}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1 bg-luxor-accent hover:bg-luxor-accent/90"
                                disabled={loading}
                            >
                                {loading ? 'Procesando...' : 'Registrar Venta'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}