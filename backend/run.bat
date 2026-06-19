@echo off
cd /d "%~dp0"
echo Installation des dependances Python...
python -m pip install -r requirements.txt -q
echo Demarrage sur http://127.0.0.1:8000
python -m uvicorn main:app --reload --port 8000
