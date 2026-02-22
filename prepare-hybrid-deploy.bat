@echo off
echo ================================
echo   Ulcinj Gallery 2025 - Hybrid
echo   Railway Backend + Hostinger Frontend
echo ================================
echo.

REM Create Railway backend directory
if not exist "railway-backend" mkdir railway-backend
if not exist "railway-backend\uploads" mkdir railway-backend\uploads
if not exist "railway-backend\logs" mkdir railway-backend\logs

REM Create Hostinger frontend directory
if not exist "hostinger-frontend" mkdir hostinger-frontend

REM Copy Railway backend files
echo Copying Railway backend files...
copy "railway-backend\server.js" "railway-backend\"
copy "railway-backend\package.json" "railway-backend\"

REM Create Railway environment file
echo Creating Railway environment template...
echo NODE_ENV=production > "railway-backend\.env.example"
echo PORT=3000 >> "railway-backend\.env.example"

REM Create Railway uploads directory
echo Creating uploads directory...
echo. > "railway-backend\uploads\.gitkeep"

REM Create Railway logs directory
echo Creating logs directory...
echo. > "railway-backend\logs\.gitkeep"

REM Copy Hostinger frontend files
echo Copying Hostinger frontend files...
copy "hostinger-frontend\index.html" "hostinger-frontend\"
copy "hostinger-frontend\script.js" "hostinger-frontend\"
copy "heart.png" "hostinger-frontend\"

REM Create Hostinger .htaccess
echo Creating Hostinger configuration...
echo RewriteEngine On > "hostinger-frontend\.htaccess"
echo RewriteCond %%{REQUEST_FILENAME} !-f >> "hostinger-frontend\.htaccess"
echo RewriteCond %%{REQUEST_FILENAME} !-d >> "hostinger-frontend\.htaccess"
echo RewriteRule ^(.*)$ index.html [QSA,L] >> "hostinger-frontend\.htaccess"

REM Create deployment instructions
echo Creating deployment instructions...
echo # Hybrid Deployment Instructions > "DEPLOYMENT-GUIDE.md"
echo. >> "DEPLOYMENT-GUIDE.md"
echo ## Railway Backend Deployment >> "DEPLOYMENT-GUIDE.md"
echo 1. Upload railway-backend/ folder to GitHub >> "DEPLOYMENT-GUIDE.md"
echo 2. Connect Railway to your GitHub repo >> "DEPLOYMENT-GUIDE.md"
echo 3. Railway will auto-deploy your backend >> "DEPLOYMENT-GUIDE.md"
echo 4. Copy the Railway URL (e.g., https://your-app.railway.app) >> "DEPLOYMENT-GUIDE.md"
echo. >> "DEPLOYMENT-GUIDE.md"
echo ## Hostinger Frontend Deployment >> "DEPLOYMENT-GUIDE.md"
echo 1. Update script.js with your Railway URL >> "DEPLOYMENT-GUIDE.md"
echo 2. Upload hostinger-frontend/ files to public_html/ >> "DEPLOYMENT-GUIDE.md"
echo 3. Your gallery will be live! >> "DEPLOYMENT-GUIDE.md"

echo.
echo ✅ Hybrid deployment files prepared:
echo.
echo 🚂 Railway Backend (railway-backend/):
echo    📄 server.js - API server
echo    📄 package.json - Dependencies
echo    📄 .env.example - Environment template
echo    📁 uploads/ - Image storage
echo    📁 logs/ - Application logs
echo.
echo 🌐 Hostinger Frontend (hostinger-frontend/):
echo    📄 index.html - Main website
echo    📄 script.js - Frontend JavaScript
echo    📄 heart.png - Favicon
echo    📄 .htaccess - Hostinger config
echo.
echo 📖 DEPLOYMENT-GUIDE.md - Complete instructions
echo.
echo 🚀 Next steps:
echo    1. Deploy backend to Railway
echo    2. Update frontend with Railway URL
echo    3. Deploy frontend to Hostinger
echo    4. Your hybrid gallery will be live!
echo.
echo ℹ️  Benefits of this setup:
echo    ✅ Free Railway backend
echo    ✅ Reliable Hostinger hosting
echo    ✅ Cross-device photo sharing
echo    ✅ Permanent storage on Railway
echo    ✅ Professional deployment
echo.
pause 