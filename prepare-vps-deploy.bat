@echo off
echo ================================
echo   Ulcinj Gallery 2025 - VPS
echo   Preparing for Production Deploy
echo ================================
echo.

REM Create deployment directory
if not exist "vps-deploy" mkdir vps-deploy
if not exist "vps-deploy\logs" mkdir vps-deploy\logs
if not exist "vps-deploy\uploads" mkdir vps-deploy\uploads

REM Copy essential files
echo Copying production files...
copy "package.json" "vps-deploy\"
copy "server.js" "vps-deploy\"
copy "ecosystem.config.js" "vps-deploy\"
copy "vite.config.js" "vps-deploy\"
copy ".gitignore" "vps-deploy\"

REM Copy dist folder (built files)
echo Copying built frontend...
xcopy "dist" "vps-deploy\dist" /E /I /H /Y

REM Copy public assets
echo Copying public assets...
xcopy "public" "vps-deploy\public" /E /I /H /Y

REM Create uploads directory structure
echo Creating uploads directory...
echo. > "vps-deploy\uploads\.gitkeep"

REM Create logs directory
echo Creating logs directory...
echo. > "vps-deploy\logs\.gitkeep"

REM Create environment file template
echo Creating environment template...
echo NODE_ENV=production > "vps-deploy\.env.example"
echo PORT=3000 >> "vps-deploy\.env.example"

REM Create deployment readme
echo Creating deployment instructions...
echo # VPS Deployment Files > "vps-deploy\DEPLOY.md"
echo. >> "vps-deploy\DEPLOY.md"
echo This folder contains all files needed for VPS deployment. >> "vps-deploy\DEPLOY.md"
echo. >> "vps-deploy\DEPLOY.md"
echo ## Quick Deploy Steps: >> "vps-deploy\DEPLOY.md"
echo 1. Upload this entire folder to your VPS >> "vps-deploy\DEPLOY.md"
echo 2. Run: npm install --production >> "vps-deploy\DEPLOY.md"
echo 3. Copy .env.example to .env >> "vps-deploy\DEPLOY.md"
echo 4. Run: pm2 start ecosystem.config.js >> "vps-deploy\DEPLOY.md"
echo 5. Configure Nginx as per HOSTINGER-VPS-DEPLOYMENT.md >> "vps-deploy\DEPLOY.md"

echo.
echo ✅ VPS deployment files prepared in 'vps-deploy' folder:
echo    📁 dist/ - Built frontend files
echo    📁 public/ - Static assets
echo    📁 uploads/ - Image storage (empty)
echo    📁 logs/ - Application logs (empty)
echo    📄 server.js - Node.js backend
echo    📄 package.json - Dependencies
echo    📄 ecosystem.config.js - PM2 configuration
echo    📄 .env.example - Environment template
echo    📄 DEPLOY.md - Quick deployment guide
echo.
echo 🚀 Next steps:
echo    1. Upload 'vps-deploy' folder to your VPS
echo    2. Follow the guide in HOSTINGER-VPS-DEPLOYMENT.md
echo    3. Your full-featured gallery will be live!
echo.
echo ℹ️  Full Backend Features:
echo    ✅ Cross-device photo sharing
echo    ✅ Permanent server storage
echo    ✅ Real file uploads
echo    ✅ API endpoints
echo    ✅ Production-ready deployment
echo.
pause 