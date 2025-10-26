#!/bin/bash

# MongoDB Installation Script for Ubuntu/WSL
# Run this script to install and start MongoDB

echo "========================================="
echo "MongoDB Installation Script"
echo "========================================="
echo ""

# Add MongoDB GPG key
echo "Step 1: Adding MongoDB GPG key..."
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-7.0.gpg

# Add MongoDB repository
echo "Step 2: Adding MongoDB repository..."
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update package list
echo "Step 3: Updating package list..."
sudo apt-get update

# Install MongoDB
echo "Step 4: Installing MongoDB..."
sudo apt-get install -y mongodb-org

# Start MongoDB service
echo "Step 5: Starting MongoDB service..."
sudo systemctl start mongod

# Enable MongoDB to start on boot
echo "Step 6: Enabling MongoDB to start on boot..."
sudo systemctl enable mongod

# Check MongoDB status
echo ""
echo "Step 7: Checking MongoDB status..."
sudo systemctl status mongod

echo ""
echo "========================================="
echo "MongoDB Installation Complete!"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. Run: cd modelhub-backend && npm run seed"
echo "2. Run: npm run dev"
echo "3. Open modelhub-frontend.html in your browser"
echo ""
