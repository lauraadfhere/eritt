# PowerShell script to start backend integration
# Usage: .\integrate-backend.ps1

Write-Host "🚀 Starting Backend Integration from BrilliantStartup" -ForegroundColor Cyan
Write-Host ""

$brilliantPath = "D:\BrillientStartup"
$scribandPath = "d:\scriband\scriband.health"

# Check if BrilliantStartup exists
if (-not (Test-Path $brilliantPath)) {
    Write-Host "❌ Error: BrilliantStartup project not found at $brilliantPath" -ForegroundColor Red
    exit 1
}

Write-Host "📋 Integration Plan:" -ForegroundColor Yellow
Write-Host "  1. Copy Prisma schema"
Write-Host "  2. Copy backend API"
Write-Host "  3. Install dependencies"
Write-Host "  4. Set up environment"
Write-Host ""
Write-Host "⚠️  This will modify your project. Continue? (y/N): " -ForegroundColor Yellow -NoNewline
$confirmation = Read-Host
if ($confirmation -ne 'y') {
    Write-Host "Cancelled." -ForegroundColor Red
    exit 0
}

# Step 1: Copy Prisma Schema
Write-Host ""
Write-Host "📦 Step 1: Copying Prisma schema..." -ForegroundColor Green
$prismaSource = Join-Path $brilliantPath "backend\prisma\schema.prisma"
$prismaDestDir = Join-Path $scribandPath "prisma"
$prismaDest = Join-Path $prismaDestDir "schema.prisma"

if (-not (Test-Path $prismaDestDir)) {
    New-Item -ItemType Directory -Path $prismaDestDir -Force | Out-Null
}

if (Test-Path $prismaSource) {
    Copy-Item -Path $prismaSource -Destination $prismaDest -Force
    Write-Host "  ✓ Prisma schema copied" -ForegroundColor Green
} else {
    Write-Host "  ❌ Prisma schema not found at source" -ForegroundColor Red
}

# Step 2: Copy Backend (Optional)
Write-Host ""
Write-Host "📦 Step 2: Copy backend? (y/N): " -ForegroundColor Yellow -NoNewline
$copyBackend = Read-Host
if ($copyBackend -eq 'y') {
    Write-Host "  Copying backend..." -ForegroundColor Green
    $backendSource = Join-Path $brilliantPath "backend"
    $backendDest = Join-Path $scribandPath "backend"
    
    if (Test-Path $backendSource) {
        # Copy excluding node_modules and dist
        Write-Host "  This may take a few minutes..."
        robocopy $backendSource $backendDest /E /XD node_modules dist .next /XF package-lock.json yarn.lock /NDL /NJH /NJS /NP
        Write-Host "  ✓ Backend copied (excluding node_modules)" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Backend source not found" -ForegroundColor Red
    }
} else {
    Write-Host "  Skipped backend copy" -ForegroundColor Yellow
}

# Step 3: Install Prisma Dependencies
Write-Host ""
Write-Host "📦 Step 3: Installing Prisma dependencies..." -ForegroundColor Green
Set-Location $scribandPath
npm install prisma @prisma/client --save
npm install -D prisma
Write-Host "  ✓ Prisma dependencies installed" -ForegroundColor Green

# Step 4: Create .env template
Write-Host ""
Write-Host "📝 Step 4: Creating .env.example..." -ForegroundColor Green
$envExample = @"
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/scriband_health"
DIRECT_URL="postgresql://user:password@localhost:5432/scriband_health"

# API
NEXT_PUBLIC_API_URL="http://localhost:3001/api"
API_PORT=3001

# JWT
JWT_SECRET="your-secret-key-here-min-32-chars"
JWT_EXPIRES_IN="7d"

# File Storage (Cloudflare R2 or AWS S3)
R2_ACCOUNT_ID="your-account-id"
R2_ACCESS_KEY_ID="your-access-key"
R2_SECRET_ACCESS_KEY="your-secret"
R2_BUCKET_NAME="scriband-files"
R2_PUBLIC_URL="https://files.scriband.health"

# Encryption
ENCRYPTION_KEY="your-aes-256-key-32-bytes-here"

# Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="noreply@scriband.health"
SMTP_PASS="your-password"
SMTP_FROM="Scriband Health <noreply@scriband.health>"
"@

$envExamplePath = Join-Path $scribandPath ".env.backend.example"
Set-Content -Path $envExamplePath -Value $envExample
Write-Host "  ✓ .env.backend.example created" -ForegroundColor Green

Write-Host ""
Write-Host "✅ Integration preparation complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Set up PostgreSQL database"
Write-Host "  2. Copy .env.backend.example to .env and fill in values"
Write-Host "  3. Run: npx prisma generate"
Write-Host "  4. Run: npx prisma db push"
Write-Host "  5. Review BACKEND_INTEGRATION_PLAN.md for detailed steps"
Write-Host ""
Write-Host "📚 Documentation created:" -ForegroundColor Cyan
Write-Host "  - BACKEND_INTEGRATION_PLAN.md (comprehensive integration guide)"
Write-Host "  - .env.backend.example (environment variables template)"
Write-Host ""
