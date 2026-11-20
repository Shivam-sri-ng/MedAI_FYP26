@echo off
title AI Disease Prediction System Launcher
echo ============================================================
echo   AI Disease Prediction and Doctor Recommendation System
echo ============================================================
echo.

echo [1/3] Starting Python ML Microservice (Port 5001)...
start "ML Microservice (Port 5001)" cmd /k "cd /d "%~dp0ml-service" && (if exist .\venv\Scripts\python.exe (.\venv\Scripts\python.exe app.py) else (python app.py))"

echo [2/3] Starting Node.js Backend API (Port 5000)...
start "Backend API (Port 5000)" cmd /k "cd /d "%~dp0backend" && npm run dev"

echo [3/3] Starting React Vite Frontend (Port 5173)...
start "Frontend UI (Port 5173)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo All services are launching in separate windows...
ping 127.0.0.1 -n 4 >nul

echo Opening browser at http://localhost:5173 ...
start http://localhost:5173

echo.
echo ============================================================
echo System is now live!
echo Frontend: http://localhost:5173
echo Backend : http://localhost:5000
echo ML Microservice: http://localhost:5001
echo ============================================================
echo To stop the servers, simply close the opened terminal windows.
pause
