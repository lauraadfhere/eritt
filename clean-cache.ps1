# PowerShell script to clean Astro/Next cache and rebuild
# Usage: .\clean-cache.ps1

Write-Host "🧹 Cleaning cache and temporary files..." -ForegroundColor Green
Write-Host ""

# Remove Astro cache
Write-Host "  Removing .astro cache directory..."
if (Test-Path ".\.astro") {
    Remove-Item -Path ".\.astro" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "    ✓ .astro removed"
} else {
    Write-Host "    - .astro not found (skipped)"
}

# Remove dist folder
Write-Host "  Removing dist directory..."
if (Test-Path ".\dist") {
    Remove-Item -Path ".\dist" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "    ✓ dist removed"
} else {
    Write-Host "    - dist not found (skipped)"
}

# Clear npm cache (optional)
Write-Host "  Clearing npm cache..."
npm cache clean --force 2>&1 | Out-Null
Write-Host "    ✓ npm cache cleared"

Write-Host ""
Write-Host "✨ Cache cleanup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Cyan
Write-Host "  1. Hard refresh browser: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)"
Write-Host "  2. Run: npm run build"
Write-Host "  3. Run: npm run dev"
Write-Host "  4. Visit: http://localhost:3000/en/"
Write-Host ""
