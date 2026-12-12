Voici le guide complet en format Markdown. Comme le fichier est conséquent, je vous recommande de copier le contenu ci-dessous et de l'enregistrer dans un fichier nommé guide.md à la racine de votre projet :

c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\guide.md


# Guide Tutoriel Chronologique du TP BendSkin Go

> **But :** Ce guide pas à pas vous permet d'installer tous les outils nécessaires, de configurer l’environnement et d’exécuter les différentes vérifications attendues pour le TP (V&V INF563). Suivez les étapes dans l’ordre.

---

## 0. Prérequis : Installation de Node.js (Windows)

Sans Node.js, aucune dépendance npm ne pourra être installée.

1. Télécharger la version **LTS** de Node.js depuis le site officiel :  
   🔗 **[https://nodejs.org/](https://nodejs.org/)** (choisir la version LTS, ex. v22.x.x)  
2. Exécuter le fichier `.msi` téléchargé et suivre l’assistant :  
   - Accepter les termes de la licence  
   - Laisser le chemin d’installation par défaut (inclut npm et ajoute Node au PATH)  
   - Terminer l’installation  
3. Ouvrir un **nouveau** terminal PowerShell et vérifier :  

```powershell
node --version
npm --version
Résultat attendu : node --version affiche v22.x.x et npm --version affiche un numéro (ex. 10.x.x).
Si les commandes ne sont pas reconnues, redémarrer le terminal ou vérifier que C:\Program Files\nodejs\ est dans la variable d’environnement PATH.
1. Se placer dans le dossier du projet
Toutes les commandes ci‑après s’exécutent depuis la racine du projet BendSkin Go.


cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'
Note : utilisez des guillemets autour du chemin si celui‑ci contient des espaces.

2. Installer les dépendances npm (déjà déclarées dans package.json)
Le fichier package.json répertorie toutes les bibliothèques nécessaires. La commande npm ci installe les versions verrouillées.


npm ci
Vérifier l’installation :


npm list --depth=0
3. Installer les navigateurs Playwright (requis pour les tests E2E)
Playwright a besoin binaires des navigateurs (Chromium, Firefox, WebKit).


npx playwright install
Vérifier :


npx playwright --version
4. Installer ESLint et les plugins TypeScript/Next.js
ESLint analyse statiquement le code pour détecter les problèmes de style et d’erreurs potentielles.


npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin eslint-config-next
Créer un fichier de configuration .eslintrc.json à la racine du projet s’il est absent (contenu minimal) :


{
  "env": { "node": true, "es2021": true },
  "extends": "eslint-config-next",
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "rules": { "semi": ["error", "never"], "quotes": ["error", "double"] }
}
Vérifier l’installation :


npx eslint --version
5. Installer k6 (tests de performance et de charge)
k6 est un binaire autonome utilisé pour les tests de charge (ENF-PERF-01 à 04). Deux options s’offrent à vous.

Option A — Installation avec winget (recommandé)

winget install grafana.k6
Vérifier :


k6 version
Option B — Installation manuelle
Télécharger le binaire k6 pour Windows depuis : https://github.com/grafana/k6/releases (ex. k6-v0.50.0-windows-amd64.zip).
Extraire l’archive dans un dossier de votre choix (ex. C:\tools\k6).
Ajouter le dossier contenant k6.exe au PATH système ou utilisateur :

$env:PATH += ";C:\tools"
Vérifier :

k6 version
Utilisation dans le projet : exécuter le scénario de performance


cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'
k6 run tests\perf\estimation.k6.js
6. Installer Trivy (SCA – Analyse de composition logicielle)
Trivy détecte les vulnérabilités connues dans les dépendances et le système de fichiers (ENF-SEC-04). Deux options d’installation.

Option A — Installation avec winget

winget install aquasecurity.trivy
Vérifier :


trivy --version
Option B — Installation manuelle
Télécharger Trivy pour Windows depuis : https://github.com/aquasecurity/trivy/releases (ex. trivy_0.55.0_windows-64bit.zip).
Extraire l’archive et déplacer trivy.exe dans un dossier du PATH (ex. C:\tools\trivy).
Vérifier :

trivy --version
Analyser le projet :


cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'

# Analyse complet des dépendances et du système de fichiers
trivy fs .

# Analyse uniquement les vulnérabilités critiques et élevées
trivy fs --severity CRITICAL,HIGH .
7. Installer Semgrep (SAST – Static Application Security Testing)
Semgrep repère les failles de sécurité dans le code source (injection, XSS, etc.).

Option A — Installation avec pip (Python requis)

pip install semgrep
Vérifier :


semgrep --version
Option B — Installation manuelle (binaire)
Télécharger le binaire Semgrep pour Windows depuis : https://github.com/semgrep/semgrep/releases.
Extraire et ajouter semgrep.exe au PATH.
Analyser le projet :


cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'
semgrep --config auto src\
8. (Optionnel) Installer Java + OWASP ZAP (tests de sécurité dynamique)
ZAP est une application Java autonome permettant des tests d’injection, XSS, authentification, etc.

Installer Java (OpenJDK 17 ou plus) depuis : https://adoptium.net/ ou via winget :

winget install EclipseAdoptium.Temurin.17.JRE
Vérifier :


java -version
Télécharger OWASP ZAP depuis : https://www.zaproxy.org/download/ (choisir la version Windows, ex. ZAP_2.16.1_windows.zip).
Extraire l’archive dans un dossier de votre choix (ex. C:\tools\ZAP_2.16.1).
Lancer ZAP en mode daemon pour l’automatisation :

cd C:\tools\ZAP_2.16.1
.\zap.bat -daemon -port 8080
Note : ZAP peut aussi être utilisé en mode GUI pour l’analyse manuelle.

9. (Optionnel) Installer TLA+ Toolbox (modélisation formelle)
Requis par le Lot 9 pour la modélisation formelle et le model checker TLC.

Vérifier que Java est installé (java -version).
Télécharger la TLA+ Toolbox pour Windows depuis : https://github.com/tlaplus/tlaplus/releases (ex. tla-toolbox-1.8.0-win32.win32.x86_64.zip).
Extraire l’archive (ex. dans C:\tools\tla-toolbox-1.8.0).
Lancer la Toolbox :

cd C:\tools\tla-toolbox-1.8.0
.\bin\TLAToolbox.bat
Model checker en ligne de commande (TLC) :


java -cp C:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\tools\tla\tla2tools.jar tlc2.TLC docs\tla+\bendskin_course.tla
10. Vérifier que tout fonctionne
Après chaque installation, exécutez les commandes de validation suivantes :

Commande	Rôle	Résultat attendu
npm ci	Installer dépendances npm	Aucune erreur
npm run typecheck	Vérifier TypeScript	Aucune erreur de type
npm run lint	Linting ESLint	Aucune erreur ou avertissement bloquant
npm test	Lancer tous les tests Vitest	Tous les tests passent
npx playwright --version	Vérifier Playwright	Version affichée
k6 version	Vérifier k6	Version affichée
trivy --version	Vérifier Trivy	Version affichée
semgrep --version	Vérifier Semgrep	Version affichée
11. Lancer les tests unitaires et d'API (npm test)

cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'
npm test
Cette commande exécute les tests Vitest (unitaires et API) ainsi que les tests Playwright (E2E) si les navigateurs sont installés.

12. Lancer le typecheck TypeScript (npm run typecheck)

npm run typecheck
Effectue tsc --noEmit pour vérifier la cohérence des types.

13. Lancer le linting ESLint (npm run lint)

npm run lint
Parcourt le code avec ESLint et affiche les problèmes de style ou de qualité.

14. Lancer les tests de charge avec k6

cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'
k6 run tests\perf\estimation.k6.js
Le script estimation.k6.js exécute des scénarios de charge sur l'API et vérifie que les seuils de performance sont respectés (p. ex. p95 < 300 ms pour /api/estimations).

15. Lancer l'analyse de sécurité avec Trivy

cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'

# Analyse complet
trivy fs .

# Analyse uniquement CRITICAL et HIGH
trivy fs --severity CRITICAL,HIGH .
Cette étape vérifie les vulnérabilités connues dans les dépendances npm et le système de fichiers.

16. Lancer l'analyse statique avec Semgrep

cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'
semgrep --config auto src\
Semgrep repère les patterns de sécurité dans le code source (injections, XSS, utilisation de bibliothèques dangereuses, etc.).

17. (Optionnel) Lancer Docker Compose avec MongoDB
Si vous avez installé Docker Desktop, vous pouvez démarrer MongoDB pour les lots 4 et 7 qui utilisent une base de données réelle.


cd 'c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go'
docker compose up --build
Note : Docker est optionnel. L'application fonctionne sans base de données (mémoire) pour la plupart des lots. MongoDB n'est nécessaire que pour les lots 4 et 7.

18. Références et liens utiles
Outil	Site / Téléléchargement
Node.js	https://nodejs.org/
k6	https://github.com/grafana/k6/releases
Trivy	https://github.com/aquasecurity/trivy/releases
Semgrep	https://github.com/semgrep/semgrep/releases
Playwright	https://playwright.dev/docs/test-installation
ESLint	https://eslint.org/docs/
OWASP ZAP	https://www.zaproxy.org/download/
TLA+ Toolbox	https://github.com/tlaplus/tlaplus/releases
Docker Desktop	https://www.docker.com/products/docker-desktop/
Remarques finales
Respectez les versions indiquées dans package.json (verrouillage via package-lock.json) pour garantir la reproductibilité.
Certaines étapes (ZAP, TLA+ Toolbox, Docker) sont optionnelles et dépendent du lot spécifique du TP.
En cas de problème, reportez-vous aux messages d’erreur spécifiques et vérifiez que chaque outil est bien ajouté au PATH système/utilisateur.
Conservez ce guide.md dans le dépôt du projet pour référence future.
Document généré le 12 décembre 2026 – à conserver dans le repository du projet.