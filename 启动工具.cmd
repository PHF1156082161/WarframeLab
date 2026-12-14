@echo off
setlocal
pushd "%~dp0" || exit /b 1
set "NODERUN="
for /f "delims=" %%i in ('where.exe $PATH:node.exe 2^>nul') do if not defined NODERUN set "NODERUN=%%i"
if not defined NODERUN for /f "delims=" %%i in ('powershell.exe -NoProfile -Command "(Get-AppxPackage *CodexPrimaryRuntime* | Sort-Object Version -Descending | Select-Object -First 1).InstallLocation"') do set "NODERUN=%%i\dependencies\node\bin\node.exe"
if /i "%~1"=="--test" (
  "%NODERUN%" -v
  popd
  exit /b
)
if not exist "%NODERUN%" (
  echo Live prices require Node.js 18+. Opening offline mode.
  start "" "index.html"
) else (
  if /i "%~1"=="--no-browser" (
    "%NODERUN%" server.cjs
  ) else (
    "%NODERUN%" server.cjs --open
  )
  if errorlevel 1 (
    echo Startup failed. See the error above. Please use Node.js 18 or newer.
    pause
  )
)
popd
endlocal
