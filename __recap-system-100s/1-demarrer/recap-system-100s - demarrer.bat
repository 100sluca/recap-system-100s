@echo off
setlocal
title recap-system-100s - point sur le plugin

rem Fait le point sur recap-system-100s, en lecture seule : les prerequis de la machine,
rem puis l'etat des 5 pieces du recap de ce depot. Rien n'est installe ni modifie.
rem Le plugin lui-meme ne se lance pas : il s'installe dans Claude Code (voir la fiche).
rem Fichier volontairement sans accents : cmd.exe ne lit pas l'UTF-8 par defaut.

set "DEPOT=%~dp0..\.."
set "SKILL=%DEPOT%\plugin\skills\recap-system-100s"

if not exist "%SKILL%\etat.mjs" (
    echo [ERREUR] Depot introuvable ou incomplet : %DEPOT%
    pause
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
    echo [ERREUR] Node.js absent : installer Node 20 ou plus ^(https://nodejs.org^).
    pause
    exit /b 1
)

where git >nul 2>&1
if errorlevel 1 (
    echo [ERREUR] git absent.
    pause
    exit /b 1
)

echo.
echo  recap-system-100s - prerequis de la machine
echo.
node "%SKILL%\prerequis.mjs"

echo.
echo  recap-system-100s - etat du recap de ce depot
echo.
node "%SKILL%\etat.mjs" "%DEPOT%"

echo.
echo  Installer le plugin : /plugin marketplace add 100sluca/recap-system-100s
echo                        /plugin install recap-system-100s@recap-system-100s
echo.
pause
endlocal
