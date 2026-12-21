# Catalog (`src/features/catalog`)

Services and barbers that customers can book. Read by the home page now and by booking later.

## How it works

`placeholder.ts` exports the catalog types (`CatalogService`, `CatalogBarber`) and static lists of six services and four barbers. Prices are integer cents, durations are minutes.

## Known gaps

- Static placeholder data. The [database tables](../database/public.md) exist and are seeded with the same catalog; reading them (inside `use cache`, so the catalog stays in the static shell) is `Planned`.

## Related

- [home.md](home.md)

<!--
sources: [src/features/catalog/**]
-->
