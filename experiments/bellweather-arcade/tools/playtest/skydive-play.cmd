@echo off
REM Open the prebuilt copy of Bellweather kept for an outside play-tester. Nothing is built. Double-click, or: skydive-play.cmd [2^|3]
REM   no number: from the very beginning.   2: a later start.   3: a start near the end.
REM The copy is _scratch_review\skydive\game (a build of a committed state, put there by the supervisor); its Chrome profile is beside it.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org then run this again. & pause & exit /b 1)
for %%I in ("%~dp0..\..\..\..\_scratch_review\skydive") do set "PACK=%%~fI"
if not exist "%PACK%\game\index.html" (echo The prebuilt copy is missing: %PACK%\game & pause & exit /b 1)
curl -s http://127.0.0.1:8177/__quit >nul 2>nul
ping -n 2 127.0.0.1 >nul
start "Bellweather server (close this window to stop)" node skydive-serve.mjs 8177 "%PACK%\game"
ping -n 3 127.0.0.1 >nul
set "URL=http://127.0.0.1:8177/?study=facade&portal=1&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&city=1&hud=world&dream=1&quality=high&level=city"
if "%~1"=="2" set "URL=%URL%&title=0&run=warden"
if "%~1"=="3" set "URL=%URL%&title=0&run=wall"
set "MUTE="
if defined VL_MUTE set "MUTE=--mute-audio"
set "BROWSER="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if defined BROWSER (start "" "%BROWSER%" --user-data-dir="%PACK%\profile" --force_high_performance_gpu --no-first-run --start-maximized %MUTE% --app="%URL%") else (start "" "%URL%")
