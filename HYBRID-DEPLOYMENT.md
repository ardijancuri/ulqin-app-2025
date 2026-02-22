# 🚀 Hybrid Deployment Guide
## Frontend: Hostinger | Backend: Railway

### 📋 Overview
- **Frontend**: Hosted on Hostinger (static files)
- **Backend**: Hosted on Railway (Node.js API)
- **Database**: Railway provides persistent storage
- **Benefits**: Free backend, reliable hosting, cross-device sharing

---

## 🎯 **Step 1: Deploy Backend to Railway**

### **1.1 Prepare Backend Files**
Create a `railway-backend` folder with only backend files:

```bash
railway-backend/
├── 📄 server.js              # API server
├── 📄 package.json           # Dependencies
├── 📄 .env.example          # Environment template
├── 📁 uploads/              # Image storage
└── 📁 logs/                 # Application logs
```

### **1.2 Railway Setup**
1. **Sign up** at [railway.app](https://railway.app) (free)
2. **Create new project** → "Deploy from GitHub"
3. **Connect your GitHub** repository
4. **Deploy** the backend

### **1.3 Backend Configuration**
Railway will automatically:
- ✅ Install Node.js
- ✅ Run `npm install`
- ✅ Start your server
- ✅ Provide HTTPS URL
- ✅ Handle environment variables

---

## 🎯 **Step 2: Update Frontend for Railway Backend**

### **2.1 Update API Base URL**
The frontend needs to know where the Railway backend is located.

### **2.2 Railway Backend URL**
Railway provides a URL like: `https://your-app-name.railway.app`

---

## 🎯 **Step 3: Deploy Frontend to Hostinger**

### **3.1 Prepare Frontend Files**
Create a `hostinger-frontend` folder with only frontend files:

```bash
hostinger-frontend/
├── 📄 index.html            # Main website
├── 📄 script.js             # Frontend JavaScript
├── 📄 heart.png             # Favicon
└── 📄 .htaccess             # Hostinger configuration
```

### **3.2 Upload to Hostinger**
1. **Log into** Hostinger control panel
2. **Go to** File Manager
3. **Upload** the frontend files to `public_html/`
4. **Set permissions** (755 for folders, 644 for files)

---

## 🎯 **Step 4: Connect Frontend to Backend**

### **4.1 Update API Calls**
The frontend will make API calls to your Railway backend URL.

### **4.2 CORS Configuration**
Railway backend will handle CORS for your Hostinger domain.

---

## 🎯 **What You Get**

### ✅ **Benefits:**
- **Free backend** (Railway free tier)
- **Reliable hosting** (Hostinger)
- **Cross-device sharing** (Railway storage)
- **HTTPS everywhere** (both services)
- **Auto-scaling** (Railway handles traffic)
- **Easy deployment** (GitHub integration)

### ✅ **Features:**
- Photo/video uploads to Railway
- Permanent storage on Railway
- Gallery visible from any device
- Professional hosting on Hostinger
- No server management needed

---

## 🚀 **Quick Start Commands**

### **Backend (Railway):**
```bash
# Railway will handle everything automatically
# Just push to GitHub and Railway deploys
```

### **Frontend (Hostinger):**
```bash
# Upload files to public_html/
# Update API URL to Railway backend
# Done!
```

---

## 📱 **Access Your Gallery**

- **URL**: `https://your-domain.com` (Hostinger)
- **Backend**: `https://your-app.railway.app` (Railway)
- **Upload**: Photos stored on Railway
- **View**: Gallery served from Hostinger

**Your hybrid deployment is ready! 🎉**

---

**Made with 💙 for Ardijan & Marigona's beautiful memories in Ulcinj** 🏖️ 