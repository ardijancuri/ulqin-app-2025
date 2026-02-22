# VPS Deployment Files 
 
This folder contains all files needed for VPS deployment. 
 
## Quick Deploy Steps: 
1. Upload this entire folder to your VPS 
2. Run: npm install --production 
3. Copy .env.example to .env 
4. Run: pm2 start ecosystem.config.js 
5. Configure Nginx as per HOSTINGER-VPS-DEPLOYMENT.md 
