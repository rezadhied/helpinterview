@echo off
echo Starting Interview Helper Application...

:: Start Backend Server
echo Starting Backend Server...
start "Interview Helper Backend" /D "server" cmd /k "node server.js"

:: Start Frontend Client
echo Starting Frontend Client...
start "Interview Helper Client" /D "client" cmd /k "npm run dev"

:: Wait for a moment for servers to spin up
timeout /t 5

:: Open Browser
start http://localhost:5173

echo.
echo Application started! Two windows should have opened.
echo You can close this window now.
pause
