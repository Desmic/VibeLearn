@echo off
REM (task JG1) Jump and glide, to try by hand: serves JG1's own build copy (_scratch_review\jg1\game-a\out) on port 8076 and opens it in Chrome on the RTX.
REM It builds nothing and touches nothing of the player's game (8062 stays as it is). Close the small server window when you are done.
REM   jg1-play.cmd                the film skipped, Space jumps, keep it to glide, F is his chest
REM   jg1-play.cmd "&leapkeys=walk"   other switches on the end: leapkeys=space^|walk^|own  leapthumb=flick^|edge^|second  leapwing=both^|flakes^|scarf  leapfeel=height:1.4
cd /d "%~dp0..\.."
set "OUT=%~dp0..\..\..\..\_scratch_review\jg1\game-a\out"
if not exist "%OUT%\build.json" (echo There is no build of JG1's copy yet: bash tools/probes/jg1-build.sh & pause & exit /b 1)
start "Bellweather with the leap (close this window to stop)" /min node tools\probes\hn1-serve.mjs 8076 "%OUT%"
timeout /t 2 /nobreak >nul
set "URL=http://127.0.0.1:8076/?study=facade&portal=1&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&city=1&hud=world&dream=1&quality=high&level=city&title=0&film=0&zip=v5%~1"
set "PROFILE=%~dp0..\..\..\..\_scratch_review\jg1\chrome-profile"
set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" set "BROWSER=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" (echo Google Chrome was not found. & pause & exit /b 1)
start "" "%BROWSER%" --user-data-dir="%PROFILE%" --force_high_performance_gpu --no-first-run --window-size=1280,800 %JG1_ARGS% --app="%URL%"
