@echo off
chcp 65001 >nul
cd /d "%~dp0"
start "Senior Care Portal" /min node serve.mjs
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:4176
