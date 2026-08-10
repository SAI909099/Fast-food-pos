#!/bin/bash
cd "$(dirname "$0")"
source ../venv/bin/activate
echo "Starting Django backend on port 8000..."
python manage.py runserver 0.0.0.0:8000
