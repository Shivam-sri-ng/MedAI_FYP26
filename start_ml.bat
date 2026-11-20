@echo off
title Python ML Microservice (Port 5001)
echo ============================================================
echo Starting Python ML Microservice on port 5001...
echo ============================================================
cd /d "%~dp0ml-service"
if exist .\venv\Scripts\python.exe (
    .\venv\Scripts\python.exe app.py
) else (
    python app.py
)
pause
