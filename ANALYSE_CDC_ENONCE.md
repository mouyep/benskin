# Analyse du cahier des charges et de l'énoncé — Projet BendSkin Go

**Contexte :** UE INF563 — Vérification et Validation de Logiciel
**Master 2 professionnel SIGL, semestre 1** — Enseignant : Evaris Fomekong
**Application étudiée :** BendSkin Go (réservation et paiement de moto-taxis à Douala)
**Rôle :** Équipe qualité (V&V) — trouver et démontrer les défauts, ne pas les corriger

---

## 1. Synthèse des documents de référence

| Document | Fichier | Nature |
|----------|---------|--------|
| Cahier des charges | `BendSkinGo_Cahier_des_charges.docx` | Référence fonctionnelle et technique (fait foi) |
| Énoncé du projet | `BendSkinGo_Enonce_projet.docx` | Modalités de réalisation et d'évaluation |
| Code fourni | `bendskin-go/` | Application Next.js 15 + TypeScript contenant des défauts volontaires |

### 1.1 Ce que dit le cahier des charges (CDC v1.0)

Le CDC est le **document de référence absolu**. Toute divergence entre le code et le CDC constitue un défaut.

**Domaine métier :** Réservation et paiement de moto-taxi ("bend-skin") à Douala. Flux : estimation → commande → attribution chauffeur → suivi GPS → calcul du prix → paiement Mobile Money (Orange Money / MTN MoMo simulés).

**Acteurs :** Visiteur, Passager, Chauffeur, Administrateur, Passerelle Mobile Money.

**Paramètres métier clés :** Prise en charge 300 FCFA (1er km inclus) ; Prix distance 75 FCFA par tranche de 500 m entamée au-delà de 1 000 m ; Franchise attente 180 s ; 25 FCFA par minute entamée au-delà ; Majoration de nuit +30 % si heure ∈ [22:00 ; 06:00[ (heure Douala, UTC+1) ; Arrondi multiple de 25 FCFA supérieur ; Montant minimum 500 FCFA ; distance max 30 000 m ; Commission 15 % (arrondi au plus proche, demi → supérieur) ; Rayon d'attribution 3 km ; note min 4,0 (sauf nouveau chauffeur < 10 courses) ; Jeton JWT HS256, validité 2 heures.

**Exigences fonctionnelles (EF-) :** 9 domaines (F1 inscription chauffeur, F2 comptes/auth, F3 estimation/tarif, F4 attribution, F5 cycle de vie, F6 annulation, F7 paiement, F8 notation, F9 back-office). Chaque exigence a un identifiant (ex. EF-TAR-03).

**Exigences non fonctionnelles (ENF-) :** Performance, Sécurité, Conformité (loi n°2024/017 — masquage téléphone dans les logs), Robustesse.

**Interface API :** Routes REST documentées avec codes HTTP, points d'accès de test (TEST_MODE=1) pour contrôlabilité et observabilité.

**Données de démonstration :** Comptes admin, passagère, passager, 4 chauffeurs (chf-1 à chf-4) avec profils variés.

---

### 1.2 Ce que dit l'énoncé du projet

**Objectif :** Vérifier et valider BendSkin Go avant mise en production. L'application contient des défauts ; le travail consiste à les trouver, les démontrer par des tests automatisés et les documenter. **Ne pas corriger les défauts.**

**Référence unique :** le cahier des charges. Le code ne fait pas foi.

**Objectifs pédagogiques :** 1) Partir des risques pour décider quoi tester en priorité (plan de test) ; 2) Construire des cas de test méthodiquement (classes d'équivalence, valeurs limites, tables de décision, transitions d'états, MC/DC) et justifier chaque oracle ; 3) Vérifier un calcul (injection de fautes, solution manufacturée, analyse dimensionnelle, encadrement) ; 4) Automatiser des tests unitaires, d'API et de bout en bout ; mesurer avec couverture et score de mutation ; 5) Mesurer la tenue en charge et la sécurité ; vérifier la conformité à la loi camerounaise sur les données personnelles ; 6) Modéliser une partie critique en TLA+ et vérifier avec un model checker ; 7) Mettre en place un pipeline CI avec seuils de qualité ; rédiger des rapports exploitables.

**Ce qui est fourni :** Code Next.js 15/TypeScript, CDC, exemples de tests (unit, api, e2e Playwright, perf k6), outils de test, infrastructure (docker-compose, .env.example, pipeline CI de départ).

**Démarrage :** `npm ci` puis `npm run dev` (Node.js 22, données en mémoire). Docker facultatif sauf pour les lots 4 et 7 (MongoDB).

**Évaluation (sur 20 points) :**
| Critère | Points |
|---------|--------|
| Défauts détectés (part révélée par les tests automatisés) | 5 |
| Conception et oracles (classes, limites, tables, états, MC/DC) | 3 |
| Automatisation et efficacité (lisibilité, isolation, couverture, mutation) | 3 |
| Calculs, performance, sécurité, formel (lots 5, 7, 8, 9) | 3 |
| Pipeline (reproductible, seuils bloquants, job anomalies) | 1 |
| Rapports et journal de l'IA | 2 |
| Soutenance (individuel) | 3 |

**Livrables attendus :** Tests automatisés, rapports d'anomalie (modèle Annexe A), matrice de traçabilité (modèle Annexe B), journal d'usage de l'IA (`docs/journal-ia.md`), pipeline CI complété, rapport de soutenance.

---

## 2. Analyse critique du cahier des charges

### 2.1 Points forts

- **Exigences identifiées et numérotées** : Chaque exigence a un identifiant (EF-xxx-YY), ce qui permet une traçabilité précise entre tests, exigences et anomalies.
- **Paramètres métier explicites** : Toutes les constantes du tarif, de l'attente, de la commission, des délais sont explicitement listées avec leurs valeurs.
- **Exemples de calcul concrets** : Le CDC donne des exemples chiffrés (ex. 2 600 m → 600 FCFA, de nuit → 800 FCFA), ce qui facilite la rédaction d'oracles.
- **Table de décision pour l'annulation** : La règle F6 est spécifiée sous forme de table de décision (R1 à R5), idéale pour générer des cas de test.
- **Points d'accès de test** : Le CDC prévoit des endpoints dédiés aux tests (horloge, passerelle, reset, journal), ce qui facilite grandement la contrôlabilité et l'observabilité.
- **Convention d'arrondi et d'unités** : FCFA entiers, mètres entiers, heure de Douala (UTC+1), arrondi supérieur défini.

### 2.2 Points de vigilance et ambiguïtés potentielles

| Point | Observation | Risque |
|-------|-------------|--------|
| **Arrondi des tranches** | `⌈(distance − 1 000) / 500⌉` : quand la distance dépasse exactement de 1 000 m un multiple de 500, il faut vérifier si c'est arrondi supérieur ou entier. | Risque d'erreur de calcul sur les bornes (ex. 1 500 m). |
| **Majoration de nuit** | Intervalle `[22:00 ; 06:00[` : inclusif à 22:00, exclusif à 06:00. | Risque d'erreur sur les bordures 22:00 et 06:00. |
| **Commission** | "arrondie au FCFA le plus proche, une moitié exacte arrondie au supérieur" : définir précisément l'arrondi de 82,5 → 83. | Risque d'interprétation différente de l'arrondi. |
| **Heure de référence** | Heure de Douala (UTC+1) quelle que soit le fuseau du serveur. | Risque si le serveur est en UTC et que l'application utilise l'heure locale du serveur. |
| **État final ANNULEE** | EF-CYC-01 dit qu'aucune transition n'en sort. Mais la notation est possible depuis PAYEE. | Vérifier que démarrer ne peut pas s'appliquer à une course ANNULEE. |
| **Paiement atomique** | EF-PAI-03 : plusieurs demandes simultanées, une seule aboutit. | Risque de race condition sur le débit. |
| **Invariant comptable** | EF-PAI-07 : Σ débits = Σ crédits + Σ commissions à tout instant. | Difficile à tester unitairement, nécessite des tests d'intégration. |

### 2.3 Exigences à tester en priorité (analyse des risques)

**Risque critique (argent, conformité) :**
- EF-TAR-01 à 08 (calcul du tarif) — erreur financière directe
- EF-PAI-03 à 07 (paiement, atomicité, invariant comptable) — double débit, perte d'argent
- ENF-CONF-01 (masquage des données personnelles dans les logs) — conformité légale

**Risque élevé (sécurité, accès) :**
- EF-AUT-03 (contrôle d'accès par rôle et propriétaire) — élévation de privilèges
- ENF-SEC-01 (contrôle d'accès côté serveur) — accès aux données d'autrui
- ENF-SEC-04 (dépendances vulnérables) — exposition à des failles connues

**Risque moyen (métier) :**
- EF-CHF-01 à 11 (validation inscription chauffeur) — données invalides acceptées
- EF-ATT-01 à 04 (attribution chauffeur) — mauvais chauffeur attribué
- EF-CYC-01 à 02 (cycle de vie) — transitions d'état non autorisées
- EF-NOT-01 à 03 (notation) — injection XSS via commentaires

---

## 3. Analyse du code fourni (architecture et défauts repérés)

### 3.1 Architecture de l'application

```
src/
├── domain/       Règles métier pures (tarif, distance, validation, états, annulation, commission)
├── services/     Cas d'utilisation (orchestration, autorisations, paiement)
├── infra/        Dépôts (mémoire, MongoDB), passerelle simulée, auth, cache, journal
├── app/api/      API REST (gestionnaires de routes Next.js)
├── app/          Pages web (React)
tests/
├── unit/         Exemple : tarif.test.ts (Vitest)
├── api/          Exemple : estimation.api.test.ts
├── e2e/          Exemple : estimation.spec.ts (Playwright)
├── perf/         Exemple : estimation.k6.js (k6)
└── helpers/      api.ts (appel API en processus, sans serveur)
```

### 3.2 Défauts déjà repérés dans le code (à confirmer par des tests)

L'énoncé précise que **chaque groupe reçoit sa propre version avec ses propres défauts**. Voici des incohérences déjà visibles entre le code et le CDC :

| # | Fichier | Ligne(s) | Défaut suspecté | Exigence CDC violée |
|---|---------|----------|-----------------|---------------------|
| 1 | `src/domain/tarif.ts` | 19 | `Math.floor((d - 1000) / 500) + 1` donne 2 tranches pour 1 500 m alors que `⌈(1500-1000)/500⌉ = 1` | EF-TAR-03 |
| 2 | `src/domain/tarif.ts` | 29 | `h > DEBUT_NUIT_H` (strictement > 22) au lieu de `>= 22` : 22:00 n'est pas considéré comme nuit | EF-TAR-06 |
| 3 | `src/domain/validation.ts` | 21 | Regex plaque trop permissive (accepte plusieurs groupes de lettres au début) | EF-CHF-05 |
| 4 | `src/domain/regles.ts` | 38 | `demarrer` autorisé depuis `ANNULEE` (état final) | EF-CYC-01 |
| 5 | `src/domain/regles.ts` | 72 | `Math.trunc` pour la commission au lieu d'arrondi au plus proche (demi → supérieur) | CDC params (commission) |
| 6 | `src/domain/regles.ts` | 62 | Annulation en ARRIVEE retourne 200 FCFA au lieu de 300 (R4 de la table de décision) | EF-F6 |

> **Note :** Cette liste est préliminaire. Elle doit être confirmée par des tests automatisés et complétée par une analyse exhaustive du code source.

### 3.3 Points d'attention dans l'infrastructure de test

- `tests/helpers/api.ts` permet d'appeler l'API sans serveur (en processus) — idéal pour les tests d'API rapides.
- Le pipeline CI de départ (`.github/workflows/ci.yml`) est incomplet : il manque couverture, mutation, SAST, SCA, E2E, seuils bloquants, et un job séparé pour les anomalies.
- La configuration Stryker existe (`stryker.config.mjs`) mais doit être vérifiée et ses seuils configurés.

---

## 4. Avis global

### 4.1 Ce qui est bien cadré

- Le CDC est complet, détaillé et chiffré : il sert de véritable oracle pour les tests.
- Les exigences sont identifiées avec des IDs, ce qui permet une traçabilité rigoureuse.
- Les points d'accès de test sont prévus, ce qui facilite l'automatisation.
- L'énoncé couvre l'ensemble du cours V&V (tests unitaires à formel, en passant par perf, sécurité, CI).
- Les outils sont cohérents avec le cours (Vitest, Stryker, Playwright, k6, TLA+).

### 4.2 Ce qui demande de la vigilance

- **Ne pas corriger les défauts** : l'énoncé est formel. Toute correction serait hors sujet.
- **Chaque groupe a sa propre version** : ne pas réutiliser les tests d'un autre groupe.
- **Le journal d'IA doit être tenu à jour au fil de l'eau** (`docs/journal-ia.md`), pas à la fin.
- **La soutenance est individuelle** : chaque membre doit pouvoir présenter sa contribution et répondre à des questions pratiques.
- **TLA+ requis** : une partie critique (probablement le cycle de vie des courses ou le paiement) doit être modélisée et vérifiée.

### 4.3 Recommandations de démarrage

1. Lire intégralement le CDC et l'énoncé (fait).
2. Explorer le code source et dresser une première liste de défauts suspects (en cours).
3. Rédiger le plan de test basé sur l'analyse des risques.
4. Commencer par les tests unitaires sur le domaine (`src/domain/`), puis les tests d'API, puis E2E.
5. Compléter le pipeline CI au fur et à mesure.
6. Rédiger les rapports d'anomalie au fur et à mesure des découvertes.

---

*Document généré par l'agent IA — à conserver dans le dépôt du projet.*