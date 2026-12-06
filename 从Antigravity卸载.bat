@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==================================================
echo   Four-Seasons AI Input -> 从 Antigravity 卸载
echo ==================================================
echo.
node scripts\antigravity-patch.mjs uninstall
echo.
pause
