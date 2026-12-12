# Conception des tests — BendSkin Go (Lot 2)

**Projet :** Vérification et Validation de Logiciel — INF563  
**Référence :** Cahier des charges v1.0 (fait foi), Plan de test (Lot 1)  
**Conformité :** ISO/IEC/IEEE 29119-3 (modèle de plan de test)

---

## 1. Introduction

Ce document détaille la conception des tests pour le projet BendSkin Go. Pour chaque exigence fonctionnelle prioritaire, il définit :

- Les **classes d'équivalence** valides et invalides
- Les **valeurs limites** (boundary values)
- Les **tables de décision** (pour F4 et F6)
- Le **diagramme d'états** (pour F5)
- Le critère **MC/DC** (pour la condition d'éligibilité F4)
- Pour chaque cas de test : données d'entrée, résultat attendu, oracle, tolérance, justification

---

## 2. F1 — Inscription d'un chauffeur (champs de validation)

### 2.1 Nom (EF-CHF-01)

**Règle CDC :** 2 à 50 caractères, commence par une lettre ; lettres Unicode (accents compris), espace, tiret et apostrophe autorisés. Ex. valides : « Paul Ngô », « Hervé N'Diaye », « Jean-Paul ».

| Classe d'équivalence | Type | Exemple de donnée | Résultat attendu | Oracle |
|----------------------|------|-------------------|------------------|--------|
| CE1 | Valide | « Paul Ngô » | Accepté | Nom conforme |
| CE2 | Valide | « Hervé N'Diaye » | Accepté | Apostrophe autorisée |
| CE3 | Valide | « Jean-Paul » | Accepté | Tiret autorisé |
| CE4 | Valide | « A » (1 caractère) | Rejeté | Trop court (< 2) |
| CE5 | Valide | « » (vide) | Rejeté | Vide |
| CE6 | Invalide | « 123 » (commence par chiffre) | Rejeté | Ne commence pas par lettre |
| CE7 | Invalide | Chaîne > 50 caractères | Rejeté | Trop long (> 50) |
| CE8 | Invalide | « Paul@123 » | Rejeté | Caractère spécial non autorisé |

**Valeurs limites :** 1 caractère (refusé), 2 caractères (accepté), 49 caractères (accepté), 50 caractères (accepté), 51 caractères (refusé).

**Justification :** Le CDC spécifie une plage [2 ; 50] avec contrainte de première lettre. Les tests aux bornes (1, 2, 49, 50, 51) vérifient le respect des limites.



### 2.2 Téléphone (EF-CHF-02)

**Règle CDC :** « +237 » suivi de 9 chiffres dont le premier est 6 ou 2, sans espace. Ex. +237699123456.

| Classe d'équivalence | Type | Exemple | Résultat attendu | Oracle |
|----------------------|------|---------|------------------|--------|
| CE1 | Valide | +237699123456 | Accepté | Commence par 6 |
| CE2 | Valide | +237200123456 | Accepté | Commence par 2 |
| CE3 | Invalide | +237599123456 | Rejeté | Commence par 5 |
| CE4 | Invalide | +23769912345 | Rejeté | 8 chiffres seulement |
| CE5 | Invalide | +2376991234567 | Rejeté | 10 chiffres |
| CE6 | Invalide | +237 699 123 456 | Rejeté | Espaces interdits |
| CE7 | Invalide | 237699123456 | Rejeté | Pas de préfixe +237 |

**Valeurs limites :** 8 chiffres (refusé), 9 chiffres commençant par 6 ou 2 (accepté), 10 chiffres (refusé).

**Justification :** Le format exact est imposé par le CDC. Les tests vérifient la longueur (9 chiffres), le préfixe (+237) et le premier chiffre après le préfixe (6 ou 2).

### 2.3 Mot de passe (EF-CHF-03)

**Règle CDC :** 8 caractères au moins.

| Classe d'équivalence | Type | Exemple | Résultat attendu | Oracle |
|----------------------|------|---------|------------------|--------|
| CE1 | Valide | « azerty12 » (8 chars) | Accepté | Minimum |
| CE2 | Valide | « MotDePasse123! » (> 8 chars) | Accepté | Conforme |
| CE3 | Invalide | « abc123 » (6 chars) | Rejeté | Trop court |
| CE4 | Invalide | « » (vide) | Rejeté | Vide |

**Valeurs limites :** 7 caractères (refusé), 8 caractères (accepté).

**Justification :** Seule contrainte est la longueur minimale. Les tests aux bornes 7 et 8 vérifient le seuil.

### 2.4 Permis (EF-CHF-04)

**Règle CDC :** 2 lettres majuscules suivies de 7 chiffres. Ex. LT1234567.

| Classe d'équivalence | Type | Exemple | Résultat attendu | Oracle |
|----------------------|------|---------|------------------|--------|
| CE1 | Valide | LT1234567 | Accepté | Conforme |
| CE2 | Invalide | lt1234567 | Rejeté | Lettres minuscules |
| CE3 | Invalide | L1234567 | Rejeté | 1 lettre seulement |
| CE4 | Invalide | LT123456 | Rejeté | 6 chiffres |
| CE5 | Invalide | LT12345678 | Rejeté | 8 chiffres |

**Valeurs limites :** 2 lettres + 6 chiffres (refusé), 2 lettres + 7 chiffres (accepté), 2 lettres + 8 chiffres (refusé).

**Justification :** Format strict imposé. Tests sur le nombre de lettres (2 exactement) et de chiffres (7 exactement).

### 2.5 Plaque d'immatriculation (EF-CHF-05)

**Règle CDC :** 2 lettres majuscules, espace, 3 ou 4 chiffres, espace, 2 lettres majuscules ; 12 caractères au plus. Ex. LT 123 AB, CE 4567 CD.

| Classe d'équivalence | Type | Exemple | Résultat attendu | Oracle |
|----------------------|------|---------|------------------|--------|

### 2.6 Date de naissance / Âge (EF-CHF-06)

**Règle CDC :** 21 ans révolus au moins à la date d'inscription (date de Douala). Personne née le 24/11/2005 n'a pas 21 ans le 23/11/2026.

| Classe d'équivalence | Type | Date naissance | Date inscription | Résultat attendu | Oracle |
|----------------------|------|----------------|------------------|------------------|--------|
| CE1 | Valide | 24/11/2005 | 24/11/2026 | Accepté | 21 ans révolus exactement |
| CE2 | Invalide | 24/11/2005 | 23/11/2026 | Rejeté | 20 ans, 364 jours |
| CE3 | Valide | 01/01/2000 | 01/01/2026 | Accepté | 26 ans |
| CE4 | Invalide | 01/01/2010 | 01/01/2026 | Rejeté | 16 ans |

**Valeurs limites :** 23/11/2026 (refusé, 20 ans), 24/11/2026 (accepté, 21 ans).

**Justification :** L'âge révolu est calculé à la date de Douala. Les tests aux bornes vérifient la date exacte des 21 ans.

### 2.7 Année de la moto (EF-CHF-07)

**Règle CDC :** Année de fabrication comprise entre (année courante − 9) et l'année courante, bornes incluses.

| Classe d'équivalence | Type | Année moto | Résultat attendu | Oracle |
|----------------------|------|------------|------------------|--------|
| CE1 | Valide | Année courante | Accepté | Borne supérieure |
| CE2 | Valide | Année courante − 9 | Accepté | Borne inférieure |
| CE3 | Invalide | Année courante − 10 | Rejeté | Trop ancienne |
| CE4 | Invalide | Année courante + 1 | Rejeté | Année future |

**Justification :** Tests sur les bornes incluses (année courante et année courante − 9) et hors bornes.

### 2.8 Position (EF-CHF-08)

**Règle CDC :** Latitude dans [−90 ; 90], longitude dans [−180 ; 180].

| Classe d'équivalence | Type | Latitude | Longitude | Résultat attendu |
|----------------------|------|----------|-----------|------------------|
| CE1 | Valide | 4.0511 | 9.7679 | Accepté |
| CE2 | Invalide | 91 | 9.7679 | Rejeté (lat > 90) |
| CE3 | Invalide | -91 | 9.7679 | Rejeté (lat < -90) |
| CE4 | Invalide | 4.0511 | 181 | Rejeté (lon > 180) |
| CE5 | Invalide | 4.0511 | -181 | Rejeté (lon < -180) |

**Valeurs limites :** -90, 90 (acceptés), -91, 91 (refusés), -180, 180 (acceptés), -181, 181 (refusés).

| CE1 | Valide | LT 123 AB | Accepté | 3 chiffres |
| CE2 | Valide | CE 4567 CD | Accepté | 4 chiffres |

---

## 3. F3 — Tarification et estimation

### 3.1 Distance (EF-TAR-01 à EF-TAR-08)

**Règles CDC :**
- EF-TAR-03 : Tranches = 0 si distance ≤ 1 000 m, sinon ⌈(distance − 1 000) / 500⌉
- EF-TAR-07 : Montant = max(500, sous-total arrondi au multiple de 25 supérieur)
- EF-TAR-08 : Distance > 30 000 m → 422 ; coordonnées ou attente invalides → 400

#### Classes d'équivalence sur la distance

| Classe | Type | Distance (m) | Tranches attendues | Sous-total | Montant attendu | Oracle |
|--------|------|--------------|--------------------|------------|-----------------|--------|
| CE1 | Valide | 800 | 0 | 300 | 500 | Minimum (EF-TAR-07) |
| CE2 | Valide | 1 000 | 0 | 300 | 500 | 1er km inclus |
| CE3 | Valide | 1 001 | 1 | 375 | 500 | 1 tranche, minimum |
| CE4 | Valide (limite) | 1 500 | 1 | 375 | 500 | ⌈500/500⌉ = 1 (défaut ANO-01) |
| CE5 | Valide | 2 600 | 4 | 600 | 600 | Exemple CDC |
| CE6 | Valide | 30 000 | 58 | 300 + 58×75 = 4 650 | 4 650 | Distance max |
| CE7 | Invalide | 30 001 | - | - | 422 | Hors zone (EF-TAR-08) |

**Valeurs limites :** 999 (0 tranche), 1 000 (0 tranche), 1 001 (1 tranche), 1 499 (1 tranche), 1 500 (défaut ANO-01), 1 501 (2 tranches), 29 999 (58 tranches), 30 000 (58 tranches), 30 001 (422).

**Justification :** Les bornes de tranche sont critiques (ANO-01). La valeur 1 500 m teste spécifiquement l'erreur de `Math.floor` au lieu de `⌈⌉`.

| CE3 | Invalide | LT 12345 AB | Rejeté | 5 chiffres |
| CE4 | Invalide | LT123 AB | Rejeté | Pas d'espace |
| CE5 | Invalide | LT 123 A | Rejeté | 1 lettre à la fin |
| CE6 | Invalide | lt 123 ab | Rejeté | Minuscules |

**Valeurs limites :** 3 chiffres (accepté), 4 chiffres (accepté), 5 chiffres (refusé).

**Justification :** Le format exact est défini par le CDC. Les tests couvrent le nombre de chiffres (3 ou 4), les séparateurs (espaces) et la casse (majuscules).

### 3.2 Attente (EF-TAR-04)

**Règle CDC :** Minutes d'attente facturées = 0 si attente ≤ 180 s, sinon ⌈(attente − 180) / 60⌉.

| Classe | Type | Attente (s) | Minutes facturées | Coût attente | Montant attendu (800 m) | Oracle |
|--------|------|-------------|-------------------|--------------|------------------------|--------|
| CE1 | Valide | 0 | 0 | 0 | 500 | Pas d'attente |
| CE2 | Valide | 180 | 0 | 0 | 500 | Franchise incluse |
| CE3 | Valide | 181 | 1 | 25 | 525 | 1 minute au-delà |
| CE4 | Valide | 240 | 1 | 25 | 525 | ⌈60/60⌉ = 1 |
| CE5 | Valide | 241 | 2 | 50 | 550 | ⌈61/60⌉ = 2 |

**Valeurs limites :** 179 (0 min), 180 (0 min), 181 (1 min), 239 (1 min), 240 (1 min), 241 (2 min).

---

### 3.3 Heure / Majoration de nuit (EF-TAR-06, ENF-HOR-01)

**Règle CDC :** Nuit si heure ≥ 22 h ou < 6 h (Douala). Intervalle [22:00 ; 06:00[.

| Classe | Type | Heure (Douala) | Nuit ? | Sous-total | Majoré | Montant attendu | Oracle |
|--------|------|----------------|--------|------------|--------|-----------------|--------|
| CE1 | Valide | 09:00 | Non | 600 | Non | 600 | Jour |
| CE2 | Valide (limite) | 21:59 | Non | 600 | Non | 600 | Juste avant nuit |
| CE3 | Valide (limite) | 22:00 | Oui | 600 | Oui (780→800) | 800 | Début nuit inclus (défaut ANO-02) |
| CE4 | Valide | 23:00 | Oui | 600 | Oui | 800 | Nuit |
| CE5 | Valide (limite) | 05:59 | Oui | 600 | Oui | 800 | Fin nuit exclusif |
| CE6 | Valide (limite) | 06:00 | Non | 600 | Non | 600 | Fin de nuit |

**Valeurs limites :** 21:59 (jour), 22:00 (nuit, défaut ANO-02), 05:59 (nuit), 06:00 (jour).

**Justification :** Les bornes 22:00 et 06:00 sont critiques (ANO-02, ANO-09 sur le fuseau horaire).

---

### 3.4 Exemples de référence CDC (oracles)

| Distance | Attente | Heure | Tranches | Minutes | Sous-total | Nuit | Montant |
|----------|---------|-------|----------|---------|------------|------|---------|
| 2 600 m | 0 s | Jour | 4 | 0 | 600 | Non | 600 |
| 800 m | 0 s | Jour | 0 | 0 | 300 | Non | 500 (min) |
| 2 900 m | 240 s | Jour | 4 | 1 | 625 | Non | 625 |
| 2 600 m | 0 s | Nuit | 4 | 0 | 600 | Oui | 800 (780 arrondi) |



---

## 4. F4 — Attribution d'un chauffeur (table de décision + MC/DC)

### 4.1 Table de décision pour l'éligibilité (EF-ATT-01)

Un chauffeur est éligible si et seulement si :
- Disponible ET non suspendu ET à 3 km au plus du départ ET (note ≥ 4,0 OU moins de 10 courses)

| Règle | Disponible | Non suspendu | Distance ≤ 3 km | Note ≥ 4,0 | < 10 courses | Éligible |
|-------|-----------|--------------|-----------------|------------|--------------|----------|
| R1 | Oui | Oui | Oui | Oui | Oui | Oui |
| R2 | Oui | Oui | Oui | Non | Oui | Oui (nouveau) |
| R3 | Oui | Oui | Oui | Non | Non | Non |
| R4 | Oui | Oui | Non | Oui | Oui | Non (trop loin) |
| R5 | Non | Oui | Oui | Oui | Oui | Non (indisponible) |
| R6 | Oui | Non | Oui | Oui | Oui | Non (suspendu) |

### 4.2 Critère MC/DC sur la condition d'éligibilité

Condition : `disponible && !suspendu && proche && (bienNote || nouveau)`

| Condition | disponible | !suspendu | proche | bienNote | nouveau | Résultat |
|-----------|------------|-----------|--------|----------|---------|----------|
| C1 | V | V | V | V | V | V |
| C2 | F | V | V | V | V | F (disponible seul) |
| C3 | V | F | V | V | V | F (!suspendu seul) |
| C4 | V | V | F | V | V | F (proche seul) |
| C5 | V | V | V | F | F | F ((bienNote || nouveau) seul) |
| C6 | V | V | V | V | F | V (nouveau seul) |

**Jeu de tests minimal MC/DC :** 6 tests (C1 à C6) couvrant chaque condition isolément avec son effet sur le résultat global.

### 4.3 Cas de test sur l'attribution (EF-ATT-01 à EF-ATT-04)

| ID | Données d'entrée | Résultat attendu | Oracle | Défaut visé |
|----|------------------|------------------|--------|-------------|
| ATT-01 | Chauffeur à 2,9 km, disponible, note 4,5 | Éligible | Proche | - |
| ATT-02 | Chauffeur à 3,1 km, disponible, note 4,5 | Non éligible | Trop loin (> 3 km) | ANO-13 (rayon 3 000 km) |
| ATT-03 | Chauffeur suspendu, à 1 km, note 5,0 | Non éligible | Suspendu | - |
| ATT-04 | Nouveau chauffeur (0 courses), note 2,0, à 2 km | Éligible | Nouveau < 10 courses | - |
| ATT-05 | Aucun chauffeur éligible | 409, course reste DEMANDEE | Aucun éligible | EF-ATT-03 |

**Justification :** Le défaut ANO-13 fait que tous les chauffeurs sont considérés comme proches (rayon 3 000 km au lieu de 3 km). Le test ATT-02 (3,1 km) doit révéler ce défaut.


---

## 5. F5 — Cycle de vie d'une course (diagramme d'états)

### 5.1 Diagramme d'états (textuel)

```
[aucun] --créer (passager)--> DEMANDEE
DEMANDEE --attribuer (passager)--> ACCEPTEE
ACCEPTEE --arriver (chauffeur)--> ARRIVEE
ARRIVEE --demarrer (chauffeur)--> EN_COURS
EN_COURS --terminer (chauffeur)--> TERMINEE
TERMINEE --payer (passager)--> PAIEMENT_EN_COURS --(succès)--> PAYEE
TERMINEE --payer (passager)--> PAIEMENT_EN_COURS --(échec)--> TERMINEE
DEMANDEE --annuler (passager/chauffeur)--> ANNULEE
ACCEPTEE --annuler (passager/chauffeur)--> ANNULEE
ARRIVEE --annuler (passager/chauffeur)--> ANNULEE
PAYEE --noter (passager)--> PAYEE (état final, notation seulement)
```

**États finals :** ANNULEE (aucune sortie), PAYEE (sauf notation).

### 5.2 Table de transitions valides et invalides

| Action | État de départ | État d'arrivée | Autorisé ? | Défaut visé |
|--------|---------------|----------------|------------|-------------|
| attribuer | DEMANDEE | ACCEPTEE | Oui | - |
| arriver | ACCEPTEE | ARRIVEE | Oui | - |
| demarrer | ARRIVEE | EN_COURS | Oui | - |
| demarrer | ANNULEE | EN_COURS | **Non** | ANO-04 |
| terminer | EN_COURS | TERMINEE | Oui | - |
| payer | TERMINEE | PAIEMENT_EN_COURS | Oui | - |
| annuler | DEMANDEE/ACCEPTEE/ARRIVEE | ANNULEE | Oui | - |
| noter | PAYEE | PAYEE | Oui | - |

**Tests de transitions invalides :**
- `demarrer` depuis `ANNULEE` → doit retourner 409 (révèle ANO-04)
- `payer` depuis `EN_COURS` → doit retourner 409
- `terminer` depuis `ACCEPTEE` → doit retourner 409


---

## 6. F6 — Annulation (table de décision R1 à R5)

| Règle | Annulée par | État | Délai depuis acceptation | Frais passager | Effet chauffeur |
|-------|-------------|------|--------------------------|----------------|-----------------|
| R1 | passager | DEMANDEE | sans objet | 0 | aucun |
| R2 | passager | ACCEPTEE | < 120 s | 0 | redevient disponible |
| R3 | passager | ACCEPTEE | ≥ 120 s | 200 | redevient disponible |
| R4 | passager | ARRIVEE | quelconque | **300** | redevient disponible |
| R5 | chauffeur | ACCEPTEE/ARRIVEE | quelconque | 0 | +1 avertissement |

### Cas de test sur l'annulation

| ID | Par qui | État | Délai | Frais attendus | Oracle | Défaut visé |
|----|---------|------|-------|----------------|--------|-------------|
| ANN-01 | passager | DEMANDEE | - | 0 | R1 | - |
| ANN-02 | passager | ACCEPTEE | 60 s | 0 | R2 | - |
| ANN-03 | passager | ACCEPTEE | 180 s | 200 | R3 | - |
| ANN-04 | passager | ARRIVEE | 0 s | **300** | R4 | ANO-06 (faux : 0 ou 200 selon délai) |
| ANN-05 | passager | ARRIVEE | 300 s | **300** | R4 | ANO-06 |
| ANN-06 | chauffeur | ACCEPTEE | - | 0 | R5 | - |

**Justification :** Le défaut ANO-06 fait que l'annulation en `ARRIVEE` applique une logique temporelle au lieu des 300 FCFA forfaitaires de R4. Les tests ANN-04 et ANN-05 révèlent ce défaut.


---

## 7. F7 — Paiement (atomicité, commission, invariant comptable)

### 7.1 Commission (oracles CDC)

| Montant | 15 % brut | Arrondi attendu | Commission | Défaut visé |
|---------|-----------|-----------------|------------|-------------|
| 600 | 90,0 | 90 | 90 | - |
| 550 | 82,5 | 83 (demi → supérieur) | 83 | ANO-05 (trunc donne 82) |
| 525 | 78,75 | 79 | 79 | ANO-05 |
| 1 000 | 150,0 | 150 | 150 | - |

### 7.2 Atomicité du paiement (EF-PAI-03)

**Test de concurrence :** Envoi simultané de 2 requêtes `payer` sur la même course `TERMINEE`.
- Résultat attendu : une seule aboutit (200 → PAYEE), l'autre reçoit 409.
- Défaut visé : ANO-14 (pas d'état atomique, risque double débit).

### 7.3 Invariant comptable (EF-PAI-07)

À tout instant : Σ débits passagers = Σ crédits chauffeurs + Σ commissions.
Test : après paiement d'une course de 600 FCFA avec commission 90 :
- Débit passager = 600
- Crédit chauffeur = 510
- Commission = 90
- Vérification : 600 = 510 + 90 ✓


---

## 8. F8 — Notation (XSS)

| ID | Données d'entrée | Résultat attendu | Oracle | Défaut visé |
|----|------------------|------------------|--------|-------------|
| NOT-01 | note=5, commentaire="Bon service" | Accepté, commentaire stocké en texte | - | - |
| NOT-02 | note=5, commentaire="<script>alert('XSS')</script>" | Accepté mais affiché en texte brut, pas exécuté | Aucun script exécuté | ANO-07 |
| NOT-03 | note=0 | Rejeté 400 | note doit être 1-5 | - |
| NOT-04 | note=6 | Rejeté 400 | note doit être 1-5 | - |
| NOT-05 | Course non PAYEE | Rejeté 409 | Seule course PAYEE notable | - |

**Justification :** Le défaut ANO-07 utilise `dangerouslySetInnerHTML` sans assainissement. Le test NOT-02 injecte un script et vérifie qu'il n'est pas interprété comme du code.


---

## 9. Méthode d'élaboration des oracles

Pour chaque test, l'oracle est défini indépendamment du code, à partir du CDC :

1. **Oracle exact** : Comparaison directe avec une valeur chiffrée du CDC (ex. montant = 600 FCFA pour 2 600 m).
2. **Oracle de propriété** : Vérification d'une propriété (ex. symétrie de la distance haversine, d(A,A) = 0).
3. **Oracle d'état** : Vérification de l'état d'une course après une action (ex. état = ANNULEE après annulation).
4. **Oracle de code HTTP** : Vérification du statut de réponse (ex. 409 pour transition invalide).

**Tolérance :** Les montants en FCFA sont entiers, tolérance = 0 (écart exact). Les distances sont en mètres entiers, tolérance = 0. Les heures sont en format ISO 8601, comparaison exacte.

---

## 10. Matrice de traçabilité partielle (Exigence → Test → Anomalie)

| Exigence | Technique | Test | Résultat (version actuelle) | Anomalie |
|----------|-----------|------|-----------------------------|----------|
| EF-TAR-03 | Valeurs limites | tarif.test.ts › tranche 1500 m | Échec | ANO-01 |
| EF-TAR-06 | Valeurs limites | tarif.test.ts › nuit 22:00 | Échec | ANO-02 |
| EF-CHF-05 | Classes d'équivalence | validation.test.ts › plaque | Échec | ANO-03 |
| EF-CYC-01 | Transitions invalides | regles.test.ts › demarrer depuis ANNULEE | Échec | ANO-04 |
| Commission | Valeurs limites | regles.test.ts › commission 550 | Échec | ANO-05 |
| EF-F6 (R4) | Table de décision | regles.test.ts › annulation ARRIVEE | Échec | ANO-06 |
| EF-NOT-03 | Injection XSS | Commentaires.test.tsx › script | Échec | ANO-07 |
| ENF-CONF-01 | Inspection logs | services.test.ts › mot de passe pas logué | Échec | ANO-08 |
| ENF-HOR-01 | Fuseau horaire | temps.test.ts › heure Douala vs UTC | Échec | ANO-09 |
| EF-AUT-04 | Inspection JWT | auth.test.ts › expiration | Échec | ANO-10 |
| ENF-SEC-02 | Analyse statique | Semgrep sur auth.ts | Échec | ANO-11 |
| EF-CYC-02 | Contrôle d'accès | api.test.ts › GET course autre utilisateur | Échec | ANO-12 |
| EF-ATT-01 | Valeurs limites | regles.test.ts › chauffeur 3,1 km | Échec | ANO-13 |
| EF-PAI-03 | Concurrence | paiement.test.ts › double paiement simultané | Échec | ANO-14 |
| ENF-PERF-04 | ReDoS | validation.test.ts › plaque longue | Échec | ANO-15 |
| EF-ADM-03 | Requêtes N+1 | stats.test.ts › lectures en base | Échec | ANO-16 |
