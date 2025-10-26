# Installation Guide

Complete step-by-step installation instructions for FlashrTV.

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Installing Prerequisites](#installing-prerequisites)
3. [Setting Up MongoDB](#setting-up-mongodb)
4. [Backend Installation](#backend-installation)
5. [Frontend Setup](#frontend-setup)
6. [Verification](#verification)
7. [Troubleshooting](#troubleshooting)

## System Requirements

### Minimum Requirements

- **Operating System**: Windows 10+, macOS 10.14+, or Linux (Ubuntu 18.04+)
- **CPU**: 2 cores
- **RAM**: 4GB
- **Storage**: 10GB free space (for application and uploads)
- **Network**: Internet connection for package downloads

### Recommended Requirements

- **CPU**: 4+ cores
- **RAM**: 8GB+
- **Storage**: 50GB+ SSD
- **Network**: Broadband internet connection

## Installing Prerequisites

### Node.js Installation

FlashrTV requires Node.js version 14 or higher.

#### Windows

1. Download Node.js installer from https://nodejs.org/
2. Run the installer and follow the prompts
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

#### macOS

Using Homebrew:
```bash
brew install node
```

Or download from https://nodejs.org/

Verify installation:
```bash
node --version
npm --version
```

#### Linux (Ubuntu/Debian)

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

Verify installation:
```bash
node --version
npm --version
```

### Git Installation (Optional)

If you want to clone the repository:

#### Windows
Download from https://git-scm.com/download/win

#### macOS
```bash
brew install git
```

#### Linux
```bash
sudo apt-get install git
```

## Setting Up MongoDB

### Installing MongoDB

#### Windows

1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" installation
4. Install MongoDB as a Windows Service
5. MongoDB Compass (GUI) is optional

#### macOS

Using Homebrew:
```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community
```

#### Linux (Ubuntu)

```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package database
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Verifying MongoDB Installation

Check if MongoDB is running:

```bash
# Check if mongod process is running
pgrep mongod

# Or check MongoDB status
mongod --version
```

### Starting MongoDB Manually

If MongoDB is not running as a service:

```bash
# Windows (in Command Prompt as Administrator)
mongod

# macOS/Linux
mongod

# Or specify data directory
mongod --dbpath /path/to/data/directory
```

Default MongoDB connection: `mongodb://localhost:27017`

## Backend Installation

### Step 1: Navigate to Backend Directory

```bash
cd /path/to/FlashrTV/modelhub-backend
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages:
- express
- mongoose
- jsonwebtoken
- bcryptjs
- multer
- dotenv
- cors

### Step 3: Create Environment File

Create a `.env` file in the `modelhub-backend/` directory:

```bash
# Create .env file
touch .env
```

Add the following configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/flashrtv

# JWT Secret (change this to a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# File Upload Configuration (optional)
MAX_FILE_SIZE=524288000
```

**Important**: Change `JWT_SECRET` to a strong, random string for production use.

### Step 4: Create Upload Directories

The backend needs directories for storing uploaded files:

```bash
# From modelhub-backend directory
mkdir -p uploads/videos
mkdir -p uploads/thumbnails
mkdir -p uploads/avatars
mkdir -p uploads/covers
```

### Step 5: Set Directory Permissions

#### macOS/Linux

```bash
chmod 755 uploads
chmod 755 uploads/videos
chmod 755 uploads/thumbnails
chmod 755 uploads/avatars
chmod 755 uploads/covers
```

#### Windows

Directories should have write permissions by default. If you encounter permission issues, right-click the `uploads` folder > Properties > Security > Edit permissions.

### Step 6: Start Backend Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

You should see:
```
Server running on port 5000
MongoDB connected successfully
```

Backend API is now available at: http://localhost:5000

## Frontend Setup

The frontend is a static HTML/CSS/JavaScript application that can run in multiple ways.

### Option 1: Using HTTP Server (Recommended)

#### Install http-server globally

```bash
npm install -g http-server
```

#### Start the server

```bash
# From FlashrTV root directory
npx http-server -p 8000
```

Or if installed globally:
```bash
http-server -p 8000
```

Frontend is now available at: http://localhost:8000

### Option 2: Using Python Simple Server

If you have Python installed:

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

### Option 3: Using VS Code Live Server

1. Install "Live Server" extension in VS Code
2. Right-click `index.html`
3. Select "Open with Live Server"

### Option 4: Direct File Access (Not Recommended)

You can open `index.html` directly in a browser, but this may cause CORS issues with video uploads and API calls.

```bash
# Open in default browser
# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

## Verification

### Step 1: Check Backend Health

Open http://localhost:5000 in your browser. You should see a message indicating the API is running.

Test the API:
```bash
curl http://localhost:5000/api/videos
```

Should return an empty array or list of videos.

### Step 2: Check Frontend

1. Open http://localhost:8000
2. You should see the FlashrTV homepage
3. Navigation should include: Home, Trending, Discover, Upload, Profile

### Step 3: Test Registration

1. Click "Sign Up" button
2. Fill in:
   - Username
   - Email
   - Password
   - Account Type (Creator or Viewer)
3. Submit the form
4. You should be redirected to the home page, logged in

### Step 4: Test Video Upload (Creator Accounts Only)

1. Log in with a creator account
2. Click "Upload" button
3. Fill in video details:
   - Select video file (MP4, WebM, or AVI)
   - Add title
   - Add description
   - Select category
   - Choose visibility (Public/Private)
   - Add tags (comma-separated)
4. Upload
5. Video should appear in your uploads

## Troubleshooting

### MongoDB Connection Failed

**Error**: `MongoNetworkError: connect ECONNREFUSED 127.0.0.1:27017`

**Solution**:
```bash
# Check if MongoDB is running
pgrep mongod

# If not running, start it
mongod

# Or start as service
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Port Already in Use

**Error**: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution**:
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or use a different port in .env
PORT=5001
```

### Module Not Found

**Error**: `Error: Cannot find module 'express'`

**Solution**:
```bash
cd modelhub-backend
rm -rf node_modules
rm package-lock.json
npm install
```

### Permission Denied (Upload Directory)

**Error**: `EACCES: permission denied, open 'uploads/videos/...'`

**Solution**:
```bash
# macOS/Linux
chmod -R 755 uploads

# Windows: Check folder permissions in Properties
```

### CORS Errors

**Error**: `Access to fetch at 'http://localhost:5000/api/videos' from origin 'null' has been blocked by CORS policy`

**Solution**:
- Don't open `index.html` directly from file system
- Use http-server or another local web server
- Backend already has CORS enabled in server.js

### Video Upload Fails

**Possible causes and solutions**:

1. **File too large**: Check file size is under 500MB
2. **Unsupported format**: Use MP4, WebM, or AVI
3. **No authentication**: Make sure you're logged in
4. **Disk space**: Check available disk space
5. **Directory permissions**: Verify uploads directory is writable

### Cannot Login After Registration

**Solution**:
1. Check browser console for errors
2. Verify backend is running
3. Clear browser localStorage:
   ```javascript
   localStorage.clear()
   ```
4. Try registering again with a different username/email

### Database Connection Timeout

**Error**: `MongooseServerSelectionError: connect ETIMEDOUT`

**Solution**:
1. Check MongoDB is running
2. Verify MONGODB_URI in `.env` is correct
3. Check firewall settings
4. If using MongoDB Atlas, verify IP whitelist

## Advanced Configuration

### Using MongoDB Atlas (Cloud Database)

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update `.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/flashrtv?retryWrites=true&w=majority
   ```

### Running on Different Ports

Backend (in `.env`):
```env
PORT=3000
```

Frontend:
```bash
http-server -p 9000
```

Update `app.js` to point to new backend port:
```javascript
const API_URL = 'http://localhost:3000/api';
```

### Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in `.env`
2. Use a strong, random `JWT_SECRET`
3. Use HTTPS
4. Configure reverse proxy (nginx, Apache)
5. Use PM2 or similar for process management
6. Set up proper logging
7. Configure backup for MongoDB
8. Implement rate limiting
9. Set up monitoring

See [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md) for deployment details.

## Next Steps

After successful installation:

1. Read [USER_GUIDE.md](USER_GUIDE.md) to learn how to use the platform
2. Read [FEATURES.md](FEATURES.md) to understand all features
3. Read [API.md](API.md) if you want to integrate with the API
4. Read [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md) if you want to contribute

## Support

If you encounter issues not covered here:

1. Check GitHub Issues
2. Review error logs in backend console
3. Check browser console for frontend errors
4. Verify all prerequisites are correctly installed
5. Ensure all services are running

For additional help, please open an issue on GitHub.
