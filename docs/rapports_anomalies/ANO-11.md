# Rapport d'anomalie ANO-11

## Identifiant et titre
**ANO-11 : Secret JWT en dur dans le code source (ENF-SEC-02)**

## Exigence violée
**ENF-SEC-02** : Le secret de signature des jetons n'est jamais écrit dans le code ; il provient de l'environnement.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire)

## Étapes de reproduction
1. Chercher la définition de la fonction `secret()` dans `src/infra/auth.ts`
2. Vérifier la valeur de retour

## Résultat attendu / obtenir

| Élément | Attendu (ENF-SEC-02) | Obtenu (code) |
|---------|---------------------|---------------|
| Valeur de `secret()` | Provient de `process.env.JWT_SECRET` | Chaîne en dur `'bendskin'` |

**Exemple de code incriminé :**
```typescript
function secret(): Uint8Array {
  return new TextEncoder().encode('bendskin');
}
```

**Oracle :** Le secret de signature JWT doit être fourni par une variable d'environnement `JWT_SECRET`, jamais codé en dur.

## Test qui le démontre
Fichier : `tests/api/auth.test.ts` — `POST /api/auth/connexion — expiration du jeton (ANO-10, EF-AUT-04) > le secret JWT doit provenir de l'environnement`
- `secret()` retourne `'bendskin'` ❌ (obtenu)

Fichier : `tests/unit/auth.test.ts` — `auth — secret JWT (ENF-SEC-02, ANO-11)`
- `secret` n'est pas `'bendskin'` ❌ (obtenu : il l'est)

## Sévérité et priorité
- **Sévérité :** Critique (secret codé en dur, attaque par récupération de la clé privée)
- **Priorité :** P0

## Technique qui l'a révélée
Inspection statique du fichier `src/infra/auth.ts` et comparaison avec la bonne pratique (variables d'environnement)

## Hypothèse de cause
Le fichier `src/infra/auth.ts` définit `secret()` qui retourne la chaîne en dur `'bendskin'` au lieu de lire `process.env.JWT_SECRET` avec une valeur par défaut de secours.
