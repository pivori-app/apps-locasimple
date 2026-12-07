export type LngLat = [longitude: number, latitude: number];
export type RouteResult = { distance: number; duration: number; geometry: { type: 'LineString'; coordinates: LngLat[] } };
export type GeoResult = { label: string; coordinate: LngLat };
const env = import.meta.env;
const timeoutFetch = async (url: string, signal?: AbortSignal) => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 12_000);
  signal?.addEventListener('abort', () => controller.abort(), { once: true });
  try { return await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } }); }
  finally { window.clearTimeout(timer); }
};
function requireProvider(value: string | undefined, label: string): string {
  if (!value) throw new Error(`${label} n’est pas configuré. Ajoutez le fournisseur autorisé correspondant dans .env.local.`);
  return value.replace(/\/$/, '');
}
export async function geocode(query: string, signal?: AbortSignal): Promise<GeoResult[]> {
  const base = requireProvider(env.VITE_GEOCODER_URL, 'Le géocodage');
  const url = new URL(base);
  url.searchParams.set('q', query);
  const response = await timeoutFetch(url.toString(), signal);
  if (!response.ok) throw new Error(`Le service d’adresse a répondu ${response.status}.`);
  const data: unknown = await response.json();
  const features = typeof data === 'object' && data !== null && 'features' in data && Array.isArray(data.features) ? data.features : [];
  return features.slice(0, 6).flatMap((feature: unknown) => {
    if (typeof feature !== 'object' || feature === null || !('geometry' in feature) || !('properties' in feature)) return [];
    const geometry = feature.geometry;
    if (typeof geometry !== 'object' || geometry === null || !('coordinates' in geometry) || !Array.isArray(geometry.coordinates)) return [];
    const coordinates = geometry.coordinates;
    const properties = feature.properties;
    const label = typeof properties === 'object' && properties !== null && 'label' in properties && typeof properties.label === 'string' ? properties.label : typeof properties === 'object' && properties !== null && 'name' in properties && typeof properties.name === 'string' ? properties.name : 'Adresse';
    const coordinate: LngLat = [Number(coordinates[0]), Number(coordinates[1])];
    return coordinate.every(Number.isFinite) ? [{ label, coordinate }] : [];
  });
}
export async function getRoute(origin: LngLat, destination: LngLat, profile: 'driving' | 'cycling' | 'walking', signal?: AbortSignal): Promise<RouteResult> {
  const configured = profile === 'driving' ? env.VITE_ROUTING_CAR_URL : profile === 'cycling' ? env.VITE_ROUTING_BIKE_URL : env.VITE_ROUTING_FOOT_URL;
  const base = requireProvider(configured, `Le routage ${profile === 'driving' ? 'voiture' : profile === 'cycling' ? 'vélo' : 'piéton'}`);
  const url = `${base.replace(/\/$/, '')}/${origin[0]},${origin[1]};${destination[0]},${destination[1]}?overview=full&geometries=geojson&steps=false`;
  const response = await timeoutFetch(url, signal);
  if (!response.ok) throw new Error(`Le calcul d’itinéraire a répondu ${response.status}.`);
  const body = await response.json();
  const route = body.routes?.[0];
  if (!route?.geometry?.coordinates?.length) throw new Error('Aucun itinéraire disponible pour cette destination.');
  return { distance: route.distance, duration: route.duration, geometry: route.geometry };
}
export type RoutingProfile = 'driving' | 'cycling' | 'walking';
const routingProfiles: Record<string, RoutingProfile> = {
  'Voiture': 'driving',
  'Vélo': 'cycling',
  'À pied': 'walking',
};
/** Never silently turn an unsupported transport mode into a car route. */
export function profileForMode(mode: string): RoutingProfile {
  const profile = routingProfiles[mode];
  if (!profile) throw new Error(`Le mode « ${mode} » n’a pas de profil d’itinéraire configuré.`);
  return profile;
}
