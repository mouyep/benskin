# Rapport d'anomalie ANO-03

## Identifiant et titre
**ANO-03 : Regex de plaque d'immatriculation trop permissive (validation non conforme au standard)**

## Exigence violée
**EF-CHF-05** : Plaque : 2 lettres majuscules, une espace, 3 ou 4 chiffres, une espace, 2 lettres majuscules ; 12 caractères au plus. Ex. LT 123 AB, CE 4567 CD.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)

## Étapes de reproduction
1. Appeler `plaqueValide('LT LT 123 AB')` depuis `src/domain/validation.ts`
2. Appeler `plaqueValide('L LT 123 AB')` depuis `src/domain/validation.ts`
3. Appeler `plaqueValide('LT123 AB')` depuis `src/domain/validation.ts`

## Résultat attendu / obtenu

| Plaque | Attendu (CDC) | Obtenu (code) |
|--------|--------------|---------------|
| LT 123 AB | true | true |
| CE 4567 CD | true | true |
| LT LT 123 AB | false | **true** (trop permissif) |
| L LT 123 AB | false | **true** (trop permissif) |
| LT123 AB | false | **true** (trop permissif - pas d'espace manquant détecté) |

**Oracle :** Le format exact `2 lettres, espace, 3-4 chiffres, espace, 2 lettres` tel que défini au CDC EF-CHF-05.

## Test qui le démontre
Fichier : `tests/unit/validation.test.ts` — `validation — plaque d'immatriculation (EF-CHF-05, ANO-03, ANO-15)`
- `plaque "LT LT 123 AB" → false` (obtenu : true)
- `plaque "L LT 123 AB" → false` (obtenu : true)

## Sévérité et priorité
- **Sévérité :** Moyen (validation non conforme, mais impact limité)
- **Priorité :** P2

## Technique qui l'a révélé
Classes d'équivalence sur le champ plaque (valides et invalides)

## Hypothèse de cause
Le fichier `src/domain/validation.ts` ligne 21 utilise la regex `/^([A-Z]+ ?)+\d{3,4} [A-Z]{2}$/` qui accepte plusieurs groupes de lettres au début (`([A-Z]+ ?)+`) au lieu d'exiger exactement 2 lettres majuscules suivies d'un espace.
