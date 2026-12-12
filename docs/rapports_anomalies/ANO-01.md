# Rapport d'anomalie ANO-01

## Identifiant et titre
**ANO-01 : Calcul incorrect des tranches kilométriques (sur-tarification sur les bornes)**

## Exigence violée
**EF-TAR-03** : Tranches = 0 si distance ≤ 1 000 m, sinon ⌈(distance − 1 000) / 500⌉.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)
- Fuseau du serveur : UTC (vitest.config.ts : TZ=UTC)

## Étapes de reproduction
1. Appeler `tranchesKm(1500)` depuis `src/domain/tarif.ts`
2. Appeler `tranchesKm(2000)` depuis `src/domain/tarif.ts`
3. Appeler `tranchesKm(30000)` depuis `src/domain/tarif.ts`

## Résultat attendu / obtenu

| Distance | Tranches attendues (CDC) | Tranches obtenues (code) | Écart |
|----------|-------------------------|--------------------------|-------|
| 1 500 m | 1 (⌈500/500⌉ = 1) | 2 | +1 tranche |
| 2 000 m | 2 (⌈1000/500⌉ = 2) | 3 | +1 tranche |
| 30 000 m | 58 (⌈29000/500⌉ = 58) | 59 | +1 tranche |

**Oracle :** L'arrondi supérieur mathématique `⌈(distance − 1000) / 500⌉` tel que défini au CDC §1.2.

## Test qui le démontre
Fichier : `tests/unit/tarif.test.ts` — `tarif — tranches kilométriques (EF-TAR-03, ANO-01)`
- `distance 1500 m → 1 tranche(s)` (obtenu : 2)
- `distance 2000 m → 2 tranche(s)` (obtenu : 3)
- `distance 30000 m → 58 tranche(s)` (obtenu : 59)

## Sévérité et priorité
- **Sévérité :** Critique (erreur de tarification financière directe sur le passager)
- **Priorité :** P0 (bloquant)

## Technique qui l'a révélé
Valeurs limites sur la distance (bornes de tranche : 1 000, 1 001, 1 499, 1 500, 1 501, 2 000, 30 000)

## Hypothèse de cause
Le fichier `src/domain/tarif.ts` ligne 19 utilise `Math.floor((distanceM - DISTANCE_INCLUSE_M) / TRANCHE_M) + 1` au lieu de `Math.ceil((distanceM - DISTANCE_INCLUSE_M) / TRANCHE_M)`. Le `Math.floor` + 1 sur-estime systématiquement d'une tranche quand `(distance - 1000)` est un multiple exact de 500.
