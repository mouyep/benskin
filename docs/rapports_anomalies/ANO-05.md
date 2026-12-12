# Rapport d'anomalie ANO-05

## Identifiant et titre
**ANO-05 : Commission calculée par troncature au lieu d'arrondi au plus proche**

## Exigence violée
CDC §1.2 — Commission de la plateforme : 15 % du montant, arrondie au FCFA le plus proche, une moitié exacte arrondie au supérieur.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)

## Étapes de reproduction
1. Appeler `commission(550)` depuis `src/domain/regles.ts`
2. Appeler `commission(525)` depuis `src/domain/regles.ts`

## Résultat attendu / obtenu

| Montant | 15 % brut | Arrondi attendu (demi → supérieur) | Obtenu (Math.trunc) | Écart |
|---------|-----------|-----------------------------------|---------------------|-------|
| 600 FCFA | 90,0 | 90 | 90 | 0 |
| 550 FCFA | 82,5 | **83** | 82 | -1 FCFA |
| 525 FCFA | 78,75 | **79** | 78 | -1 FCFA |
| 1 000 FCFA | 150,0 | 150 | 150 | 0 |

**Oracle :** Arrondi au FCFA le plus proche, demi → supérieur (ex. 82,5 → 83).

## Test qui le démontre
Fichier : `tests/unit/regles.test.ts` — `regles — commission (CDC §1.2, ANO-05)`
- `commission de 550 FCFA → 83 FCFA` (obtenu : 82)
- `commission de 525 FCFA → 79 FCFA` (obtenu : 78)

## Sévérité et priorité
- **Sévérité :** Élevé (écart de calcul financier, brise l'invariant comptable EF-PAI-07)
- **Priorité :** P1

## Technique qui l'a révélé
Valeurs limites sur le calcul de commission (cas de demi-FCFA : 550 → 82,5, 525 → 78,75)

## Hypothèse de cause
Le fichier `src/domain/regles.ts` ligne 72 utilise `Math.trunc((montant * COMMISSION_POURCENT) / 100)` qui tronque vers zéro au lieu d'arrondir au plus proche avec règle "demi → supérieur". Ceci brise l'invariant comptable EF-PAI-07 : Σ débits passagers = Σ crédits chauffeurs + Σ commissions.
