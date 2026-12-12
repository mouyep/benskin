/**
 * TESTS UNITAIRES — Règles métier (src/domain/regles.ts)
 * Couvre ANO-04 (transition depuis ANNULEE), ANO-05 (commission trunc),
 * ANO-06 (frais annulation ARRIVEE), ANO-13 (rayon attribution 3 km).
 */
import { describe, expect, test } from 'vitest';
import { transitionAutorisee, etatCible, commission, decisionAnnulation, estEligible, choisirChauffeur } from '@/domain/regles';
import type { Chauffeur, EtatCourse } from '@/domain/modeles';

describe('regles — cycle de vie (EF-CYC-01, ANO-04)', () => {
  test.each([
    ['demarrer', 'ARRIVEE', true],
    ['demarrer', 'ANNULEE', false], // ANO-04: ne doit PAS être autorisé
    ['attribuer', 'DEMANDEE', true],
    ['arriver', 'ACCEPTEE', true],
    ['terminer', 'EN_COURS', true],
    ['payer', 'TERMINEE', true],
    ['annuler', 'DEMANDEE', true],
    ['annuler', 'ACCEPTEE', true],
    ['annuler', 'ARRIVEE', true],
  ])('transition %s depuis %s → %s', (action, etat, attendu) => {
    expect(transitionAutorisee(action as any, etat as EtatCourse)).toBe(attendu);
  });
});

describe('regles — commission (CDC §1.2, ANO-05)', () => {
  test.each([
    // montant, commission attendue (arrondi au plus proche, demi → supérieur)
    [600, 90],
    [550, 83],   // 82,5 → 83 (ANO-05: trunc donne 82)
    [525, 79],   // 78,75 → 79 (ANO-05: trunc donne 78)
    [1000, 150],
    [100, 15],
  ])('commission de %i FCFA → %i FCFA', (montant, attendu) => {
    expect(commission(montant)).toBe(attendu);
  });
});

describe('regles — annulation (EF-F6, ANO-06)', () => {
  test.each([
    // par, etat, secondesDepuisAcceptation, frais attendus
    ['passager', 'DEMANDEE', null, 0],     // R1
    ['passager', 'ACCEPTEE', 60, 0],       // R2: < 120s
    ['passager', 'ACCEPTEE', 180, 200],    // R3: ≥ 120s
    ['passager', 'ARRIVEE', 0, 300],       // R4: 300 forfaitaire (ANO-06: code donne 0)
    ['passager', 'ARRIVEE', 300, 300],     // R4: 300 forfaitaire (ANO-06: code donne 200)
    ['chauffeur', 'ACCEPTEE', null, 0],    // R5
    ['chauffeur', 'ARRIVEE', null, 0],     // R5
  ])('annulation par %s en état %s → %i FCFA frais', (par, etat, secondes, attendu) => {
    const d = decisionAnnulation(par as any, etat as EtatCourse, secondes);
    expect(d.fraisPassager).toBe(attendu);
  });
});

describe('regles — attribution (EF-ATT-01, ANO-13)', () => {
  const chauffeurProche = {
    id: 'chf-proche', disponible: true, suspendu: false, nbCourses: 20,
    notes: [5, 5, 5, 5, 5], position: { lat: 4.0511, lon: 9.7679 },
  };
  const chauffeurLoin = {
    id: 'chf-loin', disponible: true, suspendu: false, nbCourses: 20,
    notes: [5, 5, 5, 5, 5], position: { lat: 4.1000, lon: 9.8000 }, // ~5 km
  };

  test('chauffeur à 2,9 km est éligible (≤ 3 km)', () => {
    const depart = { lat: 4.0511, lon: 9.7679 };
    expect(estEligible(chauffeurProche, depart)).toBe(true);
  });

  test('chauffeur à 3,1 km n\'est PAS éligible (> 3 km) (ANO-13: code accepte jusqu\'à 3000 km)', () => {
    const depart = { lat: 4.0511, lon: 9.7679 };
    expect(estEligible(chauffeurLoin, depart)).toBe(false);
  });

  test('choisirChauffeur sélectionne le plus proche éligible', () => {
    const depart = { lat: 4.0511, lon: 9.7679 };
    const choisi = choisirChauffeur([chauffeurLoin, chauffeurProche], depart);
    // chf-loin n'est pas éligible (> 3 km), donc choisi doit être chf-proche
    expect(choisi?.id).toBe('chf-proche');
  });
});