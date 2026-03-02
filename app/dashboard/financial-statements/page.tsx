'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, DollarSign, TrendingDown, TrendingUp, Calendar, Loader2, CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import axios from 'axios';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

interface Purchase {
  id: string;
  amount: number;
  paymentMethod: string;
  description: string | null;
  createdAt: string;
  user: {
    info: {
      name: string;
      lastName: string;
    };
  };
  plan: {
    name: string;
  } | null;
}

interface Expense {
  id: string;
  name: string;
  description: string;
  value: number;
  createdAt: string;
}

interface FinancialMetrics {
  totalIncome: number;
  totalExpenses: number;
  profits: number;
}

type FilterPeriod = 'day' | 'month' | 'year';

export default function FinancialStatementsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [metrics, setMetrics] = useState<FinancialMetrics>({
    totalIncome: 0,
    totalExpenses: 0,
    profits: 0
  });
  const [loading, setLoading] = useState(true);
  const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>('month');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getFilteredData = () => {
    const filterByPeriod = (dateString: string) => {
      const date = new Date(dateString);
      const selected = new Date(selectedDate);

      switch (filterPeriod) {
        case 'day':
          return date.toDateString() === selected.toDateString();
        case 'month':
          return date.getMonth() === selected.getMonth() &&
              date.getFullYear() === selected.getFullYear();
        case 'year':
          return date.getFullYear() === selected.getFullYear();
        default:
          return true;
      }
    };

    const filteredPurchases = purchases.filter(purchase =>
        filterByPeriod(purchase.createdAt)
    );
    const filteredExpenses = expenses.filter(expense =>
        filterByPeriod(expense.createdAt)
    );

    const totalIncome = filteredPurchases.reduce((sum, purchase) =>
        sum + Number(purchase.amount), 0
    );
    const totalExpenses = filteredExpenses.reduce((sum, expense) =>
        sum + Number(expense.value), 0
    );
    const profits = totalIncome - totalExpenses;

    return { filteredPurchases, filteredExpenses, totalIncome, totalExpenses, profits };
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.accessToken) return;

      try {
        const [purchasesResponse, expensesResponse] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/purchases`, {
            headers: { 'Authorization': `Bearer ${session.accessToken}` },
          }),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/expenses`, {
            headers: { 'Authorization': `Bearer ${session.accessToken}` },
          })
        ]);

        setPurchases(purchasesResponse.data);
        setExpenses(expensesResponse.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "Error al cargar los datos financieros",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session?.accessToken, toast]);

  const { filteredPurchases, filteredExpenses, totalIncome, totalExpenses, profits } = getFilteredData();

  if (loading) {
    return (
        <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
      <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button
                variant="outline"
                size="sm"
                onClick={() => router.back()}
                className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-2xl font-bold">Estados Financieros</h1>
          </div>

          <div className="bg-[#121212] p-6 rounded-lg border border-gray-700 mb-8">
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-luxor-accent" />
                <span className="font-medium">Filtrar por:</span>
              </div>

              <Select value={filterPeriod} onValueChange={(value: FilterPeriod) => setFilterPeriod(value)}>
                <SelectTrigger className="w-32 bg-[#1a1a1a] border-gray-600">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Día</SelectItem>
                  <SelectItem value="month">Mes</SelectItem>
                  <SelectItem value="year">Año</SelectItem>
                </SelectContent>
              </Select>

              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                      variant="outline"
                      className="bg-[#1a1a1a] border-gray-600 hover:bg-[#2a2a2a]"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(selectedDate, 'PPP', { locale: es })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        if (date) setSelectedDate(date);
                        setIsCalendarOpen(false);
                      }}
                      initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Ingresos Totales</p>
                  <p className="text-2xl font-bold text-green-500">{formatCurrency(totalIncome)}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
            </div>

            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Gastos Totales</p>
                  <p className="text-2xl font-bold text-red-500">{formatCurrency(totalExpenses)}</p>
                </div>
                <TrendingDown className="h-8 w-8 text-red-500" />
              </div>
            </div>

            <div className="bg-[#121212] p-6 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Utilidad Neta</p>
                  <p className={`text-2xl font-bold ${profits >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {formatCurrency(profits)}
                  </p>
                </div>
                <DollarSign className={`h-8 w-8 ${profits >= 0 ? 'text-green-500' : 'text-red-500'}`} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#121212] rounded-lg border border-gray-700 overflow-hidden">
              <div className="p-6 border-b border-gray-700">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Ingresos ({filteredPurchases.length})
                </h2>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {loading ? (
                    <div className="flex justify-center items-center py-8">
                      <Loader2 className="h-8 w-8 text-luxor-accent animate-spin" />
                    </div>
                ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Monto</TableHead>
                          <TableHead>Fecha</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPurchases.map((purchase) => (
                            <TableRow key={purchase.id}>
                              <TableCell>
                                {purchase.user.info.name} {purchase.user.info.lastName}
                              </TableCell>
                              <TableCell>
                                <Badge variant={purchase.plan ? "default" : "secondary"}>
                                  {purchase.plan ? purchase.plan.name : "Producto"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-green-500 font-medium">
                                {formatCurrency(Number(purchase.amount))}
                              </TableCell>
                              <TableCell>
                                {format(new Date(purchase.createdAt), 'dd/MM/yyyy', { locale: es })}
                              </TableCell>
                            </TableRow>
                        ))}
                        {filteredPurchases.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center text-gray-400">
                                No hay ingresos en este período
                              </TableCell>
                            </TableRow>
                        )}
                      </TableBody>
                    </Table>
                )}
              </div>
            </div>

            <div className="bg-[#121212] rounded-lg border border-gray-700 overflow-hidden">
              <div className="p-6 border-b border-gray-700">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-red-500" />
                  Gastos ({filteredExpenses.length})
                </h2>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {loading ? (
                    <div className="flex justify-center items-center py-8">
                      <Loader2 className="h-8 w-8 text-luxor-accent animate-spin" />
                    </div>
                ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nombre</TableHead>
                          <TableHead>Descripción</TableHead>
                          <TableHead>Valor</TableHead>
                          <TableHead>Fecha</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredExpenses.map((expense) => (
                            <TableRow key={expense.id}>
                              <TableCell className="font-medium">{expense.name}</TableCell>
                              <TableCell className="text-gray-400">{expense.description}</TableCell>
                              <TableCell className="text-red-500 font-medium">
                                {formatCurrency(Number(expense.value))}
                              </TableCell>
                              <TableCell>
                                {format(new Date(expense.createdAt), 'dd/MM/yyyy', { locale: es })}
                              </TableCell>
                            </TableRow>
                        ))}
                        {filteredExpenses.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center text-gray-400">
                                No hay gastos en este período
                              </TableCell>
                            </TableRow>
                        )}
                      </TableBody>
                    </Table>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}