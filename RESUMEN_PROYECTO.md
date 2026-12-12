# Résumé du Projet BendSkin Go - INF563

## OBJECTIF
Vérifier et valider l'application BendSkin Go en trouvant et démontrant ses défauts par des tests automatisés (SANS les corriger).

## RÈGLES IMPORTANTES
1. **Le Cahier des Charges est la référence absolue** — le code peut avoir tort
2. **Tu dois trouver des défauts, pas les corriger**
3. **Chaque défaut doit être prouvé par un test automatisé**
4. **Ne pas réutiliser les tests d'un autre groupe**
5. **Tenir un journal d'usage de l'IA** (`docs/journal-ia.md`), à jour au fil du projet

## 9 LOTS DU PROJET

| Lot | Thème | Objectif Principal |
|-----|-------|-------------------|
| 1 | Analyse des risques | Lire CDC, construire matrice de risques |
| 2 | Tests unitaires domaine | Tester module tarification/validation |
| 3 | Tests d'API | Inscription, auth, estimation, attribution |
| 4 | Cycle de vie courses | Transitions d'états, annulation |
| 5 | Vérification calculs | Tarifs, commission, injection de fautes |
| 6 | Tests E2E bout en bout | Scénarios complets avec Playwright |
| 7 | Performance et charge | k6, p95, endurance 30 min |
| 8 | Sécurité conformité | ZAP, Semgrep, Trivy, npm audit |
| 9 | Modélisation TLA+ | Modèle formel + pipeline CI |

## OUTILS INSTALLÉS ✅
- **Node.js** v26.15.0 + npm v11.21.3
- **npm ci** : Toutes dépendances installées
- **ESLint** : Qualité code
- **Playwright** : Navigateurs installés pour E2E

## DOCUMENTS CRÉÉS
- `DEPENDANCES.md` : Instructions d'installation étape par étape (Windows)
- `GUIDE_ETUDIANT.md` : Guide complet du projet (courte version disponible)

## PROCHAINES ÉTAPES
1. Lire intégralement le Cahier des Charges
2. Exécuter `npm run dev` vérifier l'application
3. Lancer `npm test` voir tests existants
4. Commencer Étape 1.1 : annoter le CDC
3. Explorer code source et lister défauts suspects

**Rappel** : Tu dois trouver et prouver des défauts par des tests, pas corriger le code !