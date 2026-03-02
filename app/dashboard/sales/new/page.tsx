'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import BackButton from '@/components/ui/back-button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, CreditCard, ShoppingCart } from 'lucide-react';

export default function NewSalePage() {
  const router = useRouter();

  const handlePlanSale = () => {
    router.push('/dashboard/sales/new/plan');
  };

  const handleInventoryProductSale = () => {
    router.push('/dashboard/sales/new/inventory-product');
  };

  const handleOtherProductSale = () => {
    router.push('/dashboard/sales/new/product');
  };

  return (
      <div className="min-h-screen bg-[#080808] text-white pt-20 px-8 pb-8">
        <BackButton />
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold mb-8 text-center">Selecciona el tipo de venta</h1>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-[#121212] border-gray-700 hover:border-luxor-accent transition-colors cursor-pointer group"
                  onClick={handlePlanSale}>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4">
                  <CreditCard className="h-16 w-16 text-luxor-accent group-hover:scale-110 transition-transform" />
                </div>
                <CardTitle className="text-xl">Venta de Plan</CardTitle>
                <CardDescription className="text-gray-400">
                  Vende planes de membresía mensual para los servicios de barbería
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li>• Planes mensuales recurrentes</li>
                  <li>• Generación automática de membresías</li>
                  <li>• Límites de uso por mes</li>
                  <li>• Fecha de inicio y fin</li>
                </ul>
                <Button
                    className="w-full mt-4 bg-luxor-accent hover:bg-luxor-accent/90"
                    onClick={handlePlanSale}
                >
                  Vender Plan
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-[#121212] border-gray-700 hover:border-luxor-accent transition-colors cursor-pointer group"
                  onClick={handleInventoryProductSale}>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4">
                  <ShoppingCart className="h-16 w-16 text-luxor-accent group-hover:scale-110 transition-transform" />
                </div>
                <CardTitle className="text-xl">Venta de Productos</CardTitle>
                <CardDescription className="text-gray-400">
                  Vende productos del inventario con control de stock automático
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li>• Productos del inventario</li>
                  <li>• Control automático de stock</li>
                  <li>• Precios predefinidos</li>
                  <li>• Cantidad seleccionable</li>
                </ul>
                <Button
                    className="w-full mt-4 bg-luxor-accent hover:bg-luxor-accent/90"
                    onClick={handleInventoryProductSale}
                >
                  Vender Productos
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-[#121212] border-gray-700 hover:border-luxor-accent transition-colors cursor-pointer group"
                  onClick={handleOtherProductSale}>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4">
                  <Package className="h-16 w-16 text-luxor-accent group-hover:scale-110 transition-transform" />
                </div>
                <CardTitle className="text-xl">Otros</CardTitle>
                <CardDescription className="text-gray-400">
                  Vende otros productos con precio personalizable
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-300">
                  <li>• Productos no inventariados</li>
                  <li>• Precio personalizable</li>
                  <li>• Descripción libre</li>
                  <li>• Ventas específicas</li>
                </ul>
                <Button
                    className="w-full mt-4 bg-luxor-accent hover:bg-luxor-accent/90"
                    onClick={handleOtherProductSale}
                >
                  Vender Otros
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
  );
}