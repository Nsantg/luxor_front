import Hero from '@/components/home/Hero';
import Services from '@/components/home/Services';
import Partners from '@/components/home/Partners';
import Gallery from '@/components/home/Gallery';
import Contact from '@/components/home/Contact';

export default function Home() {
    return (
        <div className="landing-main">
            <Hero />
            <Services />
            <Partners />
            <Gallery />
            <Contact />
        </div>
    );
}