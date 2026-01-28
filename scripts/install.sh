#!/bin/bash

echo "🚀 Installing Alfa Station dependencies..."

# Clean cache
echo "🧹 Cleaning cache..."
rm -rf .next
rm -rf node_modules
rm -rf package-lock.json
rm -rf yarn.lock

# Install dependencies
echo "📦 Installing packages..."
npm install

echo "✅ Installation complete!"
echo "🎯 Run 'npm run dev' to start development server"
