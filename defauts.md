# Liste complète des défauts suspects — BendSkin Go

Ce document dresse la liste complète des défauts suspects identifiés lors de l'analyse statique du code source de l'application **BendSkin Go**, par comparaison avec le **Cahier des charges (CDC v1.0)** et l'énoncé du projet.

**Référence unique :** le cahier des charges fait foi. Si le code se comporte autrement, c'est un défaut de l'application. **Les défauts ne doivent pas être corrigés dans le code source.** Ils sont listés à des fins d'analyse, de conception de tests (préfixe `ANO-`) et de rédaction de rapports d'anomalie.

---

## 1. Synthèse des 16 défauts suspects repérés

| # | Fichier | Ligne(s) | Exigence CDC | Description du défaut suspect | Impact / Gravité |
|---|---------|----------|-------------|------------------------------|------------------|
| **ANO-01** | `src/domain/tarif.ts` | 19 | `EF-TAR-03` | `Math.floor((d-1000)/500)+1` au lieu de `⌈(d−1000)/500⌉`. Ex. 1500 m → 2 tranches au lieu de 1. Sur-tarification sur les bornes de tranche. | Critique (Tarif faux) |
| **ANO-02** | `src/domain/tarif.ts` | 29 | `EF-TAR-06` | `h > 22` au lieu de `h >= 22`. 22:00:00 n'est pas considéré comme nuit (intervalle CDC `[22:00 ; 06:00[`). | Élevé (Tarif faux) |
| **ANO-03** | `src/domain/validation.ts` | 21 | `EF-CHF-05` | Regex plaque `/^([A-Z]+ ?)+\d{3,4} [A-Z]{2}$/` trop permissive (accepte `LT LT 123 AB`). Format CDC : `2 lettres, espace, 3-4 chiffres, espace, 2 lettres`. | Moyen (Validation) |
| **ANO-04** | `src/domain/regles.ts` | 38 | `EF-CYC-01` | `demarrer` autorisé depuis `ANNULEE` (`de: ['ARRIVEE', 'ANNULEE']`). `ANNULEE` est un état final. | Critique (États) |
| **ANO-05** | `src/domain/regles.ts` | 72 | Commission (CDC §1.2) | `Math.trunc((montant*15)/100)` au lieu d'arrondi au plus proche (demi → supérieur). 550 → 82 au lieu de 83. Brise l'invariant EF-PAI-07. | Élevé (Argent) |
| **ANO-06** | `src/domain/regles.ts` | 62 | `EF-F6` (Règle R4) | Annulation en `ARRIVEE` applique des frais temporels (0 ou 200) au lieu des 300 FCFA forfaitaires de R4. | Élevé (Annulation) |
| **ANO-07** | `src/app/chauffeurs/[id]/Commentaires.tsx` | 11 | `EF-NOT-03` / `ENF-SEC-03` | `dangerouslySetInnerHTML={{ __html: a.commentaire }}` sans assainissement → XSS stocké sur les commentaires des passagers. | Critique (Sécurité) |
| **ANO-08** | `src/services/services.ts` | 54 | `ENF-CONF-01` | Mot de passe journalisé en clair lors de la connexion : `journaliser('connexion', { id, telephone, motDePasse })`. Violait la loi n°2024/017. | Élevé (Conformité) |
| **ANO-09** | `src/domain/temps.ts` | 14-15 | `ENF-HOR-01` / `EF-TAR-06` | `heureLocale` retourne `d.getHours()` (heure serveur locale) au lieu de l'heure Douala (UTC+1) via `enDouala()`. | Élevé (Heure/Tarif) |
| **ANO-10** | `src/infra/auth.ts` | 12-16 | `EF-AUT-04` | JWT sans expiration (`.setExpirationTime()` manquant). Le jeton n'expire jamais alors que le CDC exige 2 heures. | Élevé (Auth) |
| **ANO-11** | `src/infra/auth.ts` | 7-9 | `ENF-SEC-02` | Secret JWT en dur (`'bendskin'`) au lieu de variable d'environnement `JWT_SECRET`. | Critique (Sécurité) |
| **ANO-12** | `src/services/services.ts` | 113-116 | `EF-CYC-02` / `ENF-SEC-01` | `lireCourse(s, id)` n'utilise pas la session `s` pour vérifier les droits d'accès. Tout utilisateur authentifié peut lire n'importe quelle course. | Critique (Accès) |
| **ANO-13** | `src/domain/regles.ts` | 19 | `EF-ATT-01` | `proche = distanceM / 1000 <= RAYON_ATTRIBUTION_KM * 1000` → `distanceM <= 3 000 000 m` (3 000 km) au lieu de 3 000 m (3 km). | Critique (Attribution) |
| **ANO-14** | `src/services/services.ts` | 204 | `EF-PAI-03` | `majCourse` au lieu de `transitionCourse` atomique pour `TERMINEE → PAIEMENT_EN_COURS`. Risque de double débit concurrent. | Critique (Argent) |
| **ANO-15** | `src/domain/validation.ts` | 21 | `ENF-PERF-04` | Regex plaque vulnérable ReDoS via quantificateurs imbriqués `([A-Z]+ ?)+`. | Moyen (Perf/DoS) |
| **ANO-16** | `src/services/services.ts` | 280 | `EF-ADM-03` / `ENF-PERF-02` | `statistiques` fait des requêtes N+1 (appel `depot.chauffeur()` dans une boucle sur les courses). | Moyen (Perf) |

---

## 2. Détails par domaine

### 2.1 F3 — Tarification et estimation

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-01 | EF-TAR-03 | `tranchesKm` utilise `Math.floor((d-1000)/500)+1` au lieu de `⌈(d−1000)/500⌉`. Sur les bornes de tranche, le nombre de tranches est surestimé (ex. 1 500 m donne 2 tranches au lieu de 1 car `Math.floor(500/500)+1 = 2` alors que `⌈500/500⌉ = 1`). |
| ANO-02 | EF-TAR-06 | `estNuit` utilise `h > DEBUT_NUIT_H` (strictement > 22) au lieu de `h >= 22`. L'intervalle CDC est `[22:00 ; 06:00[` (22:00 inclusif). À 22:00:00 exactement, la majoration de nuit n'est pas appliquée. |
| ANO-09 | ENF-HOR-01 / EF-TAR-06 | `heureLocale` dans `src/domain/temps.ts` retourne `d.getHours()` (heure locale du serveur) au lieu de l'heure de Douala (UTC+1) via `enDouala()`. Si le serveur est en UTC, la majoration de nuit est calculée sur le mauvais fuseau horaire. |

### 2.2 F4 — Attribution chauffeur

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-13 | EF-ATT-01 | `estEligible` calcule `proche = distanceM / 1000 <= RAYON_ATTRIBUTION_KM * 1000`. Comme `RAYON_ATTRIBUTION_KM = 3`, cela donne `distanceM / 1000 <= 3000`, soit `distanceM <= 3 000 000 m` (3 000 km) au lieu de 3 000 m (3 km). Tout chauffeur est considéré comme "proche". |

### 2.3 F5 — Cycle de vie d'une course

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-04 | EF-CYC-01 | `demarrer` autorise la transition depuis `ANNULEE` (`de: ['ARRIVEE', 'ANNULEE']`). `ANNULEE` est un état final : aucune transition n'en doit sortir. |
| ANO-12 | EF-CYC-02 / ENF-SEC-01 | `lireCourse(s, id)` accepte le paramètre `s` (session) mais ne l'utilise jamais. Aucun contrôle que l'appelant est le passager, le chauffeur assigné ou un administrateur. Tout utilisateur authentifié peut lire n'importe quelle course. |

### 2.4 F6 — Annulation

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-06 | EF-F6 (Règle R4) | `decisionAnnulation` applique une logique temporelle (`< 120s → 0`, `≥ 120s → 200`) pour l'annulation en état `ARRIVEE`. La règle R4 du CDC impose 300 FCFA forfaitaires, quel que soit le délai depuis l'acceptation. |

### 2.5 F7 — Fin de course et paiement

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-05 | Commission (CDC §1.2) | `commission` utilise `Math.trunc((montant * 15) / 100)` au lieu d'un arrondi au plus proche avec règle "demi → supérieur". Ex. 550 FCFA → 82 FCFA (trunc) au lieu de 83 FCFA (arrondi). Brise l'invariant comptable EF-PAI-07 (600 = 510 + 90 ✓, mais avec 550 → 82 au lieu de 83, l'invariant est violé). |
| ANO-14 | EF-PAI-03 | `payer` utilise `depot.majCourse(id, { etat: 'PAIEMENT_EN_COURS' })` au lieu de `transitionCourse` atomique. Deux requêtes de paiement simultanées pour la même course peuvent toutes deux passer l'état `TERMINEE → PAIEMENT_EN_COURS` et débiter le passager deux fois. |

### 2.6 F8 — Notation

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-07 | EF-NOT-03 / ENF-SEC-03 | `Commentaires.tsx` utilise `dangerouslySetInnerHTML={{ __html: a.commentaire }}` sans assainissement. Un passager malveillant peut injecter du HTML/JS dans le champ commentaire → XSS stocké sur la page publique du chauffeur. |

### 2.7 F1/F2 — Inscription et authentification

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-03 | EF-CHF-05 | Regex plaque `/^([A-Z]+ ?)+\d{3,4} [A-Z]{2}$/` est trop permissive : accepte plusieurs groupes de lettres et espaces (ex. `LT LT 123 AB`, `L LT 123 AB`). Le CDC exige exactement `2 lettres majuscules, espace, 3-4 chiffres, espace, 2 lettres majuscules`. |
| ANO-10 | EF-AUT-04 | `emettreJeton` dans `src/infra/auth.ts` ne définit pas d'expiration (`.setExpirationTime()` manquant). Le JWT HS256 n'expire jamais alors que le CDC exige une validité de 2 heures. |
| ANO-11 | ENF-SEC-02 | `secret()` dans `src/infra/auth.ts` retourne la chaîne en dur `'bendskin'`. Le secret de signature JWT doit provenir d'une variable d'environnement `JWT_SECRET`, jamais écrit dans le code source. |

### 2.8 Conformité données personnelles (Loi n°2024/017)

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-08 | ENF-CONF-01 | `connecter` dans `src/services/services.ts` journalise le mot de passe en clair : `journaliser('connexion', { id, telephone, motDePasse })`. Violation de la loi n°2024/017 (pas de mot de passe dans les logs). |

### 2.9 Performance et robustesse

| Défaut | Exigence | Explication |
|--------|----------|-------------|
| ANO-15 | ENF-PERF-04 | Regex plaque `/^([A-Z]+ ?)+\d{3,4} [A-Z]{2}$/` contient des quantificateurs imbriqués `([A-Z]+ ?)+` vulnérables au ReDoS (déni de service par expression régulière) sur certaines entrées longues. |
| ANO-16 | EF-ADM-03 / ENF-PERF-02 | `statistiques` dans `src/services/services.ts` appelle `depot.chauffeur(c.chauffeurId!)` dans une boucle sur toutes les courses payées (requêtes N+1). Le nombre de lectures en base dépend du nombre de courses, violant l'exigence d'un nombre de lectures indépendant. |

---

## 3. Méthode d'identification

Chaque défaut a été repéré par comparaison ligne à ligne entre le code source (`src/`) et le Cahier des charges v1.0 :

1. **Paramètres métier** (CDC §1.2) vs `src/domain/constantes.ts`
2. **Exigences F1-F9** (CDC §2) vs `src/domain/`, `src/services/`, `src/app/api/`
3. **Exigences non fonctionnelles ENF-** (CDC §3) vs code source complet
4. **Données de démonstration** (CDC §5) vs `src/api/donneesDemo.ts`

---

## 4. Répartition par sévérité

| Sévérité | Défauts | Nombre |
|----------|---------|--------|
| **Critique** | ANO-01, ANO-04, ANO-07, ANO-11, ANO-12, ANO-13, ANO-14 | 7 |
| **Élevé** | ANO-02, ANO-05, ANO-06, ANO-08, ANO-09, ANO-10 | 6 |
| **Moyen** | ANO-03, ANO-15, ANO-16 | 3 |
| **Total** | | **16** |

---

## 5. Prochaines étapes

1. **Formaliser le plan de test** dans `docs/plan_de_test.md` (Lot 1) : risques, priorités, techniques de test.
2. **Écrire les tests automatisés** (préfixés `ANO-`) pour chaque défaut dans `tests/unit/`, `tests/api/`, `tests/e2e/`.
3. **Rédiger les rapports d'anomalie** (modèle Annexe A de l'énoncé) dans `docs/rapports_anomalies/` pour chaque défaut confirmé.
4. **Construire la matrice de traçabilité** (modèle Annexe B) reliant exigences, tests et anomalies.

