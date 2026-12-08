@echo off
title MySQL 8.4 - ArenaSlot
color 0A
echo.
echo =========================================
echo   ArenaSlot MySQL 8.4 Server (Port 3306)
echo   Keep this window open while running!
echo =========================================
echo.
"%LOCALAPPDATA%\Programs\mysql\bin\mysqld.exe" --basedir="%LOCALAPPDATA%\Programs\mysql" --datadir="%LOCALAPPDATA%\Programs\mysql\data" --port=3306 --console
pause
