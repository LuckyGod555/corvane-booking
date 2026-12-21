export type CatalogService = {
  id: string;
  slug: string;
  name: string;
  description: string;
  durationMin: number;
  priceCents: number;
};

export type CatalogBarber = {
  id: string;
  slug: string;
  name: string;
  title: string;
  bio: string;
  serviceIds: string[];
};

export type Catalog = {
  services: CatalogService[];
  barbers: CatalogBarber[];
};
