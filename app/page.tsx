import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import CapabilitiesSection from '@/components/CapabilitiesSection';
import TechnologySection from '@/components/TechnologySection';
import MissionsSection from '@/components/MissionsSection';
import CareersSection from '@/components/CareersSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <main className="min-h-screen w-full bg-[#0D0D10] text-[#F4F4F6]">
      <Header />
      <HeroSection />
      <CapabilitiesSection />
      <TechnologySection />
      <MissionsSection />
      <CareersSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
