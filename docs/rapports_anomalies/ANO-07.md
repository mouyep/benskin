# Rapport d'anomalie ANO-07

## Identifiant et titre
**ANO-07 : Injection XSS stockée via les commentaires des chauffeurs (dangerouslySetInnerHTML)**

## Exigence violée
**EF-NOT-03** : Les commentaires sont affichés sur la page publique du chauffeur/chauffeurs/:id comme du texte : aucun contenu saisi par un utilisateur n'est interprété comme du HTML ou du script.  
**ENF-SEC-03** : Aucune donnée saisie n'est réinterprétée comme du code (HTML, script) à l'affichage.

## Environnement
- Version : Code source fourni (bendskin-go v1.0)
- Commit : HEAD du dépôt
- Mode : Dépôt en mémoire (DepotMemoire) + affichage Next.js

## Étapes de reproduction
1. Se connecter en tant que passager (+237677000001 / motdepasse-demo)
2. Créer une course et la payer
3. Ajouter un commentaire contenant du code HTML/JS dans le champ commentaire
4. Aller sur la page du chauffeur (/chauffeurs/chf-1)
5. Vérifier l'affichage du commentaire

## Résultat attendu / obtenir

| Champ commentaire | Attendu (CDC/ENF-SEC-03) | Obtenu (code) |
|-------------------|-------------------------|---------------|
| "Bon service" | Texte affiché en noir | Texte affiché en noir |
| "<script>alert('XSS')</script>" | Texte affiché en gris, balises non interprétées | **Balises interprétées → XSS stocké** |

**Oracle :** Les commentaires doivent être affichés comme du texte brut, jamais interprétés comme du HTML ou du script (EF-NOT-03 / ENF-SEC-03).

## Test qui le démontre
Fichier : `tests/e2e/parcours.spec.ts` — `test 'notation avec XSS stocké (ANO-07, ENF-SEC-03)'`
- Commentaire `<script>alert("XSS")</script>` → le script s'exécute dans la page publique du chauffeur

Fichier : `tests/unit/validation.test.ts` — `validation — position (EF-CHF-08)` (test de l'injection dans le rendu)

## Sévérité et priorité
- **Sévérité :** Critique (sécurité XSS stocké, vulnérabilitéOWASP A03)
- **Priorité :** P0

## Technique qui l'a révélée
Test d'injection XSS via `dangerouslySetInnerHTML={{ __html: a.commentaire }}` dans `src/app/chauffeurs/[id]/Commentaires.tsx` ligne 11

## Hypothèse de cause
Le fichier `src/app/chauffeurs/[id]/Commentaires.tsx` ligne 11 utilise `dangerouslySetInnerHTML={{ __html: a.commentaire }}` sans assainissement préalable (ex. DOMPurify) pour nettoyer le contenu avant affichage.
