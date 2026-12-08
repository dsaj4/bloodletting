@echo off
setlocal
chcp 65001 >nul
title Bloodletting Workbench
pushd "%~dp0"
if errorlevel 1 exit /b 1
where node >nul 2>nul
if errorlevel 1 (
  echo 未找到 Node.js，请先安装或启用 Node.js 24，再重新双击本脚本。
  goto failed
)
node workspaces\engineering-tools\workbench\launch.mjs
if errorlevel 1 goto failed
popd
exit /b 0

:failed
echo.
echo 工作台未能启动，请查看上方提示。
pause
popd
exit /b 1
