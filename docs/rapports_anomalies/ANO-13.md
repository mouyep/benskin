# Rapport d'anomalie ANO-13

## Identifiant et titre
**ANO-13 : Rayon d'attribution de 3 000 km au lieu de 3 km (division par 1000 erronée)**

## Exigence violée
**EF-ATT-01** : Un chauffeur est éligible si et seulement si : il est disponible et non suspendu et à 3 km au plus du point de départ et (sa note moyenne est ≥ 4,0 ou il a effectué moins de 10 courses).

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)

## Étapes de reproduction
1. Appeler `estEligible(chauffeurLoin, depart)` où `chauffeurLoin.position` est à 5 km du départ
2. Vérifier que le résultat est `false`

## Résultat attendu / obtenir

| Condition | Attendu (EF-ATT-01) | Obtenu (code) |
|-----------|---------------------|---------------|
| Chauffeur à 5 km (5 000 m) | false (trop loin) | **true** (éligible) |

**Oracle :** Le rayon d'attribution est de 3 km (3 000 m), tout chauffeur au-delà ne doit pas être considéré comme éligible.

## Test qui le démontre
Fichier : `tests/unit/regles.test.ts` — `regles — attribution (EF-ATT-01, ANO-13) > chauffeur à 3,1 km n'est PAS éligible (> 3 km)`
- `estEligible(chauffeurLoin, depart) → false` (obtenu : true)

Fichier : `tests/unit/regles.test.ts` — `regles — attribution (EF-ATT-01, ANO-13) > choisirChauffeur sélectionne le plus proche éligible`
- `choisirChauffeur([chauffeurLoin, chauffeurProche], depart)?.id === 'chf-proche'` ✅ (ce test passe car chf-proche est éligible et chf-loin ne l'est pas, mais la logique d'éligibilité est faussée)

## Sévérité et priorité
- **Sévérité :** Critique (tout chauffeur est considéré comme éligible, annule le but du rayon 3 km)
- **Priorité :** P0

## Technique qui l'a révélée
Valeurs limites sur la distance d'éligibilité (chauffeur à 2,9 km vs 3,1 km) et calcul `distanceM / 1000 <= RAYON_ATTRIBUTION_KM * 1000`

## Hypothèse de cause
Le fichier `src/domain/regles.ts` ligne 19 (`estEligible`) calcule `proche = distanceM / 1000 <= RAYON_ATTRIBUTION_KM * 1000`. Avec `RAYON_ATTRIBUTION_KM = 3`, cela donne `distanceM / 1000 <= 3000`, soit `distanceM <= 3 000 000 m` (3 000 km) au lieu de 3 000 m (3 km). C'est une erreur de facteur 1000 dans le calcul.
