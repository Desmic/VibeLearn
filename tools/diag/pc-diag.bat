@echo off
rem PC diagnostics (screen burst, GPUs, drivers, overlays, app logs). Double-click, or:
rem   pc-diag.bat [shots] [interval-ms]     a burst (default 40 shots every 500 ms)
rem   pc-diag.bat watch <minutes>           a look a second; keeps only frames where black pixels jump
rem   pc-diag.bat instances                 how many game instances are drawing right now (and where)
rem Results: E:\Projects\VibeLearn\_scratch_review\diag\<time>\ (report.txt and shots\)
if /i "%1"=="watch" goto watch
if /i "%1"=="instances" goto instances
set SH=%1
if "%SH%"=="" set SH=40
set IV=%2
if "%IV%"=="" set IV=500
start "VibeLearn diagnostics" /min powershell -NoProfile -WindowStyle Minimized -ExecutionPolicy Bypass -File "%~dp0pc-diag.ps1" -Shots %SH% -IntervalMs %IV%
goto :eof
:watch
set WM=%2
if "%WM%"=="" set WM=10
start "VibeLearn diagnostics (watch)" /min powershell -NoProfile -WindowStyle Minimized -ExecutionPolicy Bypass -File "%~dp0pc-diag.ps1" -WatchMin %WM% -DelaySec 0
goto :eof
:instances
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0pc-instances.ps1"
pause
