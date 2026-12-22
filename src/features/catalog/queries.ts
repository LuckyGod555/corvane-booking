import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Catalog } from "./types";

export const getCatalog = async (): Promise<Catalog> => {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const supabase = createPublicClient();
  const [services, barbers, links, hours] = await Promise.all([
    supabase
      .from("services")
      .select("id, slug, name, description, duration_min, price_cents")
      .order("sort_order"),
    supabase.from("barbers").select("id, slug, name, title, bio").order("sort_order"),
    supabase.from("barber_services").select("barber_id, service_id"),
    supabase.from("working_hours").select("barber_id, weekday")
  ]);

  if (services.error || barbers.error || links.error || hours.error) {
    throw new Error("Failed to load the catalog");
  }

  return {
    services: services.data.map((service) => ({
      id: service.id,
      slug: service.slug,
      name: service.name,
      description: service.description,
      durationMin: service.duration_min,
      priceCents: service.price_cents
    })),
    barbers: barbers.data.map((barber) => ({
      ...barber,
      serviceIds: links.data
        .filter((link) => link.barber_id === barber.id)
        .map((link) => link.service_id),
      weekdays: hours.data
        .filter((row) => row.barber_id === barber.id)
        .map((row) => row.weekday)
        .sort()
    }))
  };
};
