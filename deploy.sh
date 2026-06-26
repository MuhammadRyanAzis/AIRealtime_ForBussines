#!/bin/bash

# Realtime Analytics Dashboard - Deployment Script
echo "Memulai proses deployment Realtime Analytics Dashboard..."

# Periksa apakah file .env ada
if [ ! -f .env ]; then
    echo "⚠️ File .env tidak ditemukan!"
    echo "Silakan copy .env.example menjadi .env dan isi variabel yang dibutuhkan."
    echo "Contoh: cp .env.example .env && nano .env"
    exit 1
fi

echo "✅ File .env ditemukan."

# Hentikan container lama jika ada
echo "Menghentikan container yang sedang berjalan..."
docker-compose -f docker-compose.prod.yml down

# Build ulang container
echo "Membangun ulang image Docker..."
docker-compose -f docker-compose.prod.yml build

# Jalankan container di background
echo "Menjalankan aplikasi..."
docker-compose -f docker-compose.prod.yml up -d

echo "✅ Deployment selesai! Aplikasi Anda sekarang berjalan."
echo "Untuk melihat log, jalankan: docker-compose -f docker-compose.prod.yml logs -f"
