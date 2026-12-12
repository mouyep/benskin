# Rapport d'anomalie ANO-16

## Identifiant et titre
**ANO-16 : Requêtes N+1 dans statistiques (performance admin)**

## Exigence violée
**EF-ADM-03** : Le calcul des statistiques effectue un nombre de lectures en base indépendant du nombre de courses.  
**ENF-PERF-02** : GET /api/admin/stats : p95 < 500 ms avec 10 000 courses payées en base.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt MongoDB ou Mémoire

## Étapes de reproduction
1. Créer 10 000 courses payées dans la base
2. Appeler `GET /api/admin/stats`
3. Mesurer le temps de réponse et le nombre de lectures DB

## Résultat attendu / obtenir

| Métrique | Attendu (EF-ADM-03 / ENF-PERF-02) | Obtenu (code) |
|----------|-----------------------------------|---------------|
| Temps réponse p95 | < 500 ms | **>> 500 ms** (croît avec le nombre de courses) |
| Lectures DB | Nombre fixe (indépendant) | **N+1** (croît avec le nombre de courses) |

**Oracle :** Le nombre de lectures base doit être indépendant du nombre de courses en stockage.

## Test qui le démontre
Fichier : `tests/api/stats.test.ts` — `GET /api/admin/stats — performance (ANO-16) > le nombre de lectures en base doit être indépendant du nombre de courses`
- Temps p95 < 500 ms ❌ (obtenu : plus lent avec plus de courses)
- Lectures DB indépendantes ❌ (obtenu : N+1)

Fichier : `tests/api/stats.test.ts` — `GET /api/admin/stats — performance (ANO-16) > vérification du nombre de lectures`
- Nombre de lectures dépendant du nombre de courses ❌ (obtenu)

## Sévérité et priorité
- **Sévérité :** Moyen (performance administrative, dégradation UX)
- **Priorité :** P2

## Technique qui l'a révélée
Benchmark temps de réponse `GET /api/admin/stats` avec nombres croissants de courses (10, 100, 1000, 10000) et comptage des lectures DB via le champ `lectures` du Depot

## Hypothèse de cause
Le fichier `src/services/services.ts` fonction `statistiques` itère sur toutes les courses payées et appelle `depot.chauffeur(c.chauffeurId!)` dans une boucle (requête N+1 pour N courses payées), au lieu de regrouper les données ou d'utiliser une agrégation MongoDB unique.
