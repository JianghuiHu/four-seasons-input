@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==================================================
echo   Four-Seasons AI Input -> Antigravity 一键注入
echo ==================================================
echo.
node scripts\antigravity-patch.mjs install
echo.
pause
