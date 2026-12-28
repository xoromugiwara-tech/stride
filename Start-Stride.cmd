@echo off
cd /d "%~dp0"
node desktop.cjs
if errorlevel 1 pause
