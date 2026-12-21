export type CatalogService = {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  priceCents: number;
};

export type CatalogBarber = {
  id: string;
  name: string;
  title: string;
  bio: string;
};

export const placeholderServices: CatalogService[] = [
  {
    id: "classic-cut",
    name: "Classic Cut",
    description: "Scissor and clipper cut, wash and style.",
    durationMin: 45,
    priceCents: 4000
  },
  {
    id: "skin-fade",
    name: "Skin Fade",
    description: "Seamless fade down to the skin, finished with a razor line-up.",
    durationMin: 60,
    priceCents: 5000
  },
  {
    id: "beard-trim",
    name: "Beard Trim & Shape",
    description: "Shape, line-up and hot towel finish.",
    durationMin: 30,
    priceCents: 2500
  },
  {
    id: "cut-and-beard",
    name: "Cut & Beard",
    description: "Any haircut plus a full beard trim.",
    durationMin: 75,
    priceCents: 6500
  },
  {
    id: "hot-towel-shave",
    name: "Hot Towel Shave",
    description: "Traditional straight-razor shave with hot towels.",
    durationMin: 45,
    priceCents: 4500
  },
  {
    id: "kids-cut",
    name: "Kids Cut",
    description: "For ages 12 and under.",
    durationMin: 30,
    priceCents: 3000
  }
];

export const placeholderBarbers: CatalogBarber[] = [
  {
    id: "marcus-hale",
    name: "Marcus Hale",
    title: "Founder · Fades",
    bio: "Twelve years behind the chair. Known for clean skin fades."
  },
  {
    id: "diego-ramos",
    name: "Diego Ramos",
    title: "Senior barber · Scissor work",
    bio: "Classic and textured cuts, longer styles."
  },
  {
    id: "theo-brooks",
    name: "Theo Brooks",
    title: "Barber · Beards & shaves",
    bio: "Straight-razor shaves and sharp beard work."
  },
  {
    id: "ava-lin",
    name: "Ava Lin",
    title: "Barber · Modern cuts",
    bio: "Crops, tapers and kids' cuts."
  }
];
