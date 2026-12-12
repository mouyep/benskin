# Rapport d'anomalie ANO-04

## Identifiant et titre
**ANO-04 : Transition `demarrer` autorisée depuis l'état final `ANNULEE`**

## Exigence violée
**EF-CYC-01** : ANNULEE et PAYEE sont des états finaux : aucune transition n'en sort (sauf la notation pour PAYEE).

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)

## Étapes de reproduction
1. Appeler `transitionAutorisee('demarrer', 'ANNULEE')` depuis `src/domain/regles.ts`
2. Vérifier que le résultat est `false`

## Résultat attendu / obtenu

| Action | État de départ | Attendu | Obtenu |
|--------|---------------|---------|--------|
| demarrer | ANNULEE | false | **true** |

**Oracle :** `ANNULEE` est un état final, aucune transition n'en doit sortir (EF-CYC-01).

## Test qui le démontre
Fichier : `tests/unit/regles.test.ts` — `regles — cycle de vie (EF-CYC-01, ANO-04)`
- `transition demarrer depuis ANNULEE → false` (obtenu : true)

## Sévérité et priorité
- **Sévérité :** Critique (violation de la machine à états, course annulée peut redémarrer)
- **Priorité :** P0

## Technique qui l'a révélé
Transitions d'état invalides (couverture des transitions interdites du diagramme d'états F5)

## Hypothèse de cause
Le fichier `src/domain/regles.ts` ligne 38 définit `demarrer: { de: ['ARRIVEE', 'ANNULEE'], vers: 'EN_COURS' }` incluant `ANNULEE` comme état de départ autorisé, contrairement à EF-CYC-01.
