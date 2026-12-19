@echo off
cd /d "%~dp0"
echo Starting Dorm 3D Interactive Viewer on http://localhost:3847 ...
start "" http://localhost:3847
node server.js
pause
