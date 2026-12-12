/**
 * TESTS UNITAIRES — Tarification (src/domain/tarif.ts)
 * Chaque test révèle un défaut suspect (préfixe ANO-) ou valide une exigence du CDC.
 * Oraux basés uniquement sur le Cahier des charges v1.0.
 */
import { describe, expect, test } from 'vitest';
import { tarif, tranchesKm, estNuit } from '@/domain/tarif';

// 09:00 UTC = 10:00 Douala → jour
const JOUR = new Date('2026-11-23T09:00:00Z');
// 21:00 UTC = 22:00 Douala → début de nuit (inclusif)
const NUIT_DEBUT = new Date('2026-11-23T21:00:00Z');
// 23:00 UTC = 00:00 Douala → nuit
const NUIT_PLEINE = new Date('2026-11-23T23:00:00Z');
// 05:00 UTC = 06:00 Douala → plus de nuit (exclusif)
const JOUR_AVANT_6 = new Date('2026-11-24T05:00:00Z');

describe('tarif — tranches kilométriques (EF-TAR-03, ANO-01)', () => {
  test.each([
    // distanceM, tranches attendues (CDC: ⌈(d−1000)/500⌉ si d>1000, sinon 0)
    [500, 0],
    [1000, 0],
    [1001, 1],
    [1499, 1],
    [1500, 1],
    [1501, 2],
    [2000, 2],
    [2600, 4],
    [30000, 58],
  ])('distance %i m → %i tranche(s)', (distanceM, attendu) => {
    expect(tranchesKm(distanceM)).toBe(attendu);
  });
});

describe('tarif — montants (EF-TAR-03 à EF-TAR-07, ANO-01)', () => {
  test.each([
    [500, 0, JOUR, 500],
    [800, 0, JOUR, 500],
    [1000, 0, JOUR, 500],
    [1001, 0, JOUR, 500],
    [1500, 0, JOUR, 500],
    [2000, 0, JOUR, 500],
    [2600, 0, JOUR, 600],
    [30000, 0, JOUR, 4650],
  ])('distance %i m, attente %i s → %i FCFA (jour)', (distanceM, attenteSec, heure, attendu) => {
    expect(tarif(distanceM, attenteSec, heure).montant).toBe(attendu);
  });
});

describe('tarif — majoration de nuit (EF-TAR-06, ANO-02)', () => {
  test.each([
    [2600, JOUR, 600],
    [2600, NUIT_DEBUT, 800],
    [2600, NUIT_PLEINE, 800],
    [2600, JOUR_AVANT_6, 600],
  ])('distance %i m à %s → %i FCFA', (distanceM, heure, attendu) => {
    expect(tarif(distanceM, 0, heure).montant).toBe(attendu);
  });
});

describe('tarif — ANO-09 fuseau horaire (ENF-HOR-01)', () => {
  test('21:00 UTC = 22:00 Douala doit être considéré comme nuit', () => {
    const r = tarif(2600, 0, NUIT_DEBUT);
    expect(r.montant).toBe(800);
    expect(r.detail.nuit).toBe(true);
  });

  test('05:00 UTC = 06:00 Douala ne doit plus être nuit', () => {
    const r = tarif(2600, 0, JOUR_AVANT_6);
    expect(r.montant).toBe(600);
    expect(r.detail.nuit).toBe(false);
  });
});

describe('tarif — attente (EF-TAR-04)', () => {
  test.each([
    [0, 0],
    [180, 0],
    [181, 1],
    [240, 1],
    [241, 2],
  ])('attente %i s → %i minute(s) facturée(s)', (attenteSec, minutes) => {
    const { detail } = tarif(1000, attenteSec, JOUR);
    expect(detail.minutesAttente).toBe(minutes);
  });
});

describe('tarif — erreurs (EF-TAR-08)', () => {
  test('distance > 30000 m doit lever HorsZoneError', () => {
    expect(() => tarif(30001, 0, JOUR)).toThrow('distance hors zone');
  });
});
