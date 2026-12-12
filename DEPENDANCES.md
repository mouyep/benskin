# Dépendances et outils nécessaires — Projet BendSkin Go (V&V INF563)

Ce fichier recense **toutes les bibliothèques, packages et outils** nécessaires pour réaliser le travail de vérification et validation de BendSkin Go, avec leurs instructions d'installation détaillées, étape par étape.

**Contexte :** Application Next.js 15 + TypeScript, tests avec Vitest, Playwright, Stryker, k6, TLA+, pipeline CI GitHub Actions.

**Chemin du projet (Windows) :** `c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go`

---

## 0. Prérequis : Installation de Node.js et npm

Node.js et npm sont nécessaires pour installer toutes les dépendances du projet. Ils ne sont pas encore installés sur cette machine.

### Installation de Node.js (Windows)

**Étape 1 :** Télécharger le programme d'installation Node.js LTS (version 22.x) depuis le site officiel :
- https://nodejs.org/ (choisir la version LTS, par exemple v22.x.x)

**Étape 2 :** Exécuter le fichier `.msi` téléchargé et suivre l'assistant d'installation :
- Accepter les termes de la licence
- Choisir les composants à installer (Node.js runtime, npm, ajouter au PATH)
- Laisser le chemin d'installation par défaut
- Terminer l'installation

**Étape 3 :** Vérifier l'installation (ouvrir un nouveau terminal PowerShell ou Invite de commandes) :

```powershell
node --version
npm --version
```

**Résultat attendu :** `node --version` affiche quelque chose comme `v22.x.x` et `npm --version` affiche un numéro de version (ex. `10.x.x`).

> **Note :** Si les commandes ne sont pas reconnues, redémarrer le terminal ou vérifier que `C:\Program Files\nodejs\` est dans la variable d'environnement PATH.

---

## 1. Dépendances déjà présentes dans `package.json`

Ces packages sont déjà déclarés dans `c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go\package.json`. Ils s'installent avec `npm ci`.

### 1.1 Dépendances de production (`dependencies`)

| Package | Version | Rôle dans le projet |
|---------|---------|---------------------|
| `next` | 15.5.29 | Framework React pour l'API REST et les pages web |
| `react` | 19.1.10 | Bibliothèque UI (pages web) |
| `react-dom` | 19.1.10 | Rendu React dans le DOM |
| `jose` | 5.10.0 | Gestion des JWT (signature, vérification HS256) |
| `mongodb` | 6.22.0 | Client MongoDB (pour les lots 4 et 7 avec base réelle) |

**Installation (étape par étape) :**

```powershell
# Étape 1 : Se placer dans le dossier du projet
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go

# Étape 2 : Installer toutes les dépendances npm (déclarées dans package.json)
npm ci

# Étape 3 : Vérifier l'installation
npm list --depth=0
```

Ces packages sont déjà dans `package.json` et `package-lock.json`. La commande `npm ci` les installe exactement aux versions verrouillées.

---

### 1.2 Dépendances de développement (`devDependencies`)

| Package | Version | Rôle dans le projet |
|---------|---------|---------------------|
| `vitest` | 3.2.7 | Framework de tests unitaires et d'API (équivalent JUnit) |
| `@vitest/coverage-v8` | 3.2.7 | Mesure de couverture de code (équivalent JaCoCo) |
| `@playwright/test` | 1.63.0 | Tests de bout en bout (E2E) avec navigateur |
| `@stryker-mutator/core` | 9.6.1 | Test de mutation (équivalent PIT) |
| `@stryker-mutator/vitest-runner` | 9.6.1 | Intégration Stryker + Vitest |
| `typescript` | 5.9.3 | Vérification statique des types (`tsc --noEmit`) |
| `@types/node` | 22.20.5 | Types TypeScript pour Node.js |
| `@types/react` | 19.3.0 | Types TypeScript pour React |
| `@types/react-dom` | 19.2.3 | Types TypeScript pour React DOM |

**Installation :** incluse dans `npm ci` (déjà dans `package.json`).

---

### 1.3 Installation des navigateurs Playwright (requis pour les tests E2E)

Playwright nécessite les binaires des navigateurs (Chromium, Firefox, WebKit) pour exécuter les tests E2E.

**Installation (étape par étape) :**

```powershell
# Se placer dans le dossier du projet
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go

# Installer les navigateurs Playwright
npx playwright install

# Vérifier l'installation
npx playwright --version
```

---

## 2. Outils et packages supplémentaires à installer

Les outils ci-dessous ne sont pas tous dans `package.json`. Ils sont requis par l'énoncé du projet (performance, sécurité, SAST, SCA, formel).

---

### 2.1 ESLint (linting du code TypeScript)

**Rôle :** Analyse statique du code, détection de problèmes de style et d'erreurs potentielles (équivalent SpotBugs/SonarQube de base). Requis par le script `npm run lint`.

**Installation (étape par étape) :**

```powershell
# Étape 1 : Se placer dans le dossier du projet
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go

# Étape 2 : Installer ESLint et les plugins TypeScript/Next.js
npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin eslint-config-next

# Étape 3 : Vérifier l'installation
npx eslint --version
```

**Fichier de configuration :** Créer `.eslintrc.json` à la racine du projet s'il est absent.

---

### 2.2 k6 (tests de performance et de charge)

**Rôle :** Tests de charge sur l'API (p95 < 300 ms pour `/api/estimations`, p95 < 500 ms pour `/api/admin/stats`, endurance 30 min). Requis par ENF-PERF-01 à 04.

**Installation (étape par étape) :**

k6 est un binaire autonome, ce n'est pas un package npm.

**Option A — Installation avec winget (Windows Package Manager) :**

```powershell
# Étape 1 : Installer k6 avec winget
winget install grafana.k6

# Étape 2 : Vérifier l'installation
k6 version
```

**Option B — Installation manuelle :**

```powershell
# Étape 1 : Télécharger le binaire k6 pour Windows depuis https://github.com/grafana/k6/releases
# Exemple : k6-v0.50.0-windows-amd64.zip

# Étape 2 : Extraire l'archive dans un dossier de votre choix (ex. C:\tools\k6\)

# Étape 3 : Ajouter le dossier contenant k6.exe au PATH système ou utilisateur

# Étape 4 : Vérifier l'installation
k6 version
```

**Utilisation dans le projet :**

```powershell
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go
k6 run tests\perf\estimation.k6.js
```

---

### 2.3 npm audit (analyse des vulnérabilités de dépendances)

**Rôle :** Vérifier que les dépendances n'ont pas de vulnérabilité critique ou élevée (ENF-SEC-04). Déjà inclus avec npm.

**Installation :** Aucune installation nécessaire, `npm audit` est intégré à npm.

**Utilisation :**

```powershell
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go
npm audit
npm audit --audit-level=critical   # Pour bloquer en CI sur les vulnérabilités critiques
```

---

### 2.4 Trivy (SCA - Software Composition Analysis)

**Rôle :** Analyse des vulnérabilités connues dans les dépendances et le système de fichiers. Complémentaire à `npm audit`.

**Installation (étape par étape) :**

**Option A — Installation avec winget :**

```powershell
# Étape 1 : Installer Trivy avec winget
winget install aquasecurity.trivy

# Étape 2 : Vérifier l'installation
trivy --version
```

**Option B — Installation manuelle :**

```powershell
# Étape 1 : Télécharger Trivy pour Windows depuis https://github.com/aquasecurity/trivy/releases
# Exemple : trivy_0.55.0_windows-64bit.zip

# Étape 2 : Extraire l'archive et déplacer trivy.exe dans un dossier du PATH (ex. C:\tools\trivy\)

# Étape 3 : Vérifier l'installation
trivy --version
```

**Analyser le projet :**

```powershell
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go

# Analyser les dépendances et le système de fichiers
trivy fs .

# Analyser uniquement les vulnérabilités critiques et élevées
trivy fs --severity CRITICAL,HIGH .
```

---

### 2.5 Semgrep (SAST - Static Application Security Testing)

**Rôle :** Détection de failles de sécurité dans le code source (injection, XSS, etc.).

**Installation (étape par étape) :**

**Option A — Installation avec pip (Python requis) :**

```powershell
# Étape 1 : Installer Semgrep avec pip
pip install semgrep

# Étape 2 : Vérifier l'installation
semgrep --version
```

**Option B — Installation manuelle (binaire) :**

```powershell
# Télécharger le binaire Semgrep pour Windows depuis https://github.com/semgrep/semgrep/releases
# Extraire et ajouter semgrep.exe au PATH
```

**Analyser le projet :**

```powershell
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go
semgrep --config auto src\
```

---

### 2.6 OWASP ZAP (tests de sécurité dynamique)

**Rôle :** Analyse de sécurité dynamique de l'application web (tests d'injection, XSS, authentification, etc.).

**Installation (étape par étape) :**

ZAP est une application Java autonome. Java doit être installé au préalable.

```powershell
# Étape 1 : Installer Java (prérequis)
# Télécharger et installer OpenJDK 17 ou plus depuis https://adoptium.net/
# Ou utiliser winget : winget install EclipseAdoptium.Temurin.17.JRE

# Étape 2 : Vérifier l'installation de Java
java -version

# Étape 3 : Télécharger OWASP ZAP depuis https://www.zaproxy.org/download/
# Choisir la version pour Windows (ex. ZAP_2.16.1_windows.zip)

# Étape 4 : Extraire l'archive dans un dossier de votre choix (ex. C:\tools\ZAP_2.16.1\)

# Étape 5 : Lancer ZAP (en mode daemon pour l'automatisation)
cd C:\tools\ZAP_2.16.1
.\zap.bat -daemon -port 8080
```

**Note :** ZAP peut aussi être utilisé en mode GUI pour l'analyse manuelle.

---

### 2.7 TLA+ Toolbox (modélisation formelle)

**Rôle :** Modéliser une partie critique du système (cycle de vie des courses, paiement) et vérifier avec le model checker TLC. Requis par le lot 9.

**Installation (étape par étape) :**

TLA+ nécessite Java.

```powershell
# Étape 1 : Vérifier que Java est installé
java -version

# Étape 2 : Télécharger la TLA+ Toolbox pour Windows
# Se rendre sur https://github.com/tlaplus/tlaplus/releases
# Télécharger l'archive Windows (ex: tla-toolbox-1.8.0-win32.win32.x86_64.zip)

# Étape 3 : Extraire l'archive
# Ex. dans C:\tools\tla-toolbox-\

# Étape 4 : Lancer la Toolbox
cd C:\tools\tla-toolbox-*
.\bin\TLAToolbox.bat

# Étape 5 : Pour le model checker en ligne de commande (TLC)
# Le binaire TLC est inclus dans le répertoire lib/
java -cp lib\tla2tools.jar tlc2.TLC docs\tla+\bendskin_course.tla
```

**Alternative légère (juste le model checker TLC) :**

```powershell
# Télécharger tla2tools.jar depuis https://github.com/tlaplus/tlaplus/releases
# Créer le dossier d'outils
mkdir c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\tools\tla

# Copier tla2tools.jar dans ce dossier
# Puis exécuter :
java -cp c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\tools\tla\tla2tools.jar tlc2.TLC docs\tla+\bendskin_course.tla
```

---

### 2.8 Docker et Docker Compose (optionnel, pour MongoDB)

**Rôle :** Lancer MongoDB 7 pour les lots 4 et 7 (tests avec base de données réelle).

**Installation (étape par étape) :**

```powershell
# Étape 1 : Installer Docker Desktop pour Windows
# Télécharger depuis https://www.docker.com/products/docker-desktop/
# Suivre l'assistant d'installation et redémarrer si nécessaire

# Étape 2 : Vérifier l'installation
docker --version
docker compose version

# Étape 3 : Dans le projet, lancer l'application avec MongoDB
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go
docker compose up --build
```

> **Note :** Docker est optionnel. L'application fonctionne sans base de données (dépôt en mémoire) pour la plupart des lots. MongoDB est nécessaire uniquement pour les lots 4 et 7.

---

## 3. Récapitulatif des commandes d'installation complètes

Voici la séquence complète pour préparer l'environnement de travail sous Windows :

```powershell
# ============================================================
# 0. Installer Node.js (si pas déjà installé)
# ============================================================
# Télécharger et installer depuis https://nodejs.org/ (version LTS v22.x)
# Puis vérifier :
node --version
npm --version

# ============================================================
# 1. Se placer dans le dossier du projet
# ============================================================
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go

# ============================================================
# 2. Installer les dépendances npm (déjà dans package.json)
# ============================================================
npm ci

# ============================================================
# 3. Installer les navigateurs Playwright (pour les tests E2E)
# ============================================================
npx playwright install

# ============================================================
# 4. Installer ESLint et plugins TypeScript
# ============================================================
npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin eslint-config-next

# ============================================================
# 5. Installer k6 (performance)
# ============================================================
# Via winget :
winget install grafana.k6
# Ou installation manuelle depuis https://github.com/grafana/k6/releases

# ============================================================
# 6. Installer Trivy (SCA)
# ============================================================
# Via winget :
winget install aquasecurity.trivy
# Ou installation manuelle depuis https://github.com/aquasecurity/trivy/releases

# ============================================================
# 7. Installer Semgrep (SAST)
# ============================================================
pip install semgrep

# ============================================================
# 8. Installer Java + ZAP (sécurité dynamique) — optionnel
# ============================================================
# Installer Java (OpenJDK 17+) puis télécharger ZAP depuis https://www.zaproxy.org/download/

# ============================================================
# 9. Installer TLA+ Toolbox (modélisation formelle) — optionnel
# ============================================================
# Télécharger depuis https://github.com/tlaplus/tlaplus/releases

# ============================================================
# 10. Vérifications finales
# ============================================================
npm test               # Tests unitaires et d'API
npm run typecheck      # Vérification TypeScript
npm run lint           # Linting ESLint
k6 version             # Vérifier k6
trivy --version        # Vérifier Trivy
semgrep --version      # Vérifier Semgrep
```

---

## 4. Vérification que tout fonctionne

Après installation, exécuter ces commandes pour valider l'environnement :

| Commande | Rôle | Résultat attendu |
|----------|------|------------------|
| `npm ci` | Installer dépendances npm | Aucune erreur |
| `npm run typecheck` | Vérifier TypeScript | Aucune erreur de type |
| `npm run lint` | Linting du code | Aucune erreur ou avertissement bloquant |
| `npm test` | Lancer tous les tests Vitest | Tous les tests passent |
| `npx playwright --version` | Vérifier Playwright | Version affichée |
| `k6 version` | Vérifier k6 | Version affichée |
| `trivy --version` | Vérifier Trivy | Version affichée |
| `semgrep --version` | Vérifier Semgrep | Version affichée |

---

## 5. Note sur les versions

Les versions indiquées sont celles utilisées au moment de la rédaction. Si une version n'est plus disponible, utiliser la dernière version stable compatible. Les versions npm dans `package.json` doivent être respectées telles quelles pour garantir la reproductibilité (verrouillage via `package-lock.json`).

---

*Document généré par l'agent IA — à conserver dans le dépôt du projet.*