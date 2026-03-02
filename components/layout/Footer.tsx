import Link from 'next/link';
import { Scissors, Facebook, Instagram, Twitter, Clock, MapPin, Phone, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-luxor-dark text-luxor-light">
      <div className="container mx-auto px-4 py-12">
        <div className="border-t border-gray-800 mt-12 pt-6 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Luxor Styling. All rights reserved.</p>
          <p>Software desarrollado por <a href="https://www.parzik.com" className="underline">Parzik</a></p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;