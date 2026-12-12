# Rapport d'anomalie ANO-10

## Identifiant et titre
**ANO-10 : JWT émis sans expiration (valeur par défaut 2 heures exigée)**

## Exigence violée
**EF-AUT-04** : Le jeton expire 2 heures après son émission.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)

## Étapes de reproduction
1. Appeler `POST /api/auth/connexion` avec identifiants valides
2. Décoder le token JWT et vérifier la présence et la valeur du champ `exp`

## Résultat attendu / obtenir

| Élément | Attendu (EF-AUT-04) | Obtenu (code) |
|---------|---------------------|---------------|
| Champ `exp` dans le JWT | Doit être présent (timestamp + 2h) | Absent (token sans expiration) |

**Démonstration :**
- Token émis : `{ id: 'u-1', role: 'passager', nom: 'Test' }` sans `.setExpirationTime()`
- Décodage du token : pas de champ `exp`, le token n'expire jamais

**Oracle :** Le JWT doit comporter un champ `exp` (expiration time) valide pour 2 heures après l'émission.

## Test qui le démontre
Fichier : `tests/api/auth.test.ts` — `POST /api/auth/connexion — expiration du jeton (ANO-10, EF-AUT-04) > le JWT doit expirer après 2 heures`
- `payload.exp` est `undefined` ❌ (obtenu)

## Sévérité et priorité
- **Sévérité :** Élevé (absence d'expiration du jeton, sécurité authentification affaiblie)
- **Priorité :** P1

## Technique qui l'a révélée
Décodage JWT (extraction du payload via `base64url_decode`) et vérification du champ `exp`

## Hypothèse de cause
Le fichier `src/infra/auth.ts` fonction `emettreJeton` n'inclut pas `.setExpirationTime()` lors de la création du JWT, contrairement à la spécification JWT standard qui recommande vivement l'ajout d'une date d'expiration.
