@echo off
setlocal
cd /d "%~dp0"
set /p DB_PASSWORD=MySQL password: 
set /p DB_PORT=MySQL port [3307]: 
if "%DB_PORT%"=="" set "DB_PORT=3307"
set /p ADMIN_PASSWORD=Admin password (required): 
if "%ADMIN_PASSWORD%"=="" (
  echo ADMIN_PASSWORD is required to start the API.
  pause
  exit /b 1
)
if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"
if not defined JAVA_HOME if exist "%ProgramFiles%\Java\latest\bin\java.exe" set "JAVA_HOME=%ProgramFiles%\Java\latest"
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"
if exist ".tools\apache-maven-3.9.9\bin\mvn.cmd" (
  set "MVN_CMD=%CD%\.tools\apache-maven-3.9.9\bin\mvn.cmd"
) else (
  set "MVN_CMD=mvn"
)
start "Sivajothi API" cmd /k "cd /d ""%CD%\backend"" && call ""%MVN_CMD%"" spring-boot:run"
cd frontend
call npm install
call npm run dev -- --open
