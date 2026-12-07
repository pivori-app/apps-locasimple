import { describe, expect, it } from 'vitest';
import { profileForMode } from './providers';

describe('routing mode registry', () => {
  it.each([
    ['Voiture', 'driving'],
    ['Vélo', 'cycling'],
    ['À pied', 'walking'],
  ] as const)('maps configured mode %s to its matching profile', (mode, profile) => {
    expect(profileForMode(mode)).toBe(profile);
  });

  it.each(['Bus', 'Tramway', 'Taxi/VTC', 'Covoiturage', 'Navibus', 'Féerie', '']) (
    'rejects unsupported mode %j instead of falling back to driving', (mode) => {
      expect(() => profileForMode(mode)).toThrow(`Le mode « ${mode} » n’a pas de profil d’itinéraire configuré.`);
    },
  );
});
