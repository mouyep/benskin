# Rapport d'anomalie ANO-02

## Identifiant et titre
**ANO-02 : Majoration de nuit non appliquée à 22:00:00 (borne inférieure de l'intervalle)**

## Exigence violée
**EF-TAR-06** : Nuit : si l'heure de prise en charge à Douala est ≥ 22 h ou < 6 h, sous-total × 130 / 100. Intervalle `[22:00 ; 06:00[`.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)
- Fuseau du serveur : UTC (vitest.config.ts : TZ=UTC)

## Étapes de reproduction
1. Appeler `tarif(2600, 0, new Date('2026-11-23T21:00:00Z'))` (21:00 UTC = 22:00 Douala)
2. Vérifier que `detail.nuit` est `true` et que le montant est 800 FCFA

## Résultat attendu / obtenu

| Heure (UTC) | Heure (Douala) | Nuit attendu | Nuit obtenu | Montant attendu | Montant obtenu |
|-------------|---------------|--------------|-------------|-----------------|----------------|
| 21:00 | 22:00 | true | false | 800 | 600 |
| 23:00 | 00:00 | true | true | 800 | 800 |
| 05:00 | 06:00 | false | true | 600 | 800 |

**Oracle :** Intervalle `[22:00 ; 06:00[` — 22:00 inclusif, 06:00 exclusif.

## Test qui le démontre
Fichier : `tests/unit/tarif.test.ts` — `tarif — majoration de nuit (EF-TAR-06, ANO-02)`
- `distance 2600 m à 21:00:00 → 800 FCFA` (obtenu : 600)
- `distance 2600 m à 05:00:00 → 600 FCFA` (obtenu : 800)

Fichier : `tests/unit/temps.test.ts` — `temps — heureLocale doit utiliser Douala (UTC+1), ANO-09 (ENF-HOR-01)`
- `21:00 UTC doit être 22:00 à Douala` : `heureLocale` retourne 21 au lieu de 22

## Sévérité et priorité
- **Sévérité :** Élevé (erreur de majoration nocturne sur le tarif)
- **Priorité :** P1

## Technique qui l'a révélé
Valeurs limites sur l'heure (21:59, 22:00, 05:59, 06:00) combinées au fuseau horaire Douala (UTC+1)

## Hypothèse de cause
Le fichier `src/domain/tarif.ts` ligne 29 utilise `h > DEBUT_NUIT_H` (strictement > 22) au lieu de `h >= DEBUT_NUIT_H` (≥ 22). De plus, `src/domain/temps.ts` ligne 14-15 utilise `d.getHours()` (heure locale du serveur) au lieu de `enDouala()` pour obtenir l'heure de Douala (UTC+1).
