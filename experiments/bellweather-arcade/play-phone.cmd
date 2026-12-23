@echo off
REM (task PH1) Play Bellweather on your phone, at home. Double-click, then type the address it shows on the phone.
REM It is open to every device on the same Wi-Fi while this window is open. play-phone.cmd here  keeps all of it on this computer.
title Bellweather on your phone (close this window to stop)
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org then run this again. & pause & exit /b 1)
if not exist "node_modules\.bin\vite.cmd" (echo Installing packages... & call npm ci || (echo npm ci failed & pause & exit /b 1))
node tools\serve-phone.mjs %*
pause
