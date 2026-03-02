import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft } from 'lucide-react';

export default function PoliciesPage() {
  return (
    <div className="min-h-screen bg-luxor-dark">
      <div className="container mx-auto px-4 py-24 max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white hover:text-luxor-accent transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>

        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Políticas de Membresía
          </h1>
          <p className="text-lg text-luxor-light max-w-2xl mx-auto">
            Luxor Styling S.A.S.
          </p>
        </div>

        <div className="bg-black/40 backdrop-blur-sm border border-luxor-accent/20 rounded-lg shadow-2xl">
          <div className="p-8 md:p-12 space-y-10">
            {/* Política 1 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                1. Aceptación de las políticas
              </h2>
              <p className="text-gray-300 leading-relaxed">
                Al realizar un pago o suscribirse a cualquiera de los planes ofrecidos por <strong className="text-white">Luxor Styling S.A.S.</strong>,
                el cliente manifiesta haber leído, comprendido y aceptado íntegramente las presentes políticas. El pago efectuado
                (ya sea a través de <strong className="text-white">Mercado Pago</strong> o cualquier otro medio autorizado) constituye una{' '}
                <strong className="text-white">aceptación expresa</strong> de estos términos y condiciones, de conformidad con el artículo 5 de la
                Ley 527 de 1999 (Comercio Electrónico en Colombia).
              </p>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 2 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                2. Naturaleza de la suscripción
              </h2>
              <p className="text-gray-300 leading-relaxed">
                Las membresías ofrecidas por <strong className="text-white">Luxor Styling S.A.S.</strong> son{' '}
                <strong className="text-white">suscripciones mensuales de renovación automática</strong>, cuyo valor será debitado de manera periódica
                mediante el medio de pago registrado por el cliente, a través de <strong className="text-white">Mercado Pago</strong> u otro proveedor
                de servicios de pago autorizado.
              </p>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 3 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                3. Renovación automática
              </h2>
              <p className="text-gray-300 leading-relaxed">
                Cada suscripción se renovará automáticamente por períodos sucesivos de un (1) mes, salvo que el cliente comunique
                su decisión de <strong className="text-white">no renovar</strong> conforme al punto siguiente.
              </p>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 4 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                4. Cancelación y aviso previo
              </h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                El cliente podrá cancelar su membresía en cualquier momento, <strong className="text-white">siempre y cuando notifique su decisión
                con al menos quince (15) días calendario de antelación</strong> a la fecha programada para la siguiente renovación.
              </p>
              <ul className="space-y-3 ml-6">
                <li className="text-gray-300 leading-relaxed list-disc">
                  La notificación deberá realizarse por medio de los canales oficiales de atención: WhatsApp, correo electrónico
                  o presencialmente en las instalaciones de Luxor.
                </li>
                <li className="text-gray-300 leading-relaxed list-disc">
                  Si el cliente no informa dentro del plazo indicado, <strong className="text-white">la renovación se efectuará automáticamente y no
                  habrá lugar a devolución</strong> del pago ya realizado, dado que el servicio se considera activado para el
                  nuevo período.
                </li>
              </ul>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 5 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                5. Pagos y procesamiento
              </h2>
              <p className="text-gray-300 leading-relaxed">
                Los pagos se gestionan de manera segura mediante la plataforma <strong className="text-white">Mercado Pago</strong>, que actúa como
                intermediario de confianza. Luxor Styling S.A.S. no almacena información sensible de tarjetas o medios de pago.
                Todo el proceso se realiza bajo los protocolos de seguridad y cumplimiento de Mercado Pago S.A. El cliente
                autoriza expresamente a Mercado Pago a realizar los débitos automáticos mensuales, mientras su suscripción
                permanezca activa.
              </p>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 6 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                6. Reembolsos y devoluciones
              </h2>
              <p className="text-gray-300 leading-relaxed">
                <strong className="text-white">No se realizarán reembolsos totales ni parciales</strong> una vez el ciclo de suscripción haya iniciado
                o el servicio haya sido utilizado, salvo que se evidencie un error de cobro atribuible a Luxor Styling S.A.S.
                o a la pasarela de pagos. En caso de error, el cliente podrá solicitar revisión del caso dentro de los{' '}
                <strong className="text-white">cinco (5) días hábiles siguientes</strong> a la fecha del débito.
              </p>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 7 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                7. Cambios en las políticas o precios
              </h2>
              <p className="text-gray-300 leading-relaxed">
                Luxor Styling S.A.S. podrá modificar estas políticas o los precios de sus planes, notificando previamente a
                los clientes a través de los canales oficiales (sitio web, correo electrónico o redes sociales). Cualquier
                cambio aplicará a partir del siguiente ciclo de facturación, salvo indicación distinta.
              </p>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 8 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                8. Responsabilidad del cliente
              </h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                El cliente es responsable de:
              </p>
              <ul className="space-y-3 ml-6">
                <li className="text-gray-300 leading-relaxed list-disc">
                  Mantener actualizados sus datos personales y medios de pago.
                </li>
                <li className="text-gray-300 leading-relaxed list-disc">
                  Revisar periódicamente las fechas de cobro y renovación.
                </li>
                <li className="text-gray-300 leading-relaxed list-disc">
                  Cumplir las normas internas de uso del servicio de membresía.
                </li>
              </ul>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 9 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                9. Protección de datos personales
              </h2>
              <p className="text-gray-300 leading-relaxed mb-3">
                La información recolectada será tratada conforme a la <strong className="text-white">Ley 1581 de 2012</strong> y el{' '}
                <strong className="text-white">Decreto 1377 de 2013</strong>.
              </p>
              <p className="text-gray-300 leading-relaxed">
                Al aceptar estas políticas, el cliente autoriza el tratamiento de sus datos para la gestión administrativa
                y comercial de su suscripción.
              </p>
            </section>

            <Separator className="bg-luxor-accent/20" />

            {/* Política 10 */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">
                10. Legislación aplicable y solución de controversias
              </h2>
              <p className="text-gray-300 leading-relaxed">
                Estas políticas se rigen por las leyes de la <strong className="text-white">República de Colombia</strong>. Cualquier diferencia o
                reclamación se resolverá inicialmente mediante los canales de atención de Luxor, y, en caso de no llegar a
                acuerdo, podrá someterse a la <strong className="text-white">Superintendencia de Industria y Comercio (SIC)</strong> o a la
                jurisdicción ordinaria colombiana.
              </p>
            </section>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-400">
          <p>Última actualización: Noviembre 5 del 2025</p>
        </div>
      </div>
    </div>
  );
}
