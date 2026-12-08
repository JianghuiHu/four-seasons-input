@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==================================================
echo   Four-Seasons AI Input - 从 Antigravity 卸载
echo ==================================================
echo.
where node >nul 2>&1
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js: https://nodejs.org/
  pause
  exit /b 1
)
node scripts\antigravity-patch.mjs uninstall %*
echo.
pause
