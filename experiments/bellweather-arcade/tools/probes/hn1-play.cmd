@echo off
REM (task HN1) Pick up a pad and play: serves HN1's own build copy (_scratch_review\hn1\game-a\out) on port 8074 and opens it in Chrome on the RTX,
REM with the address play-local.cmd uses. It builds nothing and touches nothing of the player's game (8062 stays as it is).
REM Close the small server window when you are done.
cd /d "%~dp0..\.."
set "OUT=%~dp0..\..\..\..\_scratch_review\hn1\game-a\out"
if not exist "%OUT%\build.json" (echo There is no build of HN1's copy yet: bash tools/probes/hn1-build.sh & pause & exit /b 1)
start "Bellweather with a pad (close this window to stop)" /min node tools\probes\hn1-serve.mjs 8074 "%OUT%"
timeout /t 2 /nobreak >nul
set "URL=http://127.0.0.1:8074/?study=facade&portal=1&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&city=1&hud=world&dream=1&quality=high&level=city"
set "PROFILE=%~dp0..\..\..\..\_scratch_review\hn1\chrome-profile"
set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" set "BROWSER=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" (echo Google Chrome was not found. & pause & exit /b 1)
REM (HN1_ARGS: a check adds --mute-audio and a debugging port here)
start "" "%BROWSER%" --user-data-dir="%PROFILE%" --force_high_performance_gpu --no-first-run --window-size=1280,800 %HN1_ARGS% --app="%URL%"
