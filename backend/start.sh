#!/bin/bash
# start.sh - Script untuk menjalankan Backend dan Celery di satu layanan Render (Gratis)

echo "Menjalankan Celery Worker di background..."
celery -A app.workers.tasks.celery_app worker --loglevel=warning &

echo "Menjalankan Celery Beat di background..."
celery -A app.workers.tasks.celery_app beat --loglevel=warning &

echo "Menjalankan server FastAPI (Uvicorn)..."
# Render secara otomatis menyediakan variabel $PORT
uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}
