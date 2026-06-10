# TempleUtsav Local Deployment Script
Write-Host "Starting TempleUtsav Local Deployment..."

# 1. Start Django Backend in a new window
Write-Host "Starting Django Backend on http://localhost:8000..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:DJANGO_DEBUG='True'; `$env:DJANGO_SECRET_KEY='local-dev-secret'; .\.venv\Scripts\python.exe manage.py runserver 8000"

# 2. Start Next.js Frontend in a new window
Write-Host "Starting Next.js Frontend on http://localhost:3000..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

Write-Host "Both servers are starting in new windows."
Write-Host "Backend API: http://localhost:8000/api/"
Write-Host "Frontend App: http://localhost:3000/"
