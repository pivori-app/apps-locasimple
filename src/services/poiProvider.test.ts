import {describe,expect,it} from 'vitest';
import {buildOverpassQuery} from './poiProvider';
describe('Overpass query adapter',()=>{
 it('validates meter radius and serializes WGS84 as latitude,longitude',()=>{const q=buildOverpassQuery([2.35,48.86],2000,['Cafés et salons de thé']);expect(q).toContain('around:2000,48.86,2.35');expect(q).toContain('["amenity"="cafe"]')});
 it('rejects arbitrary and property-only queries rather than broad-scanning',()=>{expect(()=>buildOverpassQuery([2.35,48.86],2000,['free text ](;'])).toThrow('correspondance');expect(()=>buildOverpassQuery([2.35,48.86],2000,['Sorties gratuites'])).toThrow('correspondance cartographique')});
 it('allows a transversal free-entry filter only alongside a place category',()=>{const q=buildOverpassQuery([2.35,48.86],2000,['Cafés et salons de thé','Sorties gratuites']);expect(q).toContain('["amenity"="cafe"]');expect(q).not.toContain('["fee"="no"]')});
 it('keeps the parking query scoped and refuses unresolved category mappings',()=>{const parking=buildOverpassQuery([2.35,48.86],2000,['Parking']);expect(parking).toContain('["amenity"="parking"]');expect(parking).not.toContain('charging_station');expect(()=>buildOverpassQuery([2.35,48.86],2000,['Localisation automatique'])).toThrow('correspondance cartographique')});
 it('rejects out-of-range coordinate and search radius',()=>{expect(()=>buildOverpassQuery([181,48],2000,['Cafés et salons de thé'])).toThrow('Coordonnées');expect(()=>buildOverpassQuery([2.35,48.86],30000,['Cafés et salons de thé'])).toThrow('rayon')});
});
