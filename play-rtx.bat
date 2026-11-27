@echo off
rem Play the latest local build of Bellweather on the RTX: starts the local server, then a Chrome window forced onto the high-performance GPU.
cd /d "%~dp0experiments\bellweather-arcade"
start "Bellweather server" /min node tools\play-local.mjs 8137
timeout /t 2 /nobreak >nul
start "" chrome --force_high_performance_gpu --use-angle=d3d11 --ignore-gpu-blocklist --user-data-dir="%LOCALAPPDATA%\BellweatherRTX" --no-first-run --start-maximized "http://localhost:8137/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=high"
