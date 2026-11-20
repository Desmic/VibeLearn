@echo off
rem Starts tools\gpu-watch.ps1 in its own small window: it writes what uses the graphics cards and the processor to
rem _scratch_review\gpu-usage.txt every 3 s for 8 hours (close the window to stop it). Reads counters only; changes nothing.
start "gpu-watch (close to stop)" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0gpu-watch.ps1" %*
