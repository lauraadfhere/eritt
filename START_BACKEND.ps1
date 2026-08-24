# Start Backend Script for Scriband Health
Write-Host "🚀 Starting Scriband Health Backend..." -ForegroundColor Cyan
Write-Host ""

# Check if backend directory exists
if (-not (Test-Path "backend")) {
    Write-Host "❌ Backend directory not found" -ForegroundColor Red
    Write-Host "Please run the integration script first" -ForegroundColor Yellow
    exit 1
}

# Navigate to backend
Set-Location backend

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Check if Prisma client is generated
Write-Host "🗄️  Setting up database..." -ForegroundColor Yellow
npx prisma generate
npx prisma db push

# Start the server
Write-Host ""
Write-Host "✨ Starting NestJS backend server on port 3001..." -ForegroundColor Green
Write-Host ""
Write-Host "📝 Available endpoints:" -ForegroundColor Cyan
Write-Host "  • http://localhost:3001/auth/login (POST)" 
Write-Host "  • http://localhost:3001/auth/register (POST)"
Write-Host "  • http://localhost:3001/dashboard/patient (GET)"
Write-Host "  • http://localhost:3001/dashboard/doctor (GET)"
Write-Host "  • http://localhost:3001/consultation-requests (GET/POST)"
Write-Host "  • http://localhost:3001/doctors (GET)"
Write-Host ""
Write-Host "🌐 Frontend should connect to: http://localhost:3001" -ForegroundColor Green
Write-Host ""

# Start the development server
npm run start:dev