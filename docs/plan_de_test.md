# Plan de test — BendSkin Go (Lot 1)

**Projet :** Vérification et Validation de Logiciel — INF563  
**Application :** BendSkin Go (réservation et paiement de moto-taxis à Douala)  
**Référence :** Cahier des charges v1.0 (fait foi)  
**Rôle :** Équipe qualité (V&V) — trouver et démontrer les défauts, sans les corriger  

---

## 1. Périmètre et objectifs

### 1.1 Périmètre
Le plan de test couvre l'ensemble des exigences fonctionnelles (EF-*) et non fonctionnelles (ENF-*) du cahier des charges, réparties sur neuf domaines :

| Domaine | Exigences | Description |
|---------|-----------|-------------|
| F1 | EF-CHF-01 à EF-CHF-11 | Inscription d'un chauffeur |
| F2 | EF-AUT-01 à EF-AUT-04 | Comptes et authentification |
| F3 | EF-TAR-01 à EF-TAR-09 | Estimation et tarification d'une course |
| F4 | EF-ATT-01 à EF-ATT-04 | Attribution d'un chauffeur |
| F5 | EF-CYC-01 à EF-CYC-02 | Cycle de vie d'une course |
| F6 | R1 à R5 (table de décision) | Annulation d'une course |
| F7 | EF-PAI-01 à EF-PAI-07 | Fin de course et paiement Mobile Money |
| F8 | EF-NOT-01 à EF-NOT-03 | Notation d'une course |
| F9 | EF-ADM-01 à EF-ADM-03 | Back-office administrateur |
| ENF | ENF-PERF, ENF-SEC, ENF-CONF, ENF-HOR, ENF-ROB | Exigences non fonctionnelles |

### 1.2 Objectifs
- Détecter un maximum des défauts suspects identifiés dans `defauts.md` (ANO-01 à ANO-16).
- Démontrer chaque défaut par un test automatisé qui échoue sur la version défectueuse.
- Ne **pas** corriger les défauts dans `src/` (conformément aux règles de l'énoncé).
- Préfixer chaque test révélant un défaut par `ANO-`.

---

## 2. Analyse des risques (matrice de risques)

### 2.1 Risques produits identifiés

| # | Risque | Exigence(s) concernée(s) | Probabilité | Impact | Cotation (P × I) | Priorité |
|---|--------|-------------------------|-------------|--------|------------------|----------|
| R1 | Tarif incorrect (tranche km) | EF-TAR-03 | Haute | Critique (argent) | Critique | P0 |
| R2 | Majoration de nuit absente à 22h | EF-TAR-06 | Haute | Critique (argent) | Critique | P0 |
| R3 | Heure serveur au lieu de Douala (UTC+1) | ENF-HOR-01 | Moyenne | Élevé | Élevé | P1 |
| R4 | Commission tronquée (Math.trunc) | Commission CDC §1.2 | Haute | Élevé (argent) | Élevé | P1 |
| R5 | Double débit paiement concurrent | EF-PAI-03 | Moyenne | Critique (argent) | Élevé | P1 |
| R6 | Annulation ARRIVEE frais incorrects | EF-F6 (R4) | Haute | Élevé | Élevé | P1 |
| R7 | Transition depuis état ANNULEE | EF-CYC-01 | Moyenne | Critique (données) | Élevé | P1 |
| R8 | XSS stocké sur commentaires | EF-NOT-03 / ENF-SEC-03 | Moyenne | Critique (sécurité) | Élevé | P1 |
| R9 | Mot de passe en clair dans les logs | ENF-CONF-01 | Haute | Critique (conformité légale) | Critique | P0 |
| R10 | Secret JWT en dur dans le code | ENF-SEC-02 | Basse | Critique (sécurité) | Élevé | P1 |
| R11 | JWT sans expiration | EF-AUT-04 | Moyenne | Élevé | Élevé | P1 |
| R12 | Absence de contrôle d'accès sur GET /courses/:id | EF-CYC-02 / ENF-SEC-01 | Moyenne | Critique (données) | Élevé | P1 |
| R13 | Rayon d'attribution 3 000 km au lieu de 3 km | EF-ATT-01 | Haute | Élevé | Élevé | P1 |
| R14 | Validation plaque trop permissive + ReDoS | EF-CHF-05 / ENF-PERF-04 | Moyenne | Moyen | Moyen | P2 |
| R15 | Requêtes N+1 dans statistiques (perf) | EF-ADM-03 / ENF-PERF-02 | Moyenne | Moyen | Moyen | P2 |
| R16 | Format plaque non conforme standard camerounais | EF-CHF-05 | Moyenne | Moyen | Moyen | P2 |

### 2.2 Légende des cotations
- **Probabilité :** Basse / Moyenne / Haute
- **Impact :** Moyen / Élevé / Critique
- **Cotation résultante :** Critique > Élevé > Moyen
- **Priorité de test :** P0 (bloquant, à tester en premier), P1 (important), P2 (secondaire)

---

## 3. Stratégie de test

### 3.1 Niveaux de test

| Niveau | Cible | Outil | Exigences couvertes |
|--------|-------|-------|---------------------|
| Unitaire | `src/domain/` (tarif, validation, regles, temps, geo) | Vitest | EF-TAR-*, EF-CHF-*, F4, F6, commission |
| API / Intégration | Routes REST via `tests/helpers/api.ts` | Vitest | F1 à F9, ENF-* |
| Bout en bout (E2E) | Interface utilisateur Next.js | Playwright | Parcours utilisateurs complets |
| Performance / Charge | Endpoints API sous charge | k6 | ENF-PERF-01, ENF-PERF-02, ENF-PERF-03 |
| Sécurité | Code source et dépendances | Semgrep, Trivy, npm audit | ENF-SEC-01 à ENF-SEC-04 |
| Conformité | Journaux et traitement des données | Tests dédiés | ENF-CONF-01 (Loi n°2024/017) |

### 3.2 Techniques de test par risque

| Risque | Technique de test | Justification |
|--------|-------------------|---------------|
| R1 (tranche km) | Valeurs limites sur distance (1000, 1001, 1500, 2600, 30000, 30001) | Bornes de tranche critiques |
| R2 (nuit 22h) | Valeurs limites sur l'heure (21:59, 22:00, 22:01, 05:59, 06:00) | Bornes de l'intervalle [22:00 ; 06:00[ |
| R3 (fuseau horaire) | Test avec heure UTC vs heure Douala | Vérifier l'utilisation de `enDouala()` |
| R4 (commission) | Valeurs limites (550 → 82,5 → 83 ; 600 → 90 ; 525 → 78,75 → 79) | Arrondi au plus proche, demi → supérieur |
| R5 (double débit) | Test de concurrence (plusieurs requêtes payer simultanées) + TLA+ | Race condition sur l'état de paiement |
| R6 (annulation ARRIVEE) | Table de décision F6 (R1 à R5) | Vérifier les 300 FCFA forfaitaires |
| R7 (état ANNULEE) | Transitions d'état invalides (demarrer depuis ANNULEE) | Machine à états, transitions interdites |
| R8 (XSS) | Injection de script dans commentaire, vérification du rendu HTML | Test de sécurité fonctionnelle |
| R9 (mot de passe logs) | Vérification du contenu du journal après connexion | Conformité loi n°2024/017 |
| R10 (secret JWT durci) | Analyse statique (Semgrep) + inspection du code | SAST |
| R11 (JWT expiration) | Vérification de l'absence de `.setExpirationTime()` | Inspection de code |
| R12 (contrôle d'accès) | Appel GET /courses/:id avec différents rôles | Test d'autorisation |
| R13 (rayon attribution) | Distance chauffeur à 2,9 km, 3,0 km, 3,1 km | Valeurs limites sur le rayon 3 km |
| R14 (plaque ReDoS) | Entrées longues pour la regex plaque | Test de performance / DoS |
| R15 (N+1 stats) | Mesure du nombre de lectures en base vs nombre de courses | Test de performance |
| R16 (format plaque) | Classes d'équivalence valides/invalides pour la plaque | Test fonctionnel de validation |

### 3.3 Environnement de test

- **Données :** Dépôt en mémoire (`DepotMemoire`) pour la majorité des tests ; MongoDB pour les tests d'intégration réels (Lot 4).
- **Configuration :** `TEST_MODE=1` pour activer les points d'accès de test (horloge `X-Test-Now`, passerelle simulée, reset, journal).
- **Horloge de test :** Header `X-Test-Now` pour contrôler l'heure (maîtrise du fuseau Douala et de la majoration de nuit).
- **Passerelle simulée :** Configurable en mode `ok`, `echec`, `delai` via `POST /api/test/passerelle`.

### 3.4 Critères d'entrée et de sortie

#### Critères d'entrée (par lot)
- Lot 1 : CDC lu, matrice de risques rédigée, environnement Node.js 22 opérationnel.
- Lot 2 : Classes d'équivalence, valeurs limites et tables de décision définies.
- Lot 3 : `npm ci` exécuté, tests Vitest existants passent, configuration Stryker prête.
- Lot 4 : Serveur Next.js démarré, MongoDB accessible (pour tests réels).
- Lot 5 : Implémentation de référence pour la distance haversine écrite.
- Lot 6 : Playwright installé, navigateurs disponibles.
- Lot 7 : k6 installé, scénarios de charge rédigés.
- Lot 8 : Semgrep, Trivy, npm audit, OWASP ZAP installés.
- Lot 9 : TLA+ et TLC installés, modèle de cycle de vie et paiement écrit.
- Lot 10 : Pipeline GitHub Actions configuré avec seuils bloquants.

#### Critères de sortie (global)
- Tous les tests automatisés révélant un défaut (préfixe `ANO-`) échouent sur la version actuelle.
- Chaque défaut de `defauts.md` est couvert par au moins un test.
- Couverture de code ≥ 80 % sur `src/domain/`.
- Score de mutation Stryker ≥ 80 % sur `src/domain/`.
- Aucun faux positif (test qui échoue sur une version conforme au CDC).
- Pipeline CI passe avec les seuils de qualité (sauf job anomalies autorisé à échouer).

---

## 4. Livrables

| Livrable | Description | Destination |
|----------|-------------|-------------|
| Matrice de risques | Cotation des 16 risques, priorités P0/P1/P2 | `docs/matrice_risques.md` |
| Plan de test | Ce document | `docs/plan_de_test.md` |
| Conception des tests | Classes d'équivalence, limites, tables, états, MC/DC | `docs/conception_tests.md` |
| Tests automatisés | Vitest (unit, api), Playwright (e2e), k6 (perf) | `tests/` |
| Rapports d'anomalie | Un par défaut (modèle Annexe A) | `docs/rapports_anomalies/ANO-*.md` |
| Matrice de traçabilité | Exigence ↔ Test ↔ Anomalie (modèle Annexe B) | `docs/matrice_traçabilité.md` |
| Journal d'IA | Usage des outils d'IA tout au long du projet | `docs/journal-ia.md` |
| Pipeline CI | GitHub Actions avec seuils bloquants et job anomalies | `.github/workflows/ci.yml` |

---

## 5. Planning prévisionnel par lot

| Lot | Thème | Semaine estimée | Livrable principal |
|-----|-------|-----------------|--------------------|
| 1 | Analyse des risques et plan de test | S1 | `docs/matrice_risques.md`, `docs/plan_de_test.md` |
| 2 | Conception des tests | S1-S2 | `docs/conception_tests.md` |
| 3 | Tests unitaires, couverture, mutation | S2-S3 | `tests/unit/*.test.ts`, couverture ≥ 80 %, mutation ≥ 80 % |
| 4 | Tests d'API et d'intégration | S3-S4 | `tests/api/*.test.ts`, test contrat Pact |
| 5 | Vérification des calculs | S4 | Tests de propriété haversine, solution manufacturée |
| 6 | Tests E2E (Playwright) | S5 | `tests/e2e/*.spec.ts` (≥ 5 parcours) |
| 7 | Performance et charge | S5-S6 | `tests/perf/*.k6.js`, seuils ENF-PERF |
| 8 | Sécurité et conformité | S6 | Rapports Semgrep, Trivy, tests ENF-CONF-01 |
| 9 | Vérification formelle (TLA+) | S7 | `formel/*.tla`, sorties TLC |
| 10 | Pipeline CI | S7-S8 | `.github/workflows/ci.yml` |
| 11 | Rapports finaux | S8 | Rapport final, matrice de traçabilité, journal IA |
