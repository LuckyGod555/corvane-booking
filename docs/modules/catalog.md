# Catalog (`src/features/catalog`)

Services and barbers that customers can book. Read by the home page and the booking flow.

## How it works

`getCatalog()` (`queries.ts`) reads active services, active barbers and the barber–service links with the [public Supabase client](../platform/supabase.md) and maps them to the types in `types.ts`. Prices are integer cents, durations minutes; each barber carries the ids of the services they perform and the weekdays they work (from `working_hours`, used by the booking calendar). The function is `use cache` with `cacheLife("hours")` and tag `catalog`, so the home page renders it into the static shell. Links to booking use the service `slug`.

## Known gaps

- Nothing calls `updateTag("catalog")` yet, because the catalog has no editor; changes in the database show up within the cache lifetime.

## Related

- [home.md](home.md)

<!--
sources: [src/features/catalog/**]
-->
