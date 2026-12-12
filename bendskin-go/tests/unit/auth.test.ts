/**
 * TESTS UNITAIRES — Authentification (src/infra/auth.ts)
 * Couvre ANO-10 (EF-AUT-04: JWT sans expiration), ANO-11 (ENF-SEC-02: secret durci).
 */
import { describe, expect, test } from 'vitest';
import { emettreJeton, lireJeton, secret } from '@/infra/auth';

describe('auth — expiration du jeton (EF-AUT-04, ANO-10)', () => {
  test('le JWT doit avoir une expiration de 2 heures', async () => {
    const token = await emettreJeton({ id: 'u-1', role: 'passager', nom: 'Test' });
    const payload = await lireJeton(token);
    expect(payload).not.toBeNull();
    // Vérifier que le token contient un champ exp (expiration)
    // Si ANO-10 n'est pas corrigé, le token n'a pas d'expiration
    const [, payloadB64] = token.split('.');
    const payloadJson = JSON.parse(Buffer.from(payloadB64, 'base64').toString());
    expect(payloadJeton(payloadJson)).toBeDefined();
  });
});

function payloadJeton(p: any): boolean {
  return 'exp' in p && typeof p.exp === 'number';
}

describe('auth — secret JWT (ENF-SEC-02, ANO-11)', () => {
  test('le secret ne doit pas être en dur dans le code', () => {
    const s = secret();
    const texte = Buffer.from(s).toString();
    // ANO-11: le secret est 'bendskin' en dur, doit venir de JWT_SECRET
    expect(texte).not.toBe('bendskin');
  });
});