/**
 * TESTS D'API — Authentification (src/app/api/auth/)
 * Couvre ANO-08 (ENF-CONF-01: mot de passe dans les logs), ANO-10 (EF-AUT-04: JWT expiration).
 */
import { beforeEach, describe, expect, test } from 'vitest';
import { api, reinitialiser } from '../helpers/api';

beforeEach(reinitialiser);

describe('POST /api/auth/connexion — conformité (ANO-08, ENF-CONF-01)', () => {
  test('le mot de passe ne doit pas apparaître dans les logs', async () => {
    const r = await api('POST', '/api/auth/connexion', {
      corps: { telephone: '+237677000001', motDePasse: 'motdepasse-demo' },
    });
    expect(r.statut).toBe(200);
    expect(r.donnees.token).toBeDefined();
    // ANO-08: le mot de passe ne doit pas être journalisé en clair
    // Ce test est vérifié via GET /api/test/journal (voir ci-dessous)
  });

  test('le journal ne doit pas contenir le mot de passe en clair', async () => {
    await api('POST', '/api/auth/connexion', {
      corps: { telephone: '+237677000001', motDePasse: 'motdepasse-demo' },
    });
    const r = await api('GET', '/api/test/journal');
    expect(r.statut).toBe(200);
    const journalText = JSON.stringify(r.donnees.lignes);
    // ANO-08: le mot de passe ne doit pas apparaître dans les logs
    expect(journalText).not.toContain('motdepasse-demo');
    expect(journalText).not.toContain('motDePasse');
  });
});

describe('POST /api/auth/connexion — expiration du jeton (ANO-10, EF-AUT-04)', () => {
  test('le JWT doit expirer après 2 heures', async () => {
    const r = await api('POST', '/api/auth/connexion', {
      corps: { telephone: '+237677000001', motDePasse: 'motdepasse-demo' },
    });
    expect(r.statut).toBe(200);
    const token = r.donnees.token;
    // Vérifier que le token contient un champ exp
    const [, payloadB64] = token.split('.');
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64').toString());
    // ANO-10: le token n'a pas d'expiration (doit être corrigé pour avoir exp avec 2h de validité)
    expect(payload.exp).toBeDefined();
    // L'expiration doit être environ maintenant + 2 heures
    const maintenant = Date.now() / 1000;
    expect(payload.exp).toBeGreaterThan(maintenant + 3600); // au moins 1h dans le futur
    expect(payload.exp).toBeLessThan(maintenant + 100000); // pas plus de 24h
  });
});
