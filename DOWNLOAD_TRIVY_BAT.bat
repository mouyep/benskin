@echo off
:: Download Trivy for Windows from GitHub
:: This will download the latest trivy Windows binary

set URL="https://github.com/aquasecurity/trivy/releases/download/v0.55.0/trivy_0.55.0_windows-64bit.zip"
set DEST=C:\tools\trivy.zip
set TARGET_DIR=C:\tools

echo.
echo ==========================================
echo Downloading Trivy for Windows...
echo ==========================================
echo.

:: Create tools directory if it doesn't exist
if not exist %TARGET_DIR% mkdir %TARGET_DIR%

:: Download trivy
powershell -Command "Invoke-WebRequest -Uri %URL% -OutFile %DEST%"

echo.
echo extracting...
echo.

:: Extract the zip
powershell -Command "Expand-Archive -Path %DEST% -DestinationPath %TARGET_DIR%"

:: Find trivy.exe and move it to the tools directory root
for /f "tokens=*" %%I in ('dir /b /s %TARGET_DIR%\trivy.exe') do (
    move "%%I" %TARGET_DIR%\trivy.exe
)

:: Clean up the zip file
del %DEST%

echo.
echo ==========================================
echo Trivy installation complete!
echo.
echo To verify: trivy --version
echo To analyze BendSkin Go project:
echo    cd /d "c:\Users\DELL\Documents\My husband\TP Fomekong\bendskin-go-G12\bendskin-go"
echo    trivy fs .
echo.
pause