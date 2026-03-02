'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

type GalleryImage = {
  src: string;
  alt: string;
};

const Gallery = () => {
  const [emblaRef] = useEmblaCarousel(
    { 
      loop: true,
      align: 'start',
      skipSnaps: false,
    },
    [Autoplay({ delay: 3000, stopOnInteraction: false })]
  );

  const galleryImages: GalleryImage[] = [
    { src: "https://images.pexels.com/photos/1453006/pexels-photo-1453006.jpeg", alt: "Corte de cabello clásico" },
    { src: "https://images.pexels.com/photos/3998417/pexels-photo-3998417.jpeg", alt: "Estilo moderno" },
    { src: "https://images.pexels.com/photos/1805600/pexels-photo-1805600.jpeg", alt: "Arreglo de barba" },
    { src: "https://images.pexels.com/photos/1813272/pexels-photo-1813272.jpeg", alt: "Afeitado clásico" },
    { src: "https://images.pexels.com/photos/2076930/pexels-photo-2076930.jpeg", alt: "Interior de Luxor" },
    { src: "https://images.pexels.com/photos/1570807/pexels-photo-1570807.jpeg", alt: "Productos premium" },
  ];

  return (
    <section id="gallery" className="py-24 bg-[#080808]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-luxor-accent uppercase tracking-wider text-sm font-medium">Nuestro Trabajo</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4 text-white">Galería</h2>
          <div className="w-24 h-1 bg-luxor-accent mx-auto"></div>
          <p className="mt-6 text-gray-300 max-w-2xl mx-auto">
            Explora nuestra galería para ver la calidad y artesanía de nuestro trabajo.
          </p>
        </div>
        
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {galleryImages.map((image, index) => (
              <div 
                key={index} 
                className="flex-[0_0_100%] min-w-0 sm:flex-[0_0_50%] lg:flex-[0_0_33.33%] pl-4"
              >
                <div className="relative aspect-[4/3] group">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    className="object-cover rounded-lg transition-all duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-luxor-dark/0 group-hover:bg-luxor-dark/30 transition-all duration-300 rounded-lg flex items-center justify-center">
                    <span className="text-white font-medium opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                      {image.alt}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Gallery;