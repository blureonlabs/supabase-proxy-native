#!/bin/bash

# Supabase Proxy Deployment Script
echo "🚀 Deploying Supabase Proxy Server..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create one from env.example"
    echo "   cp env.example .env"
    echo "   # Edit .env and add your SUPABASE_URL"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Test the server locally first
echo "🧪 Testing server locally..."
timeout 10s npm start &
SERVER_PID=$!
sleep 5

# Check if server is running
if curl -s http://localhost:3001/health > /dev/null; then
    echo "✅ Server test passed"
    kill $SERVER_PID 2>/dev/null
else
    echo "❌ Server test failed"
    kill $SERVER_PID 2>/dev/null
    exit 1
fi

echo "🎉 Ready for deployment!"
echo ""
echo "Deployment options:"
echo "1. Vercel: vercel --prod"
echo "2. Railway: railway up"
echo "3. Render: Connect GitHub repo and deploy"
echo ""
echo "After deployment, update your .env.local with:"
echo "NEXT_PUBLIC_SUPABASE_PROXY_URL=https://your-proxy-domain.com/supabase"
