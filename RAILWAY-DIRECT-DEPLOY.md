# 🚀 Railway Direct Deployment (No GitHub Required)

## 📋 **Option 1: Railway CLI (Recommended)**

### **Step 1: Install Railway CLI**
```bash
# Install Railway CLI globally
npm install -g @railway/cli

# Login to Railway
railway login
```

### **Step 2: Deploy from Local Files**
```bash
# Navigate to your backend folder
cd railway-backend

# Initialize Railway project
railway init

# Deploy to Railway
railway up
```

### **Step 3: Get Your Railway URL**
```bash
# View your deployment URL
railway status

# Or check in Railway dashboard
# The URL will be: https://your-app-name.railway.app
```

---

## 📋 **Option 2: Railway Dashboard Upload**

### **Step 1: Create Railway Project**
1. **Go to** [railway.app](https://railway.app)
2. **Sign up/Login** (free)
3. **Click** "New Project"
4. **Select** "Deploy from GitHub" (we'll use this option)

### **Step 2: Create Temporary GitHub Repo**
1. **Go to** [github.com](https://github.com)
2. **Create new repository** (public)
3. **Name it** `ulcinj-gallery-backend`
4. **Don't initialize** with README

### **Step 3: Upload Files to GitHub**
```bash
# Navigate to your project
cd railway-backend

# Initialize git
git init
git add .
git commit -m "Initial commit"

# Add GitHub remote (replace with your repo URL)
git remote add origin https://github.com/yourusername/ulcinj-gallery-backend.git
git branch -M main
git push -u origin main
```

### **Step 4: Deploy to Railway**
1. **Go back to** Railway dashboard
2. **Select** "Deploy from GitHub"
3. **Choose** your `ulcinj-gallery-backend` repository
4. **Railway will auto-deploy**

---

## 📋 **Option 3: Railway Dashboard (Manual)**

### **Step 1: Create Project**
1. **Go to** [railway.app](https://railway.app)
2. **Create new project**
3. **Select** "Empty Project"

### **Step 2: Add Service**
1. **Click** "Add Service"
2. **Select** "GitHub Repo"
3. **Create a new repo** or use existing one

### **Step 3: Upload Files**
1. **Create** a new GitHub repository
2. **Upload** your `railway-backend/` files
3. **Connect** Railway to the repo

---

## 🎯 **After Railway Deployment**

### **Get Your Railway URL**
- Railway provides: `https://your-app-name.railway.app`
- This is your backend API URL

### **Update Frontend**
1. **Edit** `hostinger-frontend/script.js`
2. **Replace** the Railway URL:
```javascript
const RAILWAY_BACKEND_URL = 'https://your-app-name.railway.app';
```

### **Deploy Frontend to Hostinger**
1. **Upload** `hostinger-frontend/` files to `public_html/`
2. **Your gallery will be live!**

---

## 🚀 **Quick Start (Recommended)**

### **Option A: Railway CLI**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
cd railway-backend
railway init
railway up
```

### **Option B: GitHub + Railway**
1. **Create GitHub repo**
2. **Upload railway-backend/ files**
3. **Connect Railway to GitHub**
4. **Auto-deploy**

---

## 📱 **Test Your Deployment**

### **Backend Health Check**
Visit: `https://your-app-name.railway.app/api/health`

Should return:
```json
{
  "status": "OK",
  "message": "Ulcinj Gallery 2025 Backend is running!",
  "timestamp": "2025-01-XX..."
}
```

### **Frontend Test**
1. **Update** script.js with Railway URL
2. **Upload** to Hostinger
3. **Visit** your domain
4. **Try uploading** a photo

---

## 🎉 **Success!**

Your hybrid deployment will have:
- ✅ **Free Railway backend** (handles uploads/storage)
- ✅ **Reliable Hostinger hosting** (serves frontend)
- ✅ **Cross-device sharing** (Railway storage)
- ✅ **HTTPS everywhere** (both services)
- ✅ **Professional deployment**

**Your Ulcinj Gallery 2025 will be live with full backend features! 🎉**

---

**Made with 💙 for Ardijan & Marigona's beautiful memories in Ulcinj** 🏖️ 