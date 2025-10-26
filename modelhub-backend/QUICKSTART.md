# ModelHub - Quick Start Guide

## 🚀 Get Up and Running in 5 Minutes

### Step 1: Install MongoDB

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Debian:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

**Windows:**
Download from https://www.mongodb.com/try/download/community

### Step 2: Setup Project

```bash
cd modelhub-backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env if needed (optional for local testing)
nano .env
```

### Step 3: Seed Database with Sample Data

```bash
npm run seed
```

This creates:
- ✅ 1 Admin account
- ✅ 5 Creator accounts (models)
- ✅ 2 Viewer accounts
- ✅ 44 Sample videos
- ✅ Sample comments

### Step 4: Start the Server

```bash
# Development mode (auto-restarts on changes)
npm run dev

# Or production mode
npm start
```

Server runs at: **http://localhost:5000**

### Step 5: Test the API

**Option A: Use Browser**
Open: http://localhost:5000/api/videos

**Option B: Use curl**
```bash
# Get all videos
curl http://localhost:5000/api/videos

# Login as admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@modelhub.com","password":"admin123"}'
```

**Option C: Use Postman**
Import the API endpoints and test them interactively.

---

## 🔑 Test Accounts

### Admin
- **Email:** admin@modelhub.com
- **Password:** admin123
- **Access:** Full platform control

### Premium Creator (Sophia)
- **Email:** sophia@modelhub.com
- **Password:** creator123
- **Access:** Upload videos, manage subscriptions

### Premium Creator (Isabella)
- **Email:** isabella@modelhub.com
- **Password:** creator123
- **Access:** Upload videos, premium content

### Viewer
- **Email:** john@example.com
- **Password:** viewer123
- **Access:** Browse and subscribe to content

---

## 🎯 Common Tasks

### Upload a Video (via API)

```bash
# 1. Login first to get token
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sophia@modelhub.com","password":"creator123"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# 2. Upload video
curl -X POST http://localhost:5000/api/videos/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "video=@your-video.mp4" \
  -F "title=My New Video" \
  -F "description=Test video" \
  -F "category=fashion" \
  -F "isPremium=false"
```

### Subscribe to a Creator

```bash
# Get creator ID from /api/videos, then:
curl -X POST http://localhost:5000/api/subscribe/CREATOR_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tier":"basic","paymentMethod":"card"}'
```

### Get User's Subscriptions

```bash
curl http://localhost:5000/api/subscriptions/my \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔧 Troubleshooting

### "MongoDB connection error"
```bash
# Check if MongoDB is running
sudo systemctl status mongod  # Linux
brew services list | grep mongodb  # macOS

# Start if not running
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # macOS
```

### "Port 5000 already in use"
Change port in `.env`:
```env
PORT=5001
```

### "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Need to Reset Database?
```bash
# Connect to MongoDB
mongo

# In MongoDB shell:
use modelhub
db.dropDatabase()
exit

# Reseed
npm run seed
```

---

## 📊 View Platform Stats

Login as admin and access:
```
GET http://localhost:5000/api/admin/stats
Authorization: Bearer ADMIN_TOKEN
```

Response:
```json
{
  "totalUsers": 8,
  "totalVideos": 44,
  "totalSubscriptions": 0,
  "totalViews": 1250000
}
```

---

## 🌐 Connect Frontend to Backend

In your frontend JavaScript:

```javascript
// Base API URL
const API_URL = 'http://localhost:5000/api';

// Login function
async function login(email, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return true;
    }
    return false;
}

// Get videos function
async function getVideos(category = 'all', page = 1) {
    const response = await fetch(
        `${API_URL}/videos?category=${category}&page=${page}&limit=12`
    );
    return await response.json();
}

// Upload video function
async function uploadVideo(formData) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/videos/upload`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData  // FormData with video file
    });
    return await response.json();
}
```

---

## 💡 Next Steps

1. **Test All Endpoints** - Try login, upload, subscribe
2. **Integrate Frontend** - Connect your ModelHub HTML page
3. **Configure Payments** - Set up Stripe for real subscriptions
4. **Deploy** - Move to production server
5. **Add Features** - Video processing, notifications, etc.

---

## 📚 Full Documentation

See `README.md` for:
- Complete API reference
- All endpoints and examples
- Production deployment guide
- Security recommendations
- Advanced configuration

---

**Need Help?** Check the troubleshooting section or the full README.md

**Ready for Production?** See deployment section in README.md
