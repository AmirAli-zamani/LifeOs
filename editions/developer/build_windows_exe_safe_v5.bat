@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"
title LifeOS Vault v1.2.1 - Clean First Run Build

set "PROJECT_ROOT=%CD%"
set "APP_SOURCE=%PROJECT_ROOT%\lifeos_windows_desktop.py"
set "ICON_SOURCE=%PROJECT_ROOT%\lifeos_vault.ico"
set "UI_SOURCE=%PROJECT_ROOT%\ui_bundle.html"
set "RELEASE_ROOT=%PROJECT_ROOT%\release_v1_2_1"
set "DIST_ROOT=%RELEASE_ROOT%\dist"
set "WORK_ROOT=%RELEASE_ROOT%\build"
set "SPEC_ROOT=%RELEASE_ROOT%\spec"
set "HASH_MANIFEST=%PROJECT_ROOT%\recovery\LifeOS_v1_2_1_App.jsx.sha256"

 echo ============================================================
echo LifeOS Vault v1.2.1 - CLEAN FIRST-RUN RELEASE BUILD
echo Existing v1.1 and v1.2 releases will not be overwritten.
echo ============================================================

where python >nul 2>nul
if errorlevel 1 (echo [ERROR] Python not found.& pause& exit /b 1)
where npm >nul 2>nul
if errorlevel 1 (echo [ERROR] npm not found.& pause& exit /b 1)

for %%F in ("src\App.jsx" "src\main.jsx" "src\index.css" "index.html" "package.json" "package-lock.json" "vite.config.js" "lifeos_windows_desktop.py" "lifeos_vault.ico" "installer_setup_release_v1_2_1.iss" "%HASH_MANIFEST%") do (
    if not exist "%%~F" (echo [ERROR] Required file missing: %%~F& pause& exit /b 1)
)

if exist "%RELEASE_ROOT%" (
    echo [ERROR] %RELEASE_ROOT% already exists. Rename/archive it before rebuilding.
    pause
    exit /b 1
)

findstr /C:"LifeOS_Vault_Installed_v1_2_1" "%APP_SOURCE%" >nul
if errorlevel 1 (echo [ERROR] Installed-profile isolation patch is missing from Python source.& pause& exit /b 1)
findstr /C:"LifeOS_Vault_Portable_v1_2_1" "%APP_SOURCE%" >nul
if errorlevel 1 (echo [ERROR] Portable-profile isolation patch is missing from Python source.& pause& exit /b 1)

echo [1/8] Verifying clean-start App.jsx hash manifest...
powershell -NoProfile -Command "$line=Get-Content -LiteralPath 'recovery\LifeOS_v1_2_1_App.jsx.sha256' -TotalCount 1; $expected=($line -split '\s+')[0].ToUpper(); $actual=(Get-FileHash -LiteralPath 'src\App.jsx' -Algorithm SHA256).Hash.ToUpper(); if ($expected -ne $actual) { Write-Error ('App.jsx changed after patch. Expected '+$expected+' Actual '+$actual); exit 1 }"
if errorlevel 1 (echo [ERROR] App.jsx checksum verification failed.& pause& exit /b 1)

echo [2/8] Checking Python syntax...
python -m py_compile "%APP_SOURCE%"
if errorlevel 1 (echo [ERROR] Python syntax check failed.& pause& exit /b 1)

echo [3/8] Checking Python dependencies...
python -c "import PySide6, PyInstaller, psutil, openpyxl; from PySide6.QtWebEngineWidgets import QWebEngineView; print('Python dependencies OK')"
if errorlevel 1 (echo [ERROR] Python dependency check failed.& pause& exit /b 1)

echo [4/8] Installing locked Node dependencies...
call npm ci
if errorlevel 1 (echo [ERROR] npm ci failed.& pause& exit /b 1)

echo [5/8] Building React UI...
call npm run build
if errorlevel 1 (echo [ERROR] Vite build failed.& pause& exit /b 1)
if not exist "%PROJECT_ROOT%\dist_ui\index.html" (echo [ERROR] dist_ui\index.html missing.& pause& exit /b 1)
copy /Y "%PROJECT_ROOT%\dist_ui\index.html" "%UI_SOURCE%" >nul
if errorlevel 1 (echo [ERROR] ui_bundle.html copy failed.& pause& exit /b 1)
if not exist "%UI_SOURCE%" (echo [ERROR] ui_bundle.html missing.& pause& exit /b 1)
for %%F in ("%UI_SOURCE%") do echo [OK] UI bundle: %%~zF bytes

mkdir "%DIST_ROOT%" 2>nul
mkdir "%WORK_ROOT%" 2>nul
mkdir "%SPEC_ROOT%" 2>nul

echo [6/8] Building Portable EXE...
python -m PyInstaller --noconfirm --clean --windowed --onefile ^
  --name "LifeOS_Vault_Portable" ^
  --icon "%ICON_SOURCE%" ^
  --add-data "%ICON_SOURCE%;." ^
  --add-data "%UI_SOURCE%;." ^
  --distpath "%DIST_ROOT%" ^
  --workpath "%WORK_ROOT%\portable" ^
  --specpath "%SPEC_ROOT%" ^
  "%APP_SOURCE%"
if errorlevel 1 (echo [ERROR] Portable EXE build failed.& pause& exit /b 1)
if not exist "%DIST_ROOT%\LifeOS_Vault_Portable.exe" (echo [ERROR] Portable EXE output missing.& pause& exit /b 1)

echo [7/8] Building onedir application...
python -m PyInstaller --noconfirm --clean --windowed --onedir ^
  --name "LifeOS_Vault" ^
  --icon "%ICON_SOURCE%" ^
  --add-data "%ICON_SOURCE%;." ^
  --add-data "%UI_SOURCE%;." ^
  --distpath "%DIST_ROOT%" ^
  --workpath "%WORK_ROOT%\onedir" ^
  --specpath "%SPEC_ROOT%" ^
  "%APP_SOURCE%"
if errorlevel 1 (echo [ERROR] Onedir build failed.& pause& exit /b 1)
if not exist "%DIST_ROOT%\LifeOS_Vault\LifeOS_Vault.exe" (echo [ERROR] Onedir EXE output missing.& pause& exit /b 1)

echo [8/8] Building clean-start Inno Setup installer...
set "ISCC="
if exist "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" set "ISCC=C:\Program Files (x86)\Inno Setup 6\ISCC.exe"
if exist "C:\Program Files\Inno Setup 6\ISCC.exe" set "ISCC=C:\Program Files\Inno Setup 6\ISCC.exe"
if not defined ISCC (echo [ERROR] Inno Setup 6 was not found. Portable and onedir builds exist; Setup is not built.& pause& exit /b 1)
"%ISCC%" "%PROJECT_ROOT%\installer_setup_release_v1_2_1.iss"
if errorlevel 1 (echo [ERROR] Installer compilation failed.& pause& exit /b 1)
if not exist "%DIST_ROOT%\LifeOS_Vault_Setup.exe" (echo [ERROR] Setup output missing.& pause& exit /b 1)

echo.
echo [SUCCESS] LifeOS Vault v1.2.1 clean-start build completed.
echo Portable: %DIST_ROOT%\LifeOS_Vault_Portable.exe
echo App folder: %DIST_ROOT%\LifeOS_Vault\
echo Installer: %DIST_ROOT%\LifeOS_Vault_Setup.exe
echo Setup profile: %%LOCALAPPDATA%%\LifeOS_Vault_Installed_v1_2_1
echo Portable profile: %%LOCALAPPDATA%%\LifeOS_Vault_Portable_v1_2_1
echo Development profile: %%LOCALAPPDATA%%\LifeOS_Vault
echo Previous user data folders were not deleted or modified.
echo.
pause
exit /b 0
