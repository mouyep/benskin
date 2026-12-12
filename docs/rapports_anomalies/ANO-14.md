# Rapport d'anomalie ANO-14

## Identifiant et titre
**ANO-14 : Risque de double débit concurrent (pas d'état atomique TERMINEE → PAIEMENT_EN_COURS)**

## Exigence violée
**EF-PAI-03** : Payer : opérateur ORANGE ou MTN, sinon 400. Le passage TERMINEE → PAIEMENT_EN_COURS est atomique : si plusieurs demandes de paiement arrivent en même temps, une seule aboutit, les autres reçoivent 409.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire) + API Routes Next.js

## Étapes de reproduction
1. Créer une course et la passer en état TERMINEE
2. Envoyer deux requêtes `POST /api/courses/:id/payer` simultanées pour la même course
3. Vérifier l'état final de la course et les débits

## Résultat attendu / obtenir

| Scénario | Attendu (EF-PAI-03) | Obtenu (code) |
|--------|---------------------|---------------|
| Deux paiements simultanés pour une course TERMINEE | Un seul succès (200 → PAYEE), l'autre échec (409) | **Les deux aboutissent** (deux fois 200 → PAYEE) |

**Oracle :** L'état atomique `TERMINEE → PAIEMENT_EN_COURS` doit empêcher le double débit.

## Test qui le démontre
Fichier : `tests/api/course.test.ts` — `POST /api/courses/:id/payer — atomicité (ANO-14, EF-PAI-03) > deux paiements simultanés pour la même course ne doivent pas aboutir tous les deux`
- Deux paiements réussissent ❌ (obtenu : les deux aboutissent)

## Sévérité et priorité
- **Sévérité :** Critique (risque de double débit financier)
- **Priorité :** P0

## Technique qui l'a révélée
Test de concurrence avec deux requêtes POST simultanées vers `/api/courses/:id/payer`

## Hypothèse de cause
Le fichier `src/services/services.ts` fonction `payer` utilise `depot.majCourse(id, { etat: 'PAIEMENT_EN_COURS' })` au lieu de `depot.transitionCourse(id, 'TERMINEE', 'PAIEMENT_EN_COURS')`. La fonction `transitionCourse` vérifie que l'état courant vaut `de` avant de changer, ce qui empêche le double passage. La méthode `majCourse` modifie l'état sans condition, permettant à deux requêtes concurrentes de passer toutes deux en `PAIEMENT_EN_COURS`.
