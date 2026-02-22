#!/bin/bash

# Ulcinj Gallery 2025 - VPS Deployment Script
# Run this script on your VPS after uploading the files

echo "================================"
echo "  Ulcinj Gallery 2025 - VPS"
echo "  Automated Deployment Script"
echo "================================"
echo

# Check if we're in the right directory
if [ ! -f "server.js" ]; then
    echo "❌ Error: server.js not found. Please run this script from the app directory."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install --production

# Create environment file
if [ ! -f ".env" ]; then
    echo "⚙️  Creating environment file..."
    cp .env.example .env
    echo "✅ Created .env file - please edit if needed"
else
    echo "✅ .env file already exists"
fi

# Create uploads directory with proper permissions
echo "📁 Setting up uploads directory..."
mkdir -p uploads
chmod 755 uploads

# Create logs directory
echo "📁 Setting up logs directory..."
mkdir -p logs
chmod 755 logs

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo "📦 Installing PM2..."
    npm install -g pm2
fi

# Stop existing app if running
echo "⏹️  Stopping existing app..."
pm2 stop ulcinj-gallery 2>/dev/null || true

# Start the app
echo "🚀 Starting Ulcinj Gallery 2025..."
pm2 start ecosystem.config.js

# Save PM2 configuration
echo "💾 Saving PM2 configuration..."
pm2 save

# Setup PM2 startup
echo "🔄 Setting up PM2 startup..."
pm2 startup

echo
echo "🎉 Deployment completed successfully!"
echo
echo "📊 App Status:"
pm2 status

echo
echo "🔗 Next steps:"
echo "1. Configure your domain DNS to point to this server"
echo "2. Setup Nginx reverse proxy (see deploy-vps.md)"
echo "3. Optional: Setup SSL certificate with Let's Encrypt"
echo
echo "📱 Your Ulcinj Gallery 2025 is now running!"
echo "🌐 Test it at: http://your-domain.com"
echo
echo "📖 For troubleshooting, check:"
echo "   - App logs: pm2 logs ulcinj-gallery"
echo "   - App status: pm2 status"
echo "   - Restart app: pm2 restart ulcinj-gallery"
echo

# Show helpful commands
echo "🛠️  Useful commands:"
echo "   pm2 logs ulcinj-gallery  # View logs"
echo "   pm2 restart ulcinj-gallery  # Restart app"
echo "   pm2 monit  # Monitor resources"
echo "   pm2 stop ulcinj-gallery  # Stop app"
echo 