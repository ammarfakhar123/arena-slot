@echo off
title ArenaSlot Launcher
echo =======================================
echo    ArenaSlot - Starting All Servers
echo =======================================
echo.

echo [1/3] Starting MySQL...
start "ArenaSlot - MySQL" cmd /k "set MYSQL_DIR=%LOCALAPPDATA%\Programs\mysql && "%MYSQL_DIR%\bin\mysqld.exe" --basedir="%MYSQL_DIR%" --datadir="%MYSQL_DIR%\data" --port=3306 --console"

echo Waiting 8 seconds for MySQL to be ready...
timeout /t 8 /nobreak

echo [2/3] Starting Django Backend...
start "ArenaSlot - Backend" cmd /k "cd /d c:\Users\muham\OneDrive\Desktop\arena-slot\backend && .venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000"

echo Waiting 3 seconds...
timeout /t 3 /nobreak

echo [3/3] Starting React Frontend...
start "ArenaSlot - Frontend" cmd /k "cd /d c:\Users\muham\OneDrive\Desktop\arena-slot\frontend && npm.cmd run dev"

echo.
echo =======================================
echo  All servers launching in separate windows!
echo.
echo  Frontend:  http://localhost:5173
echo  Backend:   http://127.0.0.1:8000
echo  API Docs:  http://127.0.0.1:8000/api/docs/
echo =======================================
echo.
echo Login credentials (password: ArenaSlot@2026)
echo   Player:  player@arenaslot.pk
echo   Owner:   owner@arenaslot.pk
echo   Host:    host@arenaslot.pk
echo.
pause
