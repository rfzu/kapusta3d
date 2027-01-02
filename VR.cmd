@echo off
cd /d "%~dp0"
python -B -X utf8 launch_vr.py
if errorlevel 1 pause
