@echo off
setlocal
set "INSTALLED_EXE_DN=%LOCALAPPDATA%\Programs\Death Note\Death Note.exe"
set "INSTALLED_EXE_OLD=%LOCALAPPDATA%\Programs\lc450-tracker\Death Note.exe"
set "UNPACKED_EXE=C:\Users\DELL\.gemini\antigravity\scratch\leetcode-tracker\dist\win-unpacked\Death Note.exe"

if exist "%INSTALLED_EXE_DN%" (
  start "" "%INSTALLED_EXE_DN%"
  exit /b 0
)

if exist "%INSTALLED_EXE_OLD%" (
  start "" "%INSTALLED_EXE_OLD%"
  exit /b 0
)

if exist "%UNPACKED_EXE%" (
  start "" "%UNPACKED_EXE%"
  exit /b 0
)

cd /d "C:\Users\DELL\.gemini\antigravity\scratch\leetcode-tracker"
start "" /b npm start
