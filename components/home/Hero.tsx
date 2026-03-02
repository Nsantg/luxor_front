'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Diamond, Users, ShieldCheck, Users2 } from 'lucide-react';
import { useSession } from 'next-auth/react';

const Hero = () => {
  const router = useRouter();
  const { data: session } = useSession();

  const handleAuthClick = () => {
    if (session) {
      router.push('/dashboard');
    } else {
      router.push('/auth/login');
    }
  };

  return (
    <section className="hero-section min-h-screen flex items-center text-white pt-28 md:pt-16 pb-20 md:pb-12">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto md:mx-0 text-center md:text-left">
          <div className="mb-6 opacity-90 flex justify-center md:justify-start items-center">
            <p className="text-luxor-accent uppercase tracking-widest text-sm">Experiencia Premium</p>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight slide-up flex-col">
            <div>
              Eleva Tu Estilo,
            </div>
            <div className="text-luxor-accent">
              Vive La Experiencia
            </div>
          </h1>
          
          <p className="text-lg text-gray-300 mb-8 max-w-lg mx-auto md:mx-0 slide-up" style={{ animationDelay: '0.2s' }}>
            Disfruta de un servicio especializado de barbería en Armenia, Quindío.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start slide-up" style={{ animationDelay: '0.4s' }}>
            <Button 
              className="bg-luxor-accent hover:bg-luxor-accent/90 text-white rounded px-8 py-6"
              onClick={handleAuthClick}
            >
              {session ? 'Ir al Dashboard' : 'Agendar Cita'}
            </Button>
          </div>
          
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 slide-up" style={{ animationDelay: '0.6s' }}>
            <div className="text-center">
              <div className="bg-luxor-accent/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Diamond className="h-8 w-8 text-luxor-accent" />
              </div>
              <h3 className="font-medium text-lg mb-1">Calidad 100% Garantizada</h3>
            </div>
            
            <div className="text-center">
              <div className="bg-luxor-accent/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-luxor-accent" />
              </div>
              <h3 className="font-medium text-lg mb-1">Atención Personalizada</h3>
            </div>
            
            <div className="text-center">
              <div className="bg-luxor-accent/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="h-8 w-8 text-luxor-accent" />
              </div>
              <h3 className="font-medium text-lg mb-1">Higiene y Bioseguridad</h3>
            </div>
            
            <div className="text-center">
              <div className="bg-luxor-accent/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users2 className="h-8 w-8 text-luxor-accent" />
              </div>
              <h3 className="font-medium text-lg mb-1">Para Hombres y Mujeres</h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;