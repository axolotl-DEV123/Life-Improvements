@echo off
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto nonode

if not exist package.json goto nopkg

if exist node_modules\electron\path.txt goto run
if not exist node_modules\electron goto install
echo Electron binary missing, downloading it...
call node node_modules\electron\install.js
if errorlevel 1 goto npmfail
if exist node_modules\electron\path.txt goto run

:install
echo Installing dependencies, this takes a minute...
call npm install
if errorlevel 1 goto npmfail
if exist node_modules\electron\path.txt goto run
echo npm skipped the Electron download, running it manually...
call node node_modules\electron\install.js
if errorlevel 1 goto npmfail
if not exist node_modules\electron\path.txt goto npmfail

:run
call npm start
echo.
echo App closed. Exit code: %errorlevel%
pause
exit /b

:nonode
echo Node.js not found. Install Node.js LTS from https://nodejs.org
echo then close this window and run start.bat again.
pause
exit /b 1

:nopkg
echo package.json not found in %cd%
echo Extract the zip first. Do not run start.bat from inside the zip.
pause
exit /b 1

:npmfail
echo Electron install failed. Read the error above.
echo Check: npm config get ignore-scripts  (must not be true)
echo Then run: node node_modules\electron\install.js
pause
exit /b 1
