import { describe, expect, it } from 'vitest';
import { categories, categoryEntries, transportModes } from './catalog';

describe('category registry',()=>{
 it('has stable unique IDs for groups and flattened entries',()=>{
  expect(new Set(categories.map(c=>c.id)).size).toBe(categories.length);
  expect(new Set(categoryEntries.map(c=>c.id)).size).toBe(categoryEntries.length);
 });
 it('retains original category and subcategory vocabulary',()=>{
  const labels=new Set([...categoryEntries.map(entry=>entry.label),...categories.map(group=>group.name)]);
  for(const label of ['Gastronomie','Rapide','Végétariens / végans','Pizza','Sushi','Cuisine du monde','Bars à vin','Pubs','Bars à cocktails','Salons de thé','Bibliothèques','D’occasion','Localisation automatique','Parking','Bornes de recharge','Banques et DAB','Hôpitaux','Cliniques','Dentistes','Médecins généralistes','Laboratoires d’analyses médicales','Centres de radiologie','Psychologues','Vétérinaires','Randonnées','Sentiers nature','Sorties gratuites','Hôtels','Auberges','Chambres d’hôtes','Camping','Locations de vacances']) expect(labels.has(label),`missing ${label}`).toBe(true);
 });
 it('labels provider mappings as indicative and preserves personal-only entries',()=>{
  expect(categoryEntries.every(entry=>entry.note.includes('indicative'))).toBe(true);
  expect(categoryEntries.some(entry=>entry.availability==='personal-entry'&&entry.label.includes('Nounou'))).toBe(true);
  expect(categoryEntries.some(entry=>entry.availability==='property-filter'&&entry.label==='Sorties gratuites')).toBe(true);
 });
 it('preserves the full 12 transport palette without advertising unsupported profiles as routable',()=>{expect(transportModes).toHaveLength(12);expect(transportModes.filter(mode=>mode.availability==='routing-profile-configurable').map(mode=>mode.name)).toEqual(['Voiture','Vélo','À pied']);expect(transportModes.find(mode=>mode.name==='Aéroport')?.availability).toBe('destination-only')});
 it('keeps the library versus bookshop distinction and duplicated access categories',()=>{const names=categories.map(c=>c.name);expect(names).toContain('Bibliothèques');expect(names).toContain('Librairies et bouquinistes');expect(categories.some(c=>c.id==='health-overlaps'&&c.children?.includes('Pharmacies'))).toBe(true)});
 it('does not have empty candidate mappings',()=>{
  expect(categoryEntries.filter(entry=>entry.availability==='candidate-mapping').every(entry=>entry.osmTags.length>0)).toBe(true);
 });
});
