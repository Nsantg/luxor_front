import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const Contact = () => {
  return (
    <section id="contact" className="py-24 bg-[#080808]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-luxor-accent uppercase tracking-wider text-sm font-medium">Contáctanos</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-4 text-white">Contacto</h2>
          <div className="w-24 h-1 bg-luxor-accent mx-auto"></div>
          <p className="mt-6 text-gray-300 max-w-2xl mx-auto">
            ¿Tienes preguntas o deseas programar una cita? Contáctanos y te responderemos lo antes posible.
          </p>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <div className="bg-[#080808] p-8 rounded-lg shadow-lg mb-8 border-2 border-gray-700">
            <h3 className="text-2xl font-bold mb-6 text-white">Información de Contacto</h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <MapPin className="h-6 w-6 text-luxor-accent flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-lg mb-1 text-white">Ubicación</h4>
                  <p className="text-gray-300">Cra 6 #3-180 Local 2-24</p>
                  <p className="text-gray-300">Centro Comercial Plaza Flora</p>
                  <p className="text-gray-300">Armenia, Quindío</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <Phone className="h-6 w-6 text-luxor-accent flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-lg mb-1 text-white">WhatsApp</h4>
                  <p className="text-gray-300">(+57) 321 521 3554</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <Mail className="h-6 w-6 text-luxor-accent flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-lg mb-1 text-white">Correo</h4>
                  <p className="text-gray-300">luxorstyling@gmail.com</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <Clock className="h-6 w-6 text-luxor-accent flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-lg mb-1 text-white">Horario</h4>
                  <p className="text-gray-300">Lunes - Viernes: 6:00 AM - 7:00 PM</p>
                  <p className="text-gray-300">Sábado: 8:00 AM - 7:00 PM</p>
                  <p className="text-gray-300">Domingo: Cerrado</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-[#080808] p-8 rounded-lg shadow-lg border-2 border-gray-700">
            <h3 className="text-2xl font-bold mb-6 text-white">Ubicación</h3>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg">
              <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1952.1422179292697!2d-75.66020588248416!3d4.540765913871035!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e38f4561a888ab9%3A0xa7d710c09c33657b!2sFlora%20Plaza!5e0!3m2!1sen!2sco!4v1747803320904!5m2!1sen!2sco"
                width="600" 
                height="450" 
                style={{ border: 0 }} 
                allowFullScreen={false} 
                loading="lazy"
                className="absolute inset-0 w-full h-full"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;