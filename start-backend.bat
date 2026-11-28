@echo off
title ArenaSlot - Django Backend (port 8000)
cd /d "c:\Users\muham\OneDrive\Desktop\arena-slot\backend"
echo Starting Django backend...
echo Waiting for MySQL...
timeout /t 5 /nobreak
.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
pause
