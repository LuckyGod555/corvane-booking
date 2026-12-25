import { getCatalog } from "@/features/catalog/queries";
import BarbersSection from "@/features/home/barbers-section";
import Hero from "@/features/home/hero";
import ServicesSection from "@/features/home/services-section";
import StepsSection from "@/features/home/steps-section";
import VisitSection from "@/features/home/visit-section";

export default async function HomePage() {
  const catalog = await getCatalog();

  return (
    <>
      <Hero catalog={catalog} />
      <ServicesSection services={catalog.services} />
      <BarbersSection barbers={catalog.barbers} />
      <StepsSection />
      <VisitSection />
    </>
  );
}
