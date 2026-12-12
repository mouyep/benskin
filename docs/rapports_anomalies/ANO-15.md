# Rapport d'anomalie ANO-15

## Identifiant et titre
**ANO-15 : Regex plaque vulnérable au ReDoS (déni de service par expression régulière)**

## Exigence violée
**ENF-PERF-04** : Aucune validation d'entrée ne doit prendre plus de 50 ms, quelle que soit la saisie (pas de déni de service par expression régulière).

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)

## Étapes de reproduction
1. Appeler `plaqueValide()` avec une chaîne longue et répétée contenant le motif vulnérable
2. Mesurer le temps d'exécution

## Résultat attendu / obtenir

| Chaîne d'entrée | Temps attendu (< 50 ms) | Temps obtenu |
|-----------------|-------------------------|--------------|
| "LT 123 AB" (normale) | < 1 ms | < 1 ms |
| "A A A A ... A" (longue répétition) | < 50 ms | **>> 50 ms** (ReDoS) |

**Oracle :** La regex ne doit pas provoquer de dépassement de 50 ms quel que soit l'entrée.

## Test qui le démontre
Fichier : `tests/unit/validation.test.ts` — `validation — plaque d'immatriculation (EF-CHF-05, ANO-03, ANO-15) > plaque vulnérable ReDoS`
- `plaqueValide('A A A A ... A')` → temps > 50 ms ❌ (obtenu)

Fichier : `tests/unit/validation.test.ts` — `validation — plaque d'immatriculation (EF-CHF-05, ANO-03, ANO-15) > plaque vulnérable ReDoS (temps)`
- Temps d'exécution > 50 ms ❌ (obtenu)

## Sévérité et priorité
- **Sévérité :** Moyen (déni de service potentiel via champ de formulaire)
- **Priorité :** P2

## Technique qui l'a révélée
Benchmark temps d'exécution de la regex `/^([A-Z]+ ?)+\d{3,4} [A-Z]{2}$/` sur des entrées longues

## Hypothèse de cause
Le fichier `src/domain/validation.ts` ligne 21 utilise la regex `/^([A-Z]+ ?)+\d{3,4} [A-Z]{2}$/` qui contient des quantificateurs imbriqués `([A-Z]+ ?)+`. Cette structure est connue pour être vulnérable au ReDoS (Regular Denial of Service) car le moteur d'expressions régulières doit essayer de nombreuses combinaisons possibles pour matcher des entrées non conformes.
