"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useSession, signOut } from 'next-auth/react';

const Header = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAuthClick = () => {
    if (session) {
      signOut();
    } else {
      router.push('/auth/login');
    }
  };

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        isScrolled
          ? 'bg-luxor-dark/95 text-white py-3 shadow-md'
          : 'bg-transparent text-white py-6'
      )}
    >
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative w-[180px] h-[60px]">
            <Image
              src="https://luxor-barber.s3.sa-east-1.amazonaws.com/luxorLogo.png"
              alt="Luxor Logo"
              fill
              className="object-contain brightness-0 invert"
              priority
            />
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="#services"
            className="text-sm uppercase tracking-wider hover:text-luxor-accent transition-colors"
          >
            Servicios
          </Link>
          <Link
            href="#gallery"
            className="text-sm uppercase tracking-wider hover:text-luxor-accent transition-colors"
          >
            Galería
          </Link>
          <Link
            href="#contact"
            className="text-sm uppercase tracking-wider hover:text-luxor-accent transition-colors"
          >
            Contacto
          </Link>
          <Link
            href="/policies"
            className="text-sm uppercase tracking-wider hover:text-luxor-accent transition-colors"
          >
            Políticas
          </Link>
          <Button
            variant="outline"
            className="border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white transition-all"
            onClick={handleAuthClick}
          >
            {session ? 'Cerrar Sesión' : 'Iniciar Sesión'}
          </Button>
        </nav>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden text-white focus:outline-none"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <div className="w-6 flex flex-col gap-1.5">
            <span 
              className={cn(
                "block h-0.5 bg-current transition-all duration-300",
                isMobileMenuOpen ? "rotate-45 translate-y-2" : ""
              )}
            ></span>
            <span 
              className={cn(
                "block h-0.5 bg-current transition-all duration-300",
                isMobileMenuOpen ? "opacity-0" : ""
              )}
            ></span>
            <span 
              className={cn(
                "block h-0.5 bg-current transition-all duration-300",
                isMobileMenuOpen ? "-rotate-45 -translate-y-2" : ""
              )}
            ></span>
          </div>
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          "md:hidden bg-luxor-dark/95 overflow-hidden transition-all duration-300",
          isMobileMenuOpen ? "max-h-[400px]" : "max-h-0"
        )}
      >
        <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
          <Link
            href="#services"
            className="py-2 text-sm text-white uppercase tracking-wider hover:text-luxor-accent transition-colors"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Servicios
          </Link>
          <Link
            href="#gallery"
            className="py-2 text-sm text-white uppercase tracking-wider hover:text-luxor-accent transition-colors"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Galería
          </Link>
          <Link
            href="#contact"
            className="py-2 text-sm text-white uppercase tracking-wider hover:text-luxor-accent transition-colors"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Contacto
          </Link>
          <Link
            href="/policies"
            className="py-2 text-sm text-white uppercase tracking-wider hover:text-luxor-accent transition-colors"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Políticas
          </Link>
          <Button
            variant="outline"
            className="mt-2 w-[160px] mx-auto border-luxor-accent text-luxor-accent hover:bg-luxor-accent hover:text-white transition-all"
            onClick={handleAuthClick}
          >
            {session ? 'Cerrar Sesión' : 'Ingresar a la App'}
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;