@echo off
REM Play Bellweather on this PC. Double-click. First run installs packages; every run rebuilds from the current source, then serves it.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org then run this again. & pause & exit /b 1)
if not exist "node_modules\.bin\vite.cmd" (echo Installing packages... & call npm ci || (echo npm ci failed & pause & exit /b 1))
echo Building... & call npx vite build || (echo build failed & pause & exit /b 1)
curl -s http://127.0.0.1:8062/__quit >nul 2>nul
timeout /t 1 /nobreak >nul
start "Bellweather server (close this window to stop)" node tools\serve-local.mjs 8062
timeout /t 2 >nul
start "" "http://127.0.0.1:8062/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted"
