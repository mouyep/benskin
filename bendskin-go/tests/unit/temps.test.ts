/**
 * TESTS UNITAIRES — Temps (src/domain/temps.ts)
 * Couvre ANO-09 (ENF-HOR-01: heure de Douala au lieu de l'heure serveur).
 */
import { describe, expect, test } from 'vitest';
import { heureLocale, enDouala } from '@/domain/temps';

describe('temps — heureLocale doit utiliser Douala (UTC+1), ANO-09 (ENF-HOR-01)', () => {
  // Avec TZ=UTC dans vitest.config.ts, getHours() retourne l'heure UTC
  // À Douala (UTC+1), il faut ajouter 1 heure

  test('21:00 UTC doit être 22:00 à Douala (début de nuit)', () => {
    const d = new Date('2026-11-23T21:00:00Z');
    // enDouala doit donner heure=22
    const douala = enDouala(d);
    expect(douala.heure).toBe(22);
    // heureLocale (bogue) retourne getHours() = 21 (UTC)
    expect(heureLocale(d)).toBe(21); // Confirme le bogue: utilise l'heure serveur
  });

  test('05:00 UTC doit être 06:00 à Douala (fin de nuit, exclusif)', () => {
    const d = new Date('2026-11-24T05:00:00Z');
    const douala = enDouala(d);
    expect(douala.heure).toBe(6);
    expect(heureLocale(d)).toBe(5); // Confirme le bogue: utilise l'heure serveur
  });

  test('09:00 UTC doit être 10:00 à Douala (jour)', () => {
    const d = new Date('2026-11-23T09:00:00Z');
    const douala = enDouala(d);
    expect(douala.heure).toBe(10);
    expect(heureLocale(d)).toBe(9); // Confirme le bogue: utilise l'heure serveur
  });
});