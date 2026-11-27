@echo off
title HORACIO LORIA - Propiedades
color 0F
echo =============================================================
echo    INICIANDO SERVIDOR UNIFICADO - HORACIO LORIA PROPIEDADES
echo =============================================================
echo.
cd /d "%~dp0"
echo Abriendo en el navegador: http://localhost:5000
start http://localhost:5000
echo.
node serve.js
pause
