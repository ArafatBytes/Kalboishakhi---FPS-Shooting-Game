@echo off
title Kalboishakhi
where node >nul 2>nul || (echo Node.js is needed to run this. Get it free from https://nodejs.org & pause & exit /b 1)
node "%~dp0dist\lan-server.cjs" --solo
if errorlevel 1 pause
