# Plan de réalisation détaillé — Projet BendSkin Go (V&V INF563)

**Objectif :** Vérifier et valider BendSkin Go en trouvant et démontrant ses défauts par des tests automatisés (sans les corriger).
**Référence :** Cahier des charges BendSkin Go v1.0 (fait foi), Énoncé du projet.
**Méthodologie :** Approche par risques, tests unitaires → API → E2E → perf → sécurité → formel (TLA+) → CI.

---

## 0. Organisation du travail par lots

L'énoncé structure le projet en 9 lots thématiques. Ce plan détaille chaque lot en étapes opérationnelles.

| Lot | Thème | Outils principaux |
|-----|-------|-------------------|
| 1 | Analyse des risques et plan de test | CDC, matrice de risque |
| 2 | Tests unitaires (domaine) | Vitest, classes d'équivalence, valeurs limites |
| 3 | Tests d'API | tests/helpers/api.ts, fetch, tables de décision, MC/DC |
| 4 | Tests de cycle de vie et transitions d'états | Machine à états, transitions invalides |
| 5 | Vérification des calculs (tarif, commission, distance) | Injection de fautes, solution manufacturée, analyse dimensionnelle |
| 6 | Tests de bout en bout (E2E) | Playwright, scénarios utilisateurs complets |
| 7 | Performance et charge | k6, p95, taux d'erreur, endurance |
| 8 | Sécurité et conformité | OWASP, ZAP, npm audit, Trivy, masquage données personnelles |
| 9 | Modélisation formelle (TLA+) + Pipeline CI | TLA+, model checker, GitHub Actions, seuils bloquants |

---

## 1. LOT 1 — Analyse des risques et plan de test (Semaine 1)

### 1.1 Étape 1.1 — Lire et annoter le CDC
- Lire intégralement `BendSkinGo_Cahier_des_charges.docx` (fait — voir ANALYSE_CDC_ENONCE.md)
- Relever tous les identifiants d'exigence (EF-xxx-YY et ENF-xxx-YY)
- Relever tous les paramètres métier avec leurs valeurs exactes
- Relever tous les exemples de calcul chiffrés (oracles)
- Livrable : `docs/exigences_recensees.md`

### 1.2 Étape 1.2 — Explorer le code source
- Parcourir `src/domain/` : tarification, validation, règles, géo, temps, modèles, constantes
- Parcourir `src/services/` : cas d'utilisation, orchestration
- Parcourir `src/infra/` : dépôts, passerelle, authentification, cache, journal
- Parcourir `src/app/api/` : gestionnaires de routes Next.js
- Lire `tests/helpers/api.ts` pour comprendre comment appeler l'API sans serveur
- Livrable : `docs/architecture_code.md`

### 1.3 Étape 1.3 — Construire la matrice de risques
Pour chaque exigence EF-xxx-YY :
- Identifier le risque associé (financier, sécurité, conformité, fonctionnel)
- Coter le risque : Critique / Élevé / Moyen / Faible
- Justifier la cotation (impact si l'exigence est violée)
- Définir la priorité de test (P0 = critique, P1 = élevé, P2 = moyen, P3 = faible)

Matrice à créer : `docs/matrice_risques.md` avec colonnes : Exigence | Risque | Cotation | Priorité de test | Technique de test suggérée

### 1.4 Étape 1.4 — Rédiger le plan de test
Document `docs/plan_de_test.md` contenant :
- Stratégie de test (par niveaux : unité, API, E2E, perf, sécurité)
- Techniques de test par exigence (classes d'équivalence, valeurs limites, tables de décision, transitions d'états, MC/DC)
- Justification de chaque oracle (comment on sait quel est le résultat attendu)
- Planning prévisionnel par lot
- Critères d'entrée et de sortie par lot

### 1.5 Étape 1.5 — Initialiser le dépôt et les outils
- Vérifier que `npm ci` fonctionne
- Vérifier que `npm run dev` lance l'application (données en mémoire)
- Vérifier que `npm test` lance les tests Vitest existants
- Créer `docs/journal-ia.md` (modèle Annexe D de l'énoncé)
- Créer `docs/rapports_anomalies/` (dossier pour les rapports ANO-*)
- Commit initial : `chore: initialisation du projet V&V`

---

## 2. LOT 2 — Tests unitaires (domaine) (Semaines 1-2)

### 2.1 Étape 2.1 — Analyser le module `src/domain/tarif.ts`
Relire ligne par ligne et identifier les écarts avec le CDC :
- EF-TAR-01 : distance orthodromique haversine, rayon 6 371 000 m
- EF-TAR-02 : distance estimée = arrondi au mètre de (distance × 1,25)
- EF-TAR-03 : tranches = 0 si distance ≤ 1 000 m, sinon ⌈(distance − 1 000) / 500⌉
- EF-TAR-04 : minutes d'attente facturées = 0 si attente ≤ 180 s, sinon ⌈(attente − 180) / 60⌉
- EF-TAR-05 : sous-total = 300 + 75 × tranches + 25 × minutes
- EF-TAR-06 : nuit si heure ≥ 22:00 ou < 6:00 (Douala), sous-total × 130 / 100
- EF-TAR-07 : montant = max(500, arrondi au multiple de 25 supérieur)
- EF-TAR-08 : distance > 30 000 m → 422 ; coordonnées ou attente invalides → 400
- EF-TAR-09 : réponse { distanceM, montant, detail: { tranches, minutesAttente, nuit } }

### 2.2 Étape 2.2 — Écrire les tests unitaires du tarif
Fichier : `tests/unit/tarif.test.ts` (à compléter à partir de l'exemple existant)

Cas de test à écrire (classes d'équivalence + valeurs limites) :
| ID test | distanceM | attenteSec | heure | montant attendu | Oracle |
|---------|-----------|------------|-------|-----------------|--------|
| TAR-01 | 800 | 0 | jour | 500 | Minimum (EF-TAR-07) |
| TAR-02 | 1000 | 0 | jour | 300 | 1er km inclus, pas de tranche |
| TAR-03 | 1001 | 0 | jour | 375 | 1 tranche de 500 m entamée (⌈1/500⌉=1) |
| TAR-04 | 1500 | 0 | jour | 375 | **VALEUR LIMITE** : (1500-1000)/500 = 1 → 1 tranche |
| TAR-05 | 2600 | 0 | jour | 600 | Exemple CDC : 4 tranches |
| TAR-06 | 30000 | 0 | jour | ? | Distance max autorisée |
| TAR-07 | 30001 | 0 | jour | 422 | Hors zone (EF-TAR-08) |
| TAR-08 | 800 | 180 | jour | 500 | Franchise attente (≤ 180 s gratuit) |
| TAR-09 | 800 | 181 | jour | 525 | 1 minute facturée (⌈1/60⌉=1) |
| TAR-10 | 800 | 240 | jour | 525 | 1 minute (⌈60/60⌉=1) |
| TAR-11 | 800 | 241 | jour | 550 | 2 minutes (⌈61/60⌉=2) |
| TAR-12 | 2600 | 0 | nuit (22:00) | 800 | Majoration de nuit : 600 × 1,3 = 780 → arrondi 800 |
| TAR-13 | 2600 | 0 | nuit (21:59) | 600 | Pas encore nuit |
| TAR-14 | 2600 | 0 | nuit (06:00) | 600 | Plus de nuit (exclusif) |
| TAR-15 | 2600 | 0 | nuit (05:59) | 800 | Encore nuit |
| TAR-16 | -1 | 0 | jour | 400 | Coordonnées invalides |
| TAR-17 | 0 | 0 | jour | 500 | Distance nulle → minimum |
| TAR-18 | 2600 | -1 | jour | 400 | Attente négative invalide |

### 2.3 Étape 2.3 — Analyser le module `src/domain/validation.ts`
Vérifier chaque règle de validation :
- EF-CHF-01 : Nom 2-50 chars, commence par lettre, lettres Unicode + espace tiret apostrophe
- EF-CHF-02 : Téléphone +237 + 9 chiffres commençant par 6 ou 2
- EF-CHF-03 : Mot de passe ≥ 8 caractères
- EF-CHF-04 : Permis 2 lettres majuscules + 7 chiffres
- EF-CHF-05 : Plaque 2 lettres maj, espace, 3-4 chiffres, espace, 2 lettres maj (max 12 chars)
- EF-CHF-06 : Âge ≥ 21 ans révolus à la date d'inscription (heure Douala)
- EF-CHF-07 : Année moto entre (année courante − 9) et année courante
- EF-CHF-08 : Latitude [−90 ; 90], longitude [−180 ; 180]
- EF-CHF-09 : Erreur 400 avec { erreur, erreurs: { champ: message } }
- EF-CHF-10 : Téléphone déjà utilisé → 409

### 2.4 Étape 2.4 — Écrire les tests unitaires de validation
Fichier : `tests/unit/validation.test.ts`

Cas de test :
- Nom valide : "Paul Ngô", "Hervé N'Diaye", "Jean-Paul"
- Nom invalide : "123" (commence par chiffre), "" (vide), "A" (trop court)
- Téléphone valide : "+237699123456", "+237200123456"
- Téléphone invalide : "+237599123456" (commence par 5), "+23769912345" (8 chiffres), "+2376991234567" (10 chiffres)
- Permis valide : "LT1234567"
- Permis invalide : "lt1234567" (minuscules), "L1234567" (1 lettre)
- Plaque valide : "LT 123 AB", "CE 4567 CD"
- Plaque invalide : "LT 12345 AB" (5 chiffres), "LT123 AB" (pas d'espace), "LT 123 A" (1 lettre à la fin)
- Âge : né le 24/11/2005, date d'inscription 23/11/2026 → pas encore 21 ans (EF-CHF-06)
- Âge : né le 24/11/2005, date d'inscription 24/11/2026 → 21 ans révolus
- Année moto : année courante − 9 (valide), année courante − 10 (invalide)

### 2.5 Étape 2.5 — Analyser et tester les autres modules domain
- `src/domain/constantes.ts` : vérifier que toutes les constantes correspondent au CDC
- `src/domain/geo.ts` : haversine, distance entre points, symétrie, nul pour points identiques
- `src/domain/temps.ts` : heureLocale, conversion UTC → Douala (UTC+1)
- `src/domain/modeles.ts` : types et énumérations (états de course)
- `src/domain/regles.ts` : estEligible, choisirChauffeur, transitions, décision annulation, commission

### 2.6 Étape 2.6 — Lancer les tests unitaires et mesurer la couverture
- `npm run test:unit`
- `npm run test:couverture`
- Vérifier que la couverture de `src/domain/` est ≥ 80 % (seuil à définir dans le pipeline)

### 2.7 Étape 2.7 — Test de mutation (Stryker)
- `npm run test:mutation` sur `src/domain`
- Analyser les mutants survivants
- Ajouter des tests pour tuer les mutants survivants
- Livrable : `docs/mutation_report.md`

---

## 3. LOT 3 — Tests d'API (Semaines 2-3)

### 3.1 Étape 3.1 — Comprendre le helper d'API
Lire `tests/helpers/api.ts` :
- Appel de l'API en processus, sans serveur
- Points d'accès de test : horloge (X-Test-Now), passerelle, reset, journal

### 3.2 Étape 3.2 — Tests d'inscription chauffeur (F1)
Fichier : `tests/api/chauffeurs.api.test.ts`

Cas de test :
- Inscription valide → 201 { id }
- Nom invalide → 400 avec erreurs détaillées (EF-CHF-09)
- Téléphone déjà utilisé → 409 (EF-CHF-10)
- Mot de passe < 8 caractères → 400
- Permis invalide → 400
- Plaque invalide → 400
- Âge < 21 ans → 400
- Année moto hors plage → 400
- Position invalide → 400
- Tous les champs invalides en même temps → 400 avec toutes les erreurs listées

### 3.3 Étape 3.3 — Tests d'authentification (F2)
Fichier : `tests/api/auth.api.test.ts`

Cas de test :
- Inscription passager valide → 201
- Connexion avec bons identifiants → 200 { token, role, id }
- Connexion avec mauvais identifiants → 401
- Route protégée sans jeton → 401
- Route protégée avec jeton expiré (utiliser X-Test-Now) → 401
- Route protégée avec mauvais rôle → 403

### 3.4 Étape 3.4 — Tests d'estimation et tarif (F3)
Fichier : `tests/api/estimations.api.test.ts` (à partir de l'existant)

Cas de test : reprendre tous les cas du lot 2 au niveau API (appel HTTP au lieu d'appel direct)

### 3.5 Étape 3.5 — Tests d'attribution chauffeur (F4)
Fichier : `tests/api/attribution.api.test.ts`

Cas de test :
- Chauffeur éligible le plus proche est choisi
- À distance égale, l'identifiant le plus petit est choisi
- Chauffeur non disponible → pas choisi
- Chauffeur suspendu → pas choisi
- Chauffeur à plus de 3 km → pas choisi
- Chauffeur avec note < 4.0 et ≥ 10 courses → pas choisi
- Nouveau chauffeur (< 10 courses) avec note < 4.0 → éligible
- Aucun chauffeur éligible → 409, course reste DEMANDEE

### 3.6 Étape 3.6 — Tests du cycle de vie des courses (F5)
Fichier : `tests/api/courses.api.test.ts`

Tester chaque transition d'état :
| Action | État de départ | État d'arrivée | Acteur autorisé | Résultat attendu |
|--------|---------------|----------------|-----------------|------------------|
| créer | — | DEMANDEE | passager | 201 |
| attribuer | DEMANDEE | ACCEPTEE | passager de la course | 200 |
| attribuer | DEMANDEE | ACCEPTEE | autre utilisateur | 403 |
| arriver | ACCEPTEE | ARRIVEE | chauffeur assigné | 200 |
| arriver | ACCEPTEE | ARRIVEE | passager | 403 |
| démarrer | ARRIVEE | EN_COURS | chauffeur assigné | 200 |
| démarrer | DEMANDEE | — | chauffeur | 409 (transition invalide) |
| terminer | EN_COURS | TERMINEE | chauffeur assigné | 200 |
| payer | TERMINEE | PAIEMENT_EN_COURS puis PAYEE | passager | 200 |
| annuler | DEMANDEE | ANNULEE | passager ou chauffeur | 200 |
| annuler | TERMINEE | — | passager | 409 (état final) |
| noter | PAYEE | PAYEE | passager de la course | 200 |
| noter | TERMINEE | — | passager | 409 (course non payée) |

### 3.7 Étape 3.7 — Tests d'annulation (F6)
Fichier : inclus dans `tests/api/courses.api.test.ts`

Table de décision (R1-R5) :
- R1 : passager annule DEMANDEE → 0 FCFA, aucun effet chauffeur
- R2 : passager annule ACCEPTEE < 120 s → 0 FCFA, chauffeur redevient disponible
- R3 : passager annule ACCEPTEE ≥ 120 s → 200 FCFA, chauffeur redevient disponible
- R4 : passager annule ARRIVEE → 300 FCFA, chauffeur redevient disponible
- R5 : chauffeur annule ACCEPTEE ou ARRIVEE → 0 FCFA passager, +1 avertissement, suspendu à 3 avertissements

### 3.8 Étape 3.8 — Tests de paiement (F7)
Fichier : `tests/api/paiement.api.test.ts`

Cas de test :
- Paiement succès (passerelle ok) → course PAYEE, commission calculée, écritures comptables
- Paiement refus (passerelle échec) → 502, course revient TERMINEE, aucune écriture
- Paiement délai (passerelle delai > 5000 ms) → 504, course revient TERMINEE
- Double paiement simultané → une seule aboutit, l'autre reçoit 409 (atomicité EF-PAI-03)
- Opérateur invalide (pas ORANGE ni MTN) → 400
- Invariant comptable : Σ débits = Σ crédits + Σ commissions après plusieurs paiements

### 3.9 Étape 3.9 — Tests de notation (F8)
Fichier : `tests/api/notation.api.test.ts`

Cas de test :
- Note 1-5 valide → 200
- Note 0 ou 6 → 400
- Commentaire > 280 caractères → 400
- Double notation sur la même course → 409
- Notation sur course non PAYEE → 409
- Commentaire avec tentative XSS (<script>) → stocké comme texte pur (pas d'interprétation)

### 3.10 Étape 3.10 — Tests du back-office (F9)
Fichier : `tests/api/admin.api.test.ts`

Cas de test :
- GET /api/admin/courses?statut=PAYEE → filtre par état
- GET /api/admin/courses?q=nom → recherche insensible à la casse
- GET /api/admin/courses?q trop long (> 50 chars) → 400
- GET /api/admin/stats → { nbCourses, chiffreAffaires, commissions, parChauffeur }
- Accès non-admin → 403
- Nombre de lectures en base indépendant du nombre de courses (ENF-ADM-03)

### 3.11 Étape 3.11 — Lancer les tests d'API et mesurer la couverture
- `npm run test:api`
- `npm run test:couverture`
- Vérifier couverture globale ≥ 80 %

---

## 4. LOT 4 — Tests de cycle de vie et transitions d'états (Semaines 3-4)

### 4.1 Étape 4.1 — Modéliser la machine à états
Créer `docs/machine_etats_course.md` avec tous les états et transitions autorisés :
États : DEMANDEE, ACCEPTEE, ARRIVEE, EN_COURS, TERMINEE, PAIEMENT_EN_COURS, PAYEE, ANNULEE
États finaux : ANNULEE, PAYEE

### 4.2 Étape 4.2 — Écrire des tests de transitions invalides
Pour chaque état, tenter toutes les actions non autorisées et vérifier qu'on reçoit 409 :
- Depuis DEMANDEE : démarrer, terminer, payer, noter → 409
- Depuis ACCEPTEE : démarrer, terminer, payer, noter → 409
- Depuis ARRIVEE : attribuer, payer, noter → 409
- Depuis EN_COURS : attribuer, arriver, annuler → 409
- Depuis TERMINEE : attribuer, arriver, démarrer, annuler → 409
- Depuis PAYEE : attribuer, arriver, démarrer, terminer, annuler → 409 (sauf noter)
- Depuis ANNULEE : aucune transition possible

### 4.3 Étape 4.3 — Tester les actions par acteur non autorisé
- Passager tente d'arriver une course → 403
- Passager tente de démarrer une course → 403
- Chauffeur tente d'attribuer une course qui n'est pas la sienne → 403
- Utilisateur non concerné tente de voir une course → 403

### 4.4 Étape 4.4 — Vérifier les états finaux
- Depuis ANNULEE : aucune transition possible
- Depuis PAYEE : seule la notation est possible (reste en PAYEE)

---

## 5. LOT 5 — Vérification des calculs (tarif, commission, distance) (Semaines 4-5)

### 5.1 Étape 5.1 — Test par classes d'équivalence et valeurs limites (déjà fait au lot 2)
Reprendre et compléter tous les cas du tarif.

### 5.2 Étape 5.2 — Injection de fautes (fault injection)
Modifier temporairement le code pour introduire des fautes et vérifier que les tests les détectent :
- Changer MAJORATION_NUIT_POURCENT de 130 à 100 → les tests de nuit doivent échouer
- Changer TRANCHE_M de 500 à 1000 → les tests de tranches doivent échouer
- Changer DISTANCE_MAX_M de 30000 à 20000 → le test hors zone doit échouer
- Restaurer le code après chaque test

### 5.3 Étape 5.3 — Solution manufacturée
Calculer manuellement le tarif pour des cas complexes et comparer avec le résultat de l'application :
- Cas : 2600 m, 240 s, de nuit → 600 × 1,3 = 780 → arrondi 800 FCFA
- Cas : 800 m, 0 s → 300 → minimum 500 FCFA
- Cas : 2900 m, 240 s, jour → 300 + 300 + 25 = 625 FCFA

### 5.4 Étape 5.4 — Analyse dimensionnelle
Vérifier que toutes les distances sont en mètres, les temps en secondes, les montants en FCFA entiers. Aucun mélange d'unités.

### 5.5 Étape 5.5 — Test de la commission
| Montant | 15 % | Arrondi attendu |
|---------|------|-----------------|
| 600 | 90.0 | 90 |
| 550 | 82.5 | 83 (demi → supérieur) |
| 525 | 78.75 | 79 |
| 1000 | 150.0 | 150 |
| 999 | 149.85 | 150 |

---

## 6. LOT 6 — Tests de bout en bout (E2E) (Semaines 5-6)

### 6.1 Étape 6.1 — Configurer Playwright
- Vérifier `playwright.config.ts`
- Créer les scénarios E2E dans `tests/e2e/`

### 6.2 Étape 6.2 — Scénario E2E 1 : Course complète (jour)
1. Visiteur accède à la page d'estimation
2. Saisit départ et arrivée, demande une estimation
3. Vérifie que le montant est correct (oracle CDC)
4. S'inscrit comme passager
5. Se connecte
6. Commande une course
7. Attend l'attribution d'un chauffeur
8. Chauffeur signale son arrivée
9. Chauffeur démarre la course
10. Chauffeur termine la course avec une trace GPS
11. Passager paie (Orange Money ou MTN)
12. Passager note la course
13. Vérifie que le back-office affiche la course

### 6.3 Étape 6.3 — Scénario E2E 2 : Course de nuit
Même scénario mais avec X-Test-Now pour forcer une heure de nuit (ex. 23:00)
Vérifier que la majoration de 30 % est appliquée.

### 6.4 Étape 6.4 — Scénario E2E 3 : Annulation avec frais
1. Crée une course, attribue un chauffeur
2. Attend > 120 s
3. Annule en tant que passager
4. Vérifier que 200 FCFA de frais sont appliqués

### 6.5 Étape 6.5 — Scénario E2E 4 : Échec de paiement
1. Termine une course
2. Configure la passerelle en mode "échec" via POST /api/test/passerelle
3. Tente de payer
4. Vérifier que la course revient à TERMINEE et qu'aucun débit n'est enregistré

### 6.6 Étape 6.6 — Lancer les tests E2E
- `npm run test:e2e`
- L'application doit être lancée (`npm run dev`) avant les tests E2E

---

## 7. LOT 7 — Performance et charge (Semaines 6-7)

### 7.1 Étape 7.1 — Configurer k6
- Vérifier que k6 est installé
- Lire `tests/perf/estimation.k6.js` (existant)

### 7.2 Étape 7.2 — Test de charge sur l'estimation (ENF-PERF-01)
- 20 utilisateurs virtuels pendant 1 minute
- p95 < 300 ms
- Taux d'erreur < 1 %
- Endpoint : POST /api/estimations

### 7.3 Étape 7.3 — Test de charge sur les stats admin (ENF-PERF-02)
- 10 000 courses payées en base (MongoDB nécessaire)
- GET /api/admin/stats : p95 < 500 ms

### 7.4 Étape 7.4 — Test d'endurance (ENF-PERF-03)
- 30 minutes à charge constante
- Vérifier qu'il n'y a pas de croissance continue de la mémoire

### 7.5 Étape 7.5 — Test de robustesse ReDoS (ENF-PERF-04)
- Envoyer des entrées malveillantes aux champs de validation
- Vérifier qu'aucune validation ne prend plus de 50 ms

### 7.6 Étape 7.6 — Livrable
- `docs/rapport_performance.md` avec les résultats k6, interprétations et captures d'écran

---

## 8. LOT 8 — Sécurité et conformité (Semaines 7-8)

### 8.1 Étape 8.1 — Analyse des dépendances (ENF-SEC-04)
- `npm audit` : vérifier qu'il n'y a pas de vulnérabilité critique ou élevée
- `npx trivy fs .` : analyser les dépendances et le système de fichiers
- Corriger ou documenter les vulnérabilités acceptées

### 8.2 Étape 8.2 — Test de contrôle d'accès (ENF-SEC-01)
- Tenter d'accéder à la course d'un autre utilisateur → 403
- Tenter d'accéder à l'admin sans être admin → 403

### 8.3 Étape 8.3 — Test de secret JWT (ENF-SEC-02)
- Vérifier que JWT_SECRET n'est pas en dur dans le code
- Vérifier qu'il provient de la variable d'environnement

### 8.4 Étape 8.4 — Test d'injection XSS (ENF-SEC-03)
- Saisir un commentaire avec `<script>alert(1)</script>`
- Vérifier qu'il est affiché comme texte pur, pas interprété comme HTML

### 8.5 Étape 8.5 — Test de conformité données personnelles (ENF-CONF-01)
- Activer le journal (GET /api/test/journal)
- Vérifier que les numéros de téléphone sont masqués (format +2376XXXXXX89)
- Vérifier qu'il n'y a pas de mot de passe dans les logs
- Vérifier qu'il n'y a pas de position GPS dans les logs

### 8.6 Étape 8.6 — Test de robustesse passerelle (ENF-ROB-01)
- Passerelle en délai : course ne doit pas rester dans un état incohérent
- Passerelle en échec : course revient à TERMINEE, aucune écriture

### 8.7 Étape 8.7 — Livrable
- `docs/rapport_securite.md` avec les résultats de tous les tests de sécurité

---

## 9. LOT 9 — Modélisation formelle (TLA+) + Pipeline CI (Semaines 8-9)

### 9.1 Étape 9.1 — Choisir la partie critique à modéliser
Candidats :
- Cycle de vie d'une course (transitions d'états)
- Paiement (atomicité, invariant comptable)
- Attribution de chauffeur (règles d'éligibilité)

Recommandation : modéliser le cycle de vie des courses (F5) car c'est le cœur métier avec le plus de transitions.

### 9.2 Étape 9.2 — Écrire le modèle TLA+
Fichier : `docs/tla+/bendskin_course.tla`
- Définir les états, les actions, les transitions
- Définir les invariants de sécurité (pas de transition invalide, états finaux respectés)
- Définir les invariants de liveness (une course créée peut aboutir)

### 9.3 Étape 9.3 — Vérifier avec le model checker
- Exécuter le model checker (TLC)
- Vérifier qu'aucune violation d'invariant n'est trouvée
- Si violation : documenter comme un défaut potentiel

### 9.4 Étape 9.4 — Livrable TLA+
- `docs/tla+/rapport_tla.md` : modèle, hypothèses, résultats du model checker, interprétations

### 9.5 Étape 9.5 — Compléter le pipeline CI
Fichier : `.github/workflows/ci.yml`

Jobs à ajouter :
1. `tests` : typecheck + unit + API + couverture (seuil bloquant ≥ 80 %)
2. `mutation` : Stryker (seuil bloquant : score de mutation ≥ 70 %)
3. `e2e` : Playwright (application lancée avant les tests)
4. `perf` : k6 (seuils p95 et taux d'erreur)
5. `security` : npm audit + Trivy (seuil : aucune vulnérabilité critique/élevée)
6. `anomalies` : job séparé qui liste tous les rapports d'anomalie ANO-*

### 9.6 Étape 9.6 — Seuils bloquants
Définir dans le pipeline :
- Couverture : fail si < 80 %
- Mutation : fail si score < 70 %
- p95 estimations : fail si ≥ 300 ms
- p95 stats : fail si ≥ 500 ms
- Vulnérabilités : fail si critique ou élevée

---

## 10. Livrables transversaux (tout au long du projet)

### 10.1 Rapports d'anomalie (modèle Annexe A)
Pour chaque défaut trouvé, créer un fichier `docs/rapports_anomalies/ANO-XX.md` :
```
Identifiant et titre : ANO-07 : le tarif de nuit n'est pas appliqué à 22 h 00 précises
Exigence violée : EF-TAR-06
Environnement : Version, commit, mode (mémoire ou MongoDB), fuseau du serveur
Étapes de reproduction : Requête exacte ou test, données d'entrée
Résultat attendu / obtenu : Avec l'oracle utilisé et la tolérance éventuelle
Test qui le démontre : Chemin et nom du test automatisé (préfixe ANO-)
Sévérité et priorité : Justifiées par l'impact (argent, sécurité, utilisateurs)
Technique qui l'a révélé : Ex. valeurs limites, oracle métamorphique, injection de fautes, k6, ZAP…
Hypothèse de cause : Facultatif : localisation probable dans le code
```

### 10.2 Matrice de traçabilité (modèle Annexe B)
Fichier : `docs/matrice_traçabilité.md`
| Exigence | Risque | Technique | Tests | Résultat | Anomalie |
|----------|--------|-----------|-------|----------|----------|
| EF-TAR-03 | R2 (montant faux) | Valeurs limites | tarif.test.ts › tranches limites | Échec | ANO-03 |
| EF-PAI-03 | R1 (double débit) | Test concurrent, TLA+ | paiement.api.test.ts › concurrence | Succès | aucune |

### 10.3 Journal d'usage de l'IA (Annexe D)
Fichier : `docs/journal-ia.md`
Une ligne par usage notable de l'IA, tenu à jour au fil du projet :
| Date | Membre | Outil | Demande | Gardé | Rejeté, et pourquoi | Vérification |
|------|--------|-------|---------|-------|---------------------|--------------|
| 12/01 | A. Mbarga | Copilot | Tests des tranches du tarif | 4 cas sur 6 | Deux cas copiaient la valeur calculée par le code au lieu du CDC | Recalcul à la main, mutation : 2 mutants tués de plus |

### 10.4 Préparation de la soutenance (individuelle)
Chaque membre doit préparer :
- Présentation de sa contribution (tests écrits, anomalies trouvées, lots réalisés)
- Épreuve pratique (démonstration d'un test, explication d'un oracle)
- Réponses aux questions individuelles sur le CDC et les tests

---

## 11. Planning prévisionnel (9 semaines)

| Semaine | Lots | Livrables principaux |
|---------|------|---------------------|
| 1 | 1 | Plan de test, matrice de risques, exploration code, journal IA initialisé |
| 2 | 2 | Tests unitaires domaine, couverture, mutation initiale |
| 3 | 3 | Tests d'API (inscription, auth, estimation, attribution) |
| 4 | 3, 4 | Tests d'API (cycle de vie, annulation, paiement, notation, admin) + transitions d'états |
| 5 | 5 | Tests de calculs (injection de fautes, solution manufacturée, commission) |
| 6 | 6, 7 | Tests E2E, performance k6 |
| 7 | 8 | Sécurité, conformité, robustesse |
| 8 | 9 | TLA+, pipeline CI complet, seuils bloquants |
| 9 | Tous | Finalisation des rapports, matrice de traçabilité, préparation soutenance |

---

## 12. Critères de sortie (definition of done)

- [ ] Tous les défauts suspects du code ont été confirmés par au moins un test automatisé
- [ ] Chaque exigence EF-xxx-YY et ENF-xxx-YY a au moins un test associé (traçabilité)
- [ ] Couverture de code ≥ 80 %
- [ ] Score de mutation ≥ 70 %
- [ ] Pipeline CI vert avec tous les seuils bloquants respectés
- [ ] Tous les rapports d'anomalie rédigés (modèle Annexe A)
- [ ] Matrice de traçabilité complète (modèle Annexe B)
- [ ] Journal d'IA tenu à jour (docs/journal-ia.md)
- [ ] Rapport TLA+ rédigé et model checker passé
- [ ] Rapport de performance et de sécurité rédigés
- [ ] Soutenance préparée pour chaque membre

---

*Document généré par l'agent IA — à conserver dans le dépôt du projet.*
- Vulnérabilités : fail si critique ou élevée