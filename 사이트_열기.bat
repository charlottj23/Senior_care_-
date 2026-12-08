@echo off
chcp 65001 >nul
cd /d "%~dp0"
start "Senior Care Portal" /min node serve.mjs
timeout /t 2 /nobreak >nul
set "CAB_CLI=C:\Users\jooeun\.connect-ai\connect-ai-browser\0.7.45\bin\cab.mjs"
if exist "%CAB_CLI%" (
  node "%CAB_CLI%" open http://127.0.0.1:4176
) else (
  start "" http://127.0.0.1:4176
)
