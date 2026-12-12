/**
 * TESTS UNITAIRES — Validation (src/domain/validation.ts)
 * Couvre ANO-03 (plaque trop permissive), ANO-15 (ReDoS), EF-CHF-01 à EF-CHF-08.
 */
import { describe, expect, test } from 'vitest';
import { nomValide, telephoneValide, plaqueValide, permisValide, motDePasseValide, validerChauffeur } from '@/domain/validation';
import { enDouala } from '@/domain/temps';

describe('validation — nom (EF-CHF-01)', () => {
  test.each([
    ['Paul Ngô', true],
    ["Hervé N'Diaye", true],
    ['Jean-Paul', true],
    ['A', false],           // trop court
    ['', false],            // vide
    ['123', false],         // commence par chiffre
    ['Paul@123', false],    // caractère spécial non autorisé
  ])('nom "%s" → %s', (nom, attendu) => {
    expect(nomValide(nom)).toBe(attendu);
  });
});

describe('validation — téléphone (EF-CHF-02)', () => {
  test.each([
    ['+237699123456', true],
    ['+237200123456', true],
    ['+237599123456', false], // commence par 5
    ['+23769912345', false],  // 8 chiffres
    ['+2376991234567', false], // 10 chiffres
    ['+237 699 123 456', false], // espaces
    ['237699123456', false],   // pas de +237
  ])('téléphone "%s" → %s', (tel, attendu) => {
    expect(telephoneValide(tel)).toBe(attendu);
  });
});

describe('validation — permis (EF-CHF-04)', () => {
  test.each([
    ['LT1234567', true],
    ['lt1234567', false], // minuscules
    ['L1234567', false],  // 1 lettre
    ['LT123456', false],  // 6 chiffres
    ['LT12345678', false], // 8 chiffres
  ])('permis "%s" → %s', (permis, attendu) => {
    expect(permisValide(permis)).toBe(attendu);
  });
});

describe('validation — mot de passe (EF-CHF-03)', () => {
  test.each([
    ['azerty12', true],     // 8 chars
    ['MotDePasse123!', true], // > 8 chars
    ['abc123', false],      // 6 chars
    ['', false],            // vide
  ])('mot de passe "%s" → %s', (mdp, attendu) => {
    expect(motDePasseValide(mdp)).toBe(attendu);
  });
});

describe('validation — plaque d\'immatriculation (EF-CHF-05, ANO-03, ANO-15)', () => {
  test.each([
    // plaque, attendu
    ['LT 123 AB', true],   // 3 chiffres
    ['CE 4567 CD', true],  // 4 chiffres
    ['LT 12345 AB', false], // 5 chiffres
    ['LT123 AB', false],   // pas d'espace
    ['LT 123 A', false],   // 1 lettre à la fin
    ['lt 123 ab', false],  // minuscules
    ['LT LT 123 AB', false], // ANO-03: trop permissif (deux groupes de lettres)
    ['L LT 123 AB', false],  // ANO-03: trop permissif
  ])('plaque "%s" → %s', (plaque, attendu) => {
    expect(plaqueValide(plaque)).toBe(attendu);
  });

  test('plaque vulnérable ReDoS ne doit pas bloquer (ENF-PERF-04, ANO-15)', () => {
    const debut = Date.now();
    const resultat = plaqueValide('A A A A A A A A A A A A A A A A A A A A A');
    const duree = Date.now() - debut;
    expect(duree).toBeLessThan(50); // ENF-PERF-04: < 50 ms
    expect(resultat).toBe(false);
  });
});

describe('validation — position (EF-CHF-08)', () => {
  // 23/11/2026 à 09:00 UTC = 10:00 Douala → personne née le 24/11/2005 n'a pas encore 21 ans
  const maintenant = new Date('2026-11-23T09:00:00Z');
  test.each([
    [{ dateNaissance: '2005-11-24', anneeMoto: 2022, position: { lat: 4.0511, lon: 9.7679 }, nom: 'Paul', telephone: '+237699123456', motDePasse: 'azerty12', permis: 'LT1234567', plaque: 'LT 123 AB' }, { dateNaissance: 'âge minimum : 21 ans' }],
    [{ dateNaissance: '2005-11-24', anneeMoto: 2022, position: { lat: 4.0511, lon: 9.7679 }, nom: 'Paul', telephone: '+237699123456', motDePasse: 'azerty12', permis: 'LT1234567', plaque: 'LT 123 AB' }, {}],
    [{ dateNaissance: '2005-11-24', anneeMoto: 2015, position: { lat: 4.0511, lon: 9.7679 }, nom: 'Paul', telephone: '+237699123456', motDePasse: 'azerty12', permis: 'LT1234567', plaque: 'LT 123 AB' }, { anneeMoto: 'moto de moins de 10 ans exigée' }],
    [{ dateNaissance: '2005-11-24', anneeMoto: 2022, position: { lat: 91, lon: 9.7679 }, nom: 'Paul', telephone: '+237699123456', motDePasse: 'azerty12', permis: 'LT1234567', plaque: 'LT 123 AB' }, { position: 'position invalide' }],
  ])('validerChauffeur détecte les erreurs', (donnees, erreursAttendues) => {
    const erreurs = validerChauffeur(donnees, maintenant);
    expect(erreurs).toEqual(erreursAttendues);
  });
});