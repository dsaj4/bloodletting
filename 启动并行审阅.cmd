@echo off
setlocal
chcp 65001 >nul
title Bloodletting - Parallel Review
pushd "%~dp0"
if errorlevel 1 exit /b 1
node workspaces\engineering-tools\workbench\launch.mjs --lab
if errorlevel 1 pause
popd
endlocal
