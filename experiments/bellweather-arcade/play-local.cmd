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
REM Open the game in its own Chrome (or Edge) window on the fast graphics card: a web page cannot choose the GPU,
REM but the browser can be started on it (--force_high_performance_gpu). Its own profile keeps download managers out.
set "URL=http://127.0.0.1:8062/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted"
REM (task SC1, 20 Dec) the city level is the default start; `old` opens the old court as it was
set "BASE=%URL%"
set "URL=%BASE:crafted=1%&city=1&hud=world&dream=1&quality=high&level=city"
if /i "%~1"=="old" set "URL=%BASE%"
if /i "%~1"=="dream" set "URL=%BASE:crafted=1%&city=1&hud=world&dream=1&quality=high&level=city"
if /i "%~1"=="crossing" set "URL=%BASE%"
if /i "%~1"=="crossing" set "URL=%URL:crafted=1%&city=0&hud=world&dream=1&quality=high&lab=crossing"
set "PROFILE=%LOCALAPPDATA%\BellweatherPlay"
set "BROWSER="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if defined BROWSER (start "" "%BROWSER%" --user-data-dir="%PROFILE%" --force_high_performance_gpu --no-first-run --window-size=1280,800 --app="%URL%") else (start "" "%URL%")
