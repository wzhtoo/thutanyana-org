@echo off
cd /d "%~dp0.."
echo Opening Thuta Nyana at http://127.0.0.1:5188
echo Keep this terminal open while viewing the website.
call npm.cmd run dev -w frontend
if errorlevel 1 pause
