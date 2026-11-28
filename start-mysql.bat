@echo off
title ArenaSlot - MySQL Server
set MYSQL_DIR=%LOCALAPPDATA%\Programs\mysql
echo Starting MySQL 8.4...
"%MYSQL_DIR%\bin\mysqld.exe" --basedir="%MYSQL_DIR%" --datadir="%MYSQL_DIR%\data" --port=3306 --console
pause
