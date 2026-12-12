# Rapport d'anomalie ANO-06

## Identifiant et titre
**ANO-06 : Frais d'annulation en état ARRIVEE ne suivent pas la règle R4 du CDC**

## Exigence violée
**EF-F6 (Règle R4)** : Annulation par passager en état ARRIVEE — frais passager forfaitaires de 300 FCFA, quel que soit le délai depuis l'acceptation.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)

## Étapes de reproduction
1. Appeler `decisionAnnulation('passager', 'ARRIVEE', 0)` depuis `src/domain/regles.ts`
2. Appeler `decisionAnnulation('passager', 'ARRIVEE', 300)` depuis `src/domain/regles.ts`

## Résultat attendu / obtenir

| Par | État | Délai | Frais attendus (R4) | Obtenu (code) |
|-----|------|-------|---------------------|---------------|
| passager | ARRIVEE | 0 s | 300 FCFA | 0 FCFA |
| passager | ARRIVEE | 300 s | 300 FCFA | 200 FCFA |

**Oracle :** Règle R4 du tableau de décision EF-F6 : frais forfaitaires de 300 FCFA, indépendamment du délai.

## Test qui le démontre
Fichier : `tests/unit/regles.test.ts` — `regles — annulation (EF-F6, ANO-06)`
- `annulation par passager en état ARRIVEE → 0 FCFA frais` (obtenu : 0)
- `annulation par passager en état ARRIVEE → 300 FCFA frais` (obtenu : 200)

Fichier : `tests/api/course.test.ts` — `POST /api/courses/:id/annuler > annulation par passager en état ARRIVEE → 300 FCFA frais` (obtenu via API : 0 ou 200 selon délai)

## Sévérité et priorité
- **Sévérité :** Élevé (écart de frais d'annulation, non-respect de la table de décision F6)
- **Priorité :** P1

## Technique qui l'a révélée
Valeurs limites sur le délai depuis l'acceptation (0 s, 60 s, 120 s, 180 s, 300 s)

## Hypothèse de cause
Le fichier `src/domain/regles.ts` ligne 62 (`decisionAnnulation`) applique une logique temporelle (`< 120s → 0`, `≥ 120s → 200`) pour les annulations en état ARRIVEE, au lieu d'appliquer les 300 FCFA forfaitaires de la règle R4.
