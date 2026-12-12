# Rapport d'anomalie ANO-08

## Identifiant et titre
**ANO-08 : Mot de passe journalisé en clair lors de la connexion (violation loi n°2024/017)**

## Exigence violée
**ENF-CONF-01** : Loi n°2024/017 sur la protection des données personnelles : les journaux ne contiennent ni numéro de téléphone complet (format masqué +2376XXXXXX89), ni mot de passe, ni position GPS.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire) + journalisation (Depot.ts ligne 54)

## Étapes de reproduction
1. Appeler `POST /api/auth/connexion` avec téléphone +237677000001 et motDePasse motdepasse-demo
2. Vérifier le contenu du journal applicatif (via GET /api/test/journal)

## Résultat attendu / obtenir

| Contenu | Attendu (ENF-CONF-01) | Obtenu (code) |
|-------|----------------------|---------------|
| Journal connexion | Mot de passe masqué / absent | `motDePasse: "motdepasse-demo"` en clair |

**Exemple de journal contaminé :**
```
2026-12-12T13:44:08.744Z connexion {"id":"pas-1","telephone":"+237677000001","motDePasse":"motdepasse-demo"}
```

**Exemple de journal attendu :**
```
2026-12-12T13:44:08.744Z connexion {"id":"pas-1","telephone":"+23766XXXXXX89"}
```

**Oracle :** Les journaux ne doivent contenir ni mot de passe en clair ni téléphone complet selon la loi n°2024/017.

## Test qui le démontre
Fichier : `tests/api/auth.test.ts` — `POST /api/auth/connexion — conformité (ANO-08, ENF-CONF-01) > le journal ne doit pas contenir le mot de passe en clair`
- Journal contient `motdepasse-demo` ❌ (obtenu)

Fichier : `tests/api/auth.test.ts` — `POST /api/auth/connexion — conformité (ANO-08, ENF-CONF-01) > le mot de passe ne doit pas apparaître dans les logs`
- Journal ne contient pas `motdepasse-demo` ❌ (obtenu : il y apparaît)

## Sévérité et priorité
- **Sévérité :** Critique (violation de loi sur les données personnelles, amendes possibles)
- **Priorité :** P0

## Technique qui l'a révélée
Inspection du journal via `GET /api/test/journal` et analyse du champ `motDePasse` dans `src/services/services.ts` ligne 54 : `journaliser('connexion', { id, telephone, motDePasse })`

## Hypothèse de cause
Le fichier `src/services/services.ts` ligne 54 (`journaliser('connexion', { id, telephone, motDePasse })`) journalise le mot de passe en clair au lieu de le masquer (ex. via `masquerTelephone()` ou suppression du champ motDePasse avant journalisation).
