# Fix Backend Dependencies Script

Write-Host "Installing missing dependencies..." -ForegroundColor Yellow

npm install passport-google-oauth20 @types/passport-google-oauth20
npm install @aws-sdk/s3-request-presigner
npm install nodemailer @types/nodemailer
npm install @types/multer

Write-Host "`nRegenerating Prisma Client..." -ForegroundColor Yellow
npx prisma generate

Write-Host "`nDependencies installed successfully!" -ForegroundColor Green
