import {describe,expect,it} from 'vitest';
import {formatDistance,METERS_PER_MILE} from './units';
describe('distance display',()=>{
 it('converts meters to miles using the exact conversion factor',()=>expect(formatDistance(METERS_PER_MILE,'mi')).toBe('1.0 mi'));
 it('uses meters for short metric distances and kilometers otherwise',()=>{expect(formatDistance(850,'km')).toBe('850 m');expect(formatDistance(1250,'km')).toBe('1.3 km')});
 it('does not emit NaN for invalid distances',()=>expect(formatDistance(Number.NaN,'mi')).toBe('—'));
});
