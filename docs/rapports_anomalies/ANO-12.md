# Rapport d'anomalie ANO-12

## Identifiant et titre
**ANO-12 : Absence de contrôle d'accès côté serveur sur GET /api/courses/:id**

## Exigence violée
**EF-CYC-02** : GET /api/courses/:id : accessible au passager de la course, au chauffeur assigné et à l'administrateur ; 403 pour tout autre utilisateur ; 404 si la course n'existe pas.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire) + API Routes Next.js

## Étapes de reproduction
1. Se connecter en tant que passager (différent du créateur de la course)
2. Créer une course
3. Appeler `GET /api/courses/:id` avec le jeton du passager non-créateur
4. Vérifier le statut de réponse

## Résultat attendu / obtenir

| Requête | Attendu (EF-CYC-02) | Obtenu (code) |
|---------|---------------------|---------------|
| GET /api/courses/:id (passager non-créateur) | 403 Forbidden | **200 OK** (contenu affiché) |

**Oracle :** Tout utilisateur authentifié peut lire n'importe quelle course, indépendamment de son rôle ou propriété.

## Test qui le démontre
Fichier : `tests/api/course.test.ts` — `GET /api/courses/:id — controle daccès (ANO-12, EF-CYC-02) > un passager ne peut pas lire la course dun autre passager`
- Statut attendu : 403 ❌ (obtenu : 200)

## Sévérité et priorité
- **Sévérité :** Critique (tout le monde peut lire n'importe quelle course, violation de confidentialité)
- **Priorité :** P0

## Technique qui l'a révélée
Test d'API `GET /api/courses/:id` avec différents jetons (passager1 vs passager2)

## Hypothèse de cause
Le fichier `src/services/services.ts` fonction `lireCourse` n'utilise pas le paramètre `s` (session/rôle) pour vérifier les droits d'accès, contrairement à `exigerPassager` et `exigerChauffeur` qui vérifient correctement les rôles.
