export type DistanceUnit='km'|'mi';
export const METERS_PER_MILE=1609.344;
export function formatDistance(meters:number,unit:DistanceUnit):string{
 if(!Number.isFinite(meters)||meters<0)return '—';
 if(unit==='mi')return `${(meters/METERS_PER_MILE).toFixed(1)} mi`;
 return meters<1000?`${Math.round(meters)} m`:`${(meters/1000).toFixed(1)} km`;
}
