@echo off
cmd /k "title MySQL - ArenaSlot && color 0A && echo. && echo ============================== && echo  MySQL Starting on port 3306 && echo  YAHAN SE BAND MAT KARNA! && echo ============================== && echo. && %LOCALAPPDATA%\Programs\mysql\bin\mysqld.exe --basedir=%LOCALAPPDATA%\Programs\mysql --datadir=%LOCALAPPDATA%\Programs\mysql\data --port=3306 --console"
