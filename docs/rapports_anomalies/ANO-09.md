# Rapport d'anomalie ANO-09

## Identifiant et titre
**ANO-09 : Fuseau horaire serveur au lieu de Douala (UTC+1) pour la majoration de nuit**

## Exigence violée
**ENF-HOR-01** : Toutes les règles dépendant de l'heure ou de la date utilisent l'heure de Douala, quel que soit le fuseau du serveur.  
**EF-TAR-06** : Nuit : si l'heure de prise en charge à Douala est ≥ 22 h ou < 6 h.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)
- Fuseau système : UTC (vitest.config.ts : TZ=UTC)

## Étapes de reproduction
1. Exécuter `tarif(2600, 0, new Date('2026-11-23T21:00:00Z'))` (21:00 UTC = 22:00 Douala)
2. Vérifier que `detail.nuit` est `true`

## Résultat attendu / obtenir

| Heure UTC | Heure Douala (attendu) | nuit attendu | Obtenu (code) |
|-----------|----------------------|--------------|---------------|
| 21:00 | 22:00 | true | false |
| 23:00 | 00:00 | true | true |
| 05:00 | 06:00 | false | true |

**Oracle :** L'heure doit être récupérée via `enDouala(d)` pour obtenir l'heure de Douala (UTC+1), pas via `d.getHours()`.

## Test qui le démontre
Fichier : `tests/unit/tarif.test.ts` — `tarif — ANO-09 fuseau horaire (ENF-HOR-01)`
- `21:00 UTC = 22:00 Douala doit être considéré comme nuit` ❌ (obtenu : 600 au lieu de 800)
- `05:00 UTC = 06:00 Douala ne doit plus être nuit` ❌ (obtenu : 800 au lieu de 600)

Fichier : `tests/unit/temps.test.ts` — `temps — heureLocale doit utiliser Douala (UTC+1), ANO-09 (ENF-HOR-01)`
- `21:00 UTC doit être 22:00 à Douala` ❌ (heureLocale retourne 21)
- `05:00 UTC = 06:00 à Douala ne doit plus être nuit` ❌ (heureLocale retourne 5)

## Sévérité et priorité
- **Sévérité :** Élevé (calcul incorrect de la majoration nocturne)
- **Priorité :** P1

## Technique qui l'a révélée
Comparaison des fonctions `heureLocale()` et `enDouala()` dans `src/domain/temps.ts`

## Hypothèse de cause
Le fichier `src/domain/temps.ts` ligne 14-15 utilise `d.getHours()` (heure locale du serveur, fuseau UTC) au lieu d'utiliser `enDouala(d)` qui convertit vers le fuseau Africa/Douala (UTC+1). De plus, `src/domain/tarif.ts` ligne 29 utilise `heureLocale()` au lieu d'utiliser directement `enDouala()` pour la condition de nuit.
