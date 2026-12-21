import { placeholderBarbers, placeholderServices } from "@/features/catalog/placeholder";
import BarbersSection from "@/features/home/barbers-section";
import Hero from "@/features/home/hero";
import ServicesSection from "@/features/home/services-section";
import StepsSection from "@/features/home/steps-section";
import VisitSection from "@/features/home/visit-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ServicesSection services={placeholderServices} />
      <BarbersSection barbers={placeholderBarbers} />
      <StepsSection />
      <VisitSection />
    </>
  );
}
