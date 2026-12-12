# Trivy Installation Guide for Windows

## Option 1: winget (Recommended)

If winget is available on your system:

```powershell
winget install aquasecurity.trivy --accept-package-agreements --accept-source-agreements
```

**Verified:** k6 was installed this way successfully (v2.4.0). If winget is not recognized in your current PowerShell session, open a new PowerShell window and try again.

---

## Option 2: Manual Installation (Binary)

1. **Download trivy for Windows:**
   - Visit: https://github.com/aquasecurity/trivy/releases
   - Download: `trivy_0.55.0_windows-64bit.zip` (or latest version)

2. **Extract the archive:**
   - Right-click the downloaded `.zip` file → "Extract All"
   - Or via PowerShell:
     ```powershell
     Expand-Archive trivy_0.55.0_windows-64bit.zip -DestinationPath C:\tmp
     ```

3. **Move trivy.exe to a PATH directory:**
   ```powershell
   # Option A: Add to C:\tools\
   mkdir C:\tools
   Move-Item C:\tmp\trivy.exe C:\tools\trivy.exe

   # Option B: Add to user PATH
   $env:PATH += ";C:\tools"
   # Or permanently:
   setx PATH "%PATH%;C:\tools"
   ```

4. **Verify installation:**
   ```powershell
   trivy --version
   ```

5. **Analyze the BendSkin Go project:**
   ```powershell
   cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go
   trivy fs .
   trivy fs --severity CRITICAL,HIGH .
   ```

---

## Option 3: Using Existing Python Environment (Not Recommended)

Trivy is primarily a Go binary, not a Python package. The `pip install trivy` command may not work if:
- Your Python version doesn't have a compatible wheel
- Network restrictions prevent downloading the package

**If you still want to try pip:**
```powershell
python -m pip install trivy
```
*(May fail if no compatible wheel is available, as experienced in this environment)*

---

## DEPENDANCES.md Reference

The complete installation instructions are in `DEPENDANCES.md` Section 2.4:

> **Option A — Installation with winget:**
> ```powershell
> winget install aquasecurity.trivy
> 
> # Verify
> trivy --version
> ```
>
> **Option B — Installation manuelle :**
> ```powershell
> # Télécharger Trivy pour Windows depuis https://github.com/aquasecurity/trivy/releases
> # Extraire l'archive et déplacer trivy.exe dans un dossier du PATH (ex. C:\tools\trivy)
> 
> # Vérifier l'installation
> trivy --version
> ```

---

## Current Environment Status

- **k6**: ✅ Installed via winget (v2.4.0), works after PATH fix
- **semgrep**: ✅ Already installed (v1.189.0 via Python pip)
- **trivy**: ℹ️ Installation procedure documented in DEPENDANCES.md
  - Try `winget install aquasecurity.trivy` in a new PowerShell session
  - Or manual download from GitHub releases
- **Trivy not available via pip** in this Python environment (no compatible wheel)

---

## For LOT 8 (Sécurité et conformité)

Once trivy is installed, you can run:

```powershell
cd c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go
trivy fs .                                    # Full analysis
trivy fs --severity CRITICAL,HIGH .          # Critical/high only
```

This checks for vulnerabilities in npm dependencies and the filesystem, as required by ENF-SEC-04.