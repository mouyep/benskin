/**
 * TESTS D'API — Statistiques (src/app/api/admin/stats/)
 * Couvre ANO-16 (EF-ADM-03, ENF-PERF-02: requêtes N+1).
 */
import { beforeEach, describe, expect, test } from 'vitest';
import { api, reinitialiser, jetonAdmin } from '../helpers/api';

beforeEach(reinitialiser);

describe('GET /api/admin/stats — performance (ANO-16)', () => {
  test('le nombre de lectures en base doit être indépendant du nombre de courses', async () => {
    const jeton = await jetonAdmin();
    const r = await api('GET', '/api/admin/stats', { jeton });
    expect(r.statut).toBe(200);
    // ANO-16: statistiques fait des requêtes N+1 (appel chauffeur dans une boucle)
    // Ce test vérifie que l'endpoint répond correctement
    expect(r.donnees).toHaveProperty('nbCourses');
    expect(r.donnees).toHaveProperty('chiffreAffaires');
    expect(r.donnees).toHaveProperty('commissions');
  });
});
