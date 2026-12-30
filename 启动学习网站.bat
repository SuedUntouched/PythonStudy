@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo   PythonStudy 综合化学习站
echo   http://127.0.0.1:8765/
echo.
start "PythonStudy Server" cmd /k "python app.py"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8765/"
