# Provider contract for the discovery vertical

## Browser adapters currently implemented

- `VITE_POI_API_URL`: an authorized/self-hosted Overpass-compatible `/api/interpreter` endpoint. Requests use POST with validated query text; only catalogue-registered candidate tags can be used, radius is constrained to 100 m–25 km, and output is limited/deduplicated. `fee=no`, `delivery=yes` and `takeaway=yes` are treated as property filters rather than standalone place categories; these require a candidate place category to avoid broad, misleading results. Public shared Overpass instances are not configured by default.
- `VITE_GEOCODER_URL`: a specifically authorized Photon/Pelias-compatible endpoint accepting `?q=` and returning GeoJSON features with `geometry.coordinates` in WGS84 order `[longitude, latitude]`, plus `properties.label` or `properties.name`. Results are limited to six. Geocoding calls time out after 12 seconds. Browser CORS must be enabled by the provider. Public Nominatim autocomplete is not used.
- `VITE_ROUTING_CAR_URL`, `VITE_ROUTING_BIKE_URL`, `VITE_ROUTING_FOOT_URL`: separate OSRM-compatible profile bases, each accepting `/{lon1},{lat1};{lon2},{lat2}?overview=full&geometries=geojson&steps=false` and returning an OSRM `routes[0]` with distance in meters, duration in seconds, and GeoJSON LineString. The integration refuses to fall back between modes. Use only profiles that genuinely represent the named mode.
- `VITE_MAP_STYLE_LIGHT_URL`, `VITE_MAP_STYLE_DARK_URL`: permitted MapLibre style JSON URLs with working glyphs/sprites/tiles and attribution. The configured style must support the intended commercial use. Attribution is kept visible through MapLibre controls.

These are deliberately blank by default. A value in `.env.local` is public when prefixed `VITE_`; never put a secret there. Confirm provider terms, CORS, rates, coverage, retention, attribution and budget before using real user data. No community service is promised as an unlimited production backend.

## Limitations

The current working vertical lets a user enter origin and destination, geocode both, calculate one actual route, add additional routes to the same MapLibre map, select route cards/legend entries or click a line, and open the selected destination in Google Maps, Apple Maps or Waze. Waze is disabled for cycling/walking. The external app recalculates its own itinerary. Route estimates explicitly state no live traffic.

Overlap disambiguation, expanded touch hit targets, a verified same-origin lock for multiple routes, provider health/circuit breaker/cache, POI discovery, live autocomplete suggestions, offline resilience and automated provider contract tests remain to be implemented. The static Paris display remains a clearly labelled visual-only fixture until a live route exists; it is never mixed into a live route list.
