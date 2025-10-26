# Developer Guide

Complete guide for developers contributing to FlashrTV.

## Table of Contents

1. [Development Setup](#development-setup)
2. [Project Architecture](#project-architecture)
3. [Code Structure](#code-structure)
4. [Frontend Development](#frontend-development)
5. [Backend Development](#backend-development)
6. [Database Operations](#database-operations)
7. [Adding New Features](#adding-new-features)
8. [Testing](#testing)
9. [Deployment](#deployment)
10. [Contributing](#contributing)

---

## Development Setup

### Prerequisites

- Node.js 14+
- MongoDB 4+
- Git
- Code editor (VS Code recommended)

### Clone Repository

```bash
git clone https://github.com/yourusername/FlashrTV.git
cd FlashrTV
```

### Install Dependencies

```bash
# Backend
cd modelhub-backend
npm install

# Frontend (if using build tools)
cd ..
npm install  # if package.json exists
```

### Environment Variables

Create `.env` in `modelhub-backend/`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/flashrtv
JWT_SECRET=your-development-secret-key
NODE_ENV=development
```

### Start Development Servers

```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: Backend
cd modelhub-backend
npm run dev

# Terminal 3: Frontend
npx http-server -p 8000
```

### Development Tools

**Recommended VS Code Extensions**:
- ESLint
- Prettier
- MongoDB for VS Code
- REST Client
- Live Server

**Browser DevTools**:
- Chrome DevTools
- Firefox Developer Tools
- Network tab for API debugging
- Console for frontend errors

---

## Project Architecture

### High-Level Architecture

```
┌─────────────────┐
│   Frontend      │
│  (HTML/CSS/JS)  │
└────────┬────────┘
         │
         │ HTTP/Fetch API
         ▼
┌─────────────────┐
│   Backend       │
│  (Express.js)   │
└────────┬────────┘
         │
         │ Mongoose ODM
         ▼
┌─────────────────┐
│   Database      │
│   (MongoDB)     │
└─────────────────┘
```

### Technology Stack

**Frontend**:
- Pure HTML5, CSS3, JavaScript (ES6+)
- No framework dependencies
- Fetch API for HTTP requests
- localStorage for client-side data

**Backend**:
- Node.js runtime
- Express.js web framework
- Mongoose for MongoDB
- JWT for authentication
- Multer for file uploads
- bcrypt for password hashing

**Database**:
- MongoDB NoSQL database
- Collections: users, videos, comments, albums
- Indexes for search optimization

### Request Flow

1. **User Action** → Frontend event handler
2. **Frontend** → Makes API call via fetch()
3. **Backend** → Receives request, validates auth
4. **Middleware** → Authentication, file upload handling
5. **Controller** → Business logic, database operations
6. **Database** → CRUD operations via Mongoose
7. **Response** → JSON data back to frontend
8. **Frontend** → Updates UI with response data

---

## Code Structure

### Directory Layout

```
FlashrTV/
├── index.html                    # Main frontend HTML
├── app.js                        # Frontend JavaScript (1100+ lines)
├── modelhub-backend/             # Backend server
│   ├── server.js                 # Express server (875 lines)
│   ├── models/                   # Mongoose models
│   │   ├── User.js               # User schema
│   │   ├── Video.js              # Video schema
│   │   ├── Comment.js            # Comment schema
│   │   └── Album.js              # Album schema
│   ├── uploads/                  # Uploaded files
│   │   ├── videos/               # Video files
│   │   ├── thumbnails/           # Thumbnail images
│   │   ├── avatars/              # User avatars
│   │   └── covers/               # Cover images
│   ├── package.json              # Backend dependencies
│   └── .env                      # Environment variables (not in git)
├── README.md                     # Project overview
├── INSTALLATION.md               # Setup guide
├── FEATURES.md                   # Feature documentation
├── API.md                        # API reference
├── DATABASE.md                   # Database schema
├── USER_GUIDE.md                 # User instructions
└── DEVELOPER_GUIDE.md            # This file
```

### Frontend Structure

**index.html**:
- Page structure
- All UI components
- CSS styles (embedded)
- No external CSS files

**app.js**:
- All JavaScript logic
- API configuration
- Authentication functions
- Page navigation
- Video upload/playback
- Search and filtering
- User interactions

### Backend Structure

**server.js**:
- Express app configuration
- Middleware setup
- All API routes
- Database connection
- Error handling

**models/**:
- Mongoose schemas
- Model methods
- Validation rules
- Indexes

---

## Frontend Development

### Code Organization

The frontend is organized into functional sections:

1. **Configuration** (lines 1-10)
2. **Authentication** (lines 11-200)
3. **Navigation** (lines 201-300)
4. **Video Display** (lines 301-500)
5. **Video Upload** (lines 501-600)
6. **Video Player** (lines 601-850)
7. **Search** (lines 851-950)
8. **Profile Management** (lines 951-1100)
9. **Helper Functions** (lines 1101+)

### API Configuration

**Location**: `app.js:1-10`

```javascript
const API_URL = 'http://localhost:5000/api';

// Get auth token
function getAuthToken() {
    return localStorage.getItem('token');
}

// Set auth headers
function getAuthHeaders() {
    const token = getAuthToken();
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}
```

### Making API Calls

**Pattern**:
```javascript
async function apiCall() {
    try {
        const response = await fetch(`${API_URL}/endpoint`, {
            method: 'GET/POST/PUT/DELETE',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)  // for POST/PUT
        });

        if (!response.ok) {
            throw new Error('Request failed');
        }

        const data = await response.json();
        // Handle success
    } catch (error) {
        console.error('Error:', error);
        // Handle error
    }
}
```

### Authentication Flow

**Login**:
```javascript
async function handleLogin(email, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    // Store token and user
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    // Update UI
    updateAuthUI();
    showHomePage();
}
```

**Logout**:
```javascript
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthUI();
    showHomePage();
}
```

### Navigation System

**Single Page Application**:
```javascript
function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
    });

    // Show selected page
    document.getElementById(pageName).classList.remove('hidden');
}

function showHomePage() {
    showPage('homePage');
    loadVideos();
}

function showVideoPlayer(videoId) {
    showPage('videoPlayerPage');
    loadVideoPlayer(videoId);
}
```

### Form Handling

**Example - Video Upload**:
```javascript
async function handleUpload() {
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('thumbnail', thumbnailFile);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('visibility', visibility);
    formData.append('tags', JSON.stringify(tags));

    const response = await fetch(`${API_URL}/videos/upload`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${getAuthToken()}`
        },
        body: formData
    });

    const result = await response.json();
    // Handle response
}
```

### Dynamic Content Rendering

**Example - Video Grid**:
```javascript
function displayVideos(videos) {
    const grid = document.getElementById('videoGrid');

    if (videos.length === 0) {
        grid.innerHTML = '<p>No videos found</p>';
        return;
    }

    grid.innerHTML = videos.map(video => `
        <div class="video-card" onclick="showVideoPlayer('${video._id}')">
            <img src="${video.thumbnailUrl}" alt="${video.title}">
            <h3>${video.title}</h3>
            <p>${video.uploadedBy.username}</p>
            <span>${video.views} views</span>
        </div>
    `).join('');
}
```

### Error Handling

```javascript
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);

    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}
```

---

## Backend Development

### Server Setup

**Location**: `modelhub-backend/server.js:1-50`

```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Database connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
```

### Middleware

**Authentication Middleware**:
```javascript
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }

        req.user = user;
        next();
    });
}
```

**Optional Authentication**:
```javascript
function optionalAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (!err) {
                req.user = user;
            }
        });
    }

    next();
}
```

**File Upload Middleware**:
```javascript
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === 'video') {
            cb(null, 'uploads/videos/');
        } else if (file.fieldname === 'thumbnail') {
            cb(null, 'uploads/thumbnails/');
        } else if (file.fieldname === 'avatar') {
            cb(null, 'uploads/avatars/');
        }
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + file.originalname;
        cb(null, file.fieldname + '-' + uniqueSuffix);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});
```

### Route Handlers

**Pattern**:
```javascript
app.get('/api/endpoint', optionalAuth, async (req, res) => {
    try {
        // 1. Extract parameters
        const { param } = req.query;

        // 2. Validate input
        if (!param) {
            return res.status(400).json({ error: 'Missing parameter' });
        }

        // 3. Database operations
        const result = await Model.find({ param });

        // 4. Process data
        const processed = result.map(item => item.toJSON());

        // 5. Send response
        res.json({ data: processed });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});
```

### Database Operations

**Creating Documents**:
```javascript
app.post('/api/videos/upload', authenticateToken, upload.fields([...]), async (req, res) => {
    try {
        const video = new Video({
            title: req.body.title,
            description: req.body.description,
            videoUrl: `/uploads/videos/${req.files.video[0].filename}`,
            uploadedBy: req.user.id,
            category: req.body.category,
            visibility: req.body.visibility
        });

        await video.save();

        res.status(201).json({
            message: 'Video uploaded',
            video: video
        });
    } catch (error) {
        res.status(500).json({ error: 'Upload failed' });
    }
});
```

**Querying with Population**:
```javascript
app.get('/api/videos/:videoId', optionalAuth, async (req, res) => {
    try {
        const video = await Video.findById(req.params.videoId)
            .populate('uploadedBy', 'username avatar followerCount');

        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        res.json(video);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});
```

**Updating Documents**:
```javascript
app.put('/api/users/profile', authenticateToken, async (req, res) => {
    try {
        const { bio, website, instagram, twitter } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                bio,
                website,
                'socialLinks.instagram': instagram,
                'socialLinks.twitter': twitter
            },
            { new: true }
        );

        res.json({ message: 'Profile updated', user });
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
});
```

**Deleting Documents**:
```javascript
app.delete('/api/videos/:videoId', authenticateToken, async (req, res) => {
    try {
        const video = await Video.findById(req.params.videoId);

        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        if (video.uploadedBy.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await video.remove();

        res.json({ message: 'Video deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Delete failed' });
    }
});
```

---

## Database Operations

### Creating Models

**Location**: `modelhub-backend/models/`

**Pattern**:
```javascript
const mongoose = require('mongoose');

const modelSchema = new mongoose.Schema({
    field: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        maxlength: 100
    }
}, {
    timestamps: true
});

// Indexes
modelSchema.index({ field: 'text' });

// Methods
modelSchema.methods.customMethod = function() {
    // Custom logic
};

module.exports = mongoose.model('ModelName', modelSchema);
```

### Query Optimization

**Use Indexes**:
```javascript
// Define indexes in schema
videoSchema.index({ category: 1, createdAt: -1 });

// Query uses index automatically
Video.find({ category: 'fashion' }).sort({ createdAt: -1 });
```

**Select Specific Fields**:
```javascript
// Only fetch needed fields
const videos = await Video.find()
    .select('title thumbnailUrl views likes')
    .limit(20);
```

**Lean Queries**:
```javascript
// Return plain JavaScript objects (faster)
const videos = await Video.find().lean();
```

**Pagination**:
```javascript
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 20;
const skip = (page - 1) * limit;

const videos = await Video.find()
    .skip(skip)
    .limit(limit);

const total = await Video.countDocuments();

res.json({
    videos,
    page,
    totalPages: Math.ceil(total / limit)
});
```

---

## Adding New Features

### Feature Development Workflow

1. **Plan the Feature**
   - Define requirements
   - Design database schema changes
   - Plan API endpoints
   - Design UI/UX

2. **Backend Implementation**
   - Update models if needed
   - Create API endpoints
   - Add validation
   - Test with REST client

3. **Frontend Implementation**
   - Add UI components to HTML
   - Add styles to CSS
   - Implement JavaScript logic
   - Connect to API

4. **Testing**
   - Test all edge cases
   - Verify error handling
   - Check authentication
   - Test on different browsers

5. **Documentation**
   - Update relevant docs
   - Add API documentation
   - Update user guide

### Example: Adding Video Ratings

**1. Update Video Model**:
```javascript
// models/Video.js
const videoSchema = new mongoose.Schema({
    // ... existing fields
    rating: {
        average: { type: Number, default: 0 },
        count: { type: Number, default: 0 }
    },
    ratings: [{
        userId: { type: ObjectId, ref: 'User' },
        score: { type: Number, min: 1, max: 5 }
    }]
});
```

**2. Add API Endpoint**:
```javascript
// server.js
app.post('/api/videos/:videoId/rate', authenticateToken, async (req, res) => {
    try {
        const { score } = req.body;
        const video = await Video.findById(req.params.videoId);

        // Remove existing rating
        video.ratings = video.ratings.filter(
            r => r.userId.toString() !== req.user.id
        );

        // Add new rating
        video.ratings.push({ userId: req.user.id, score });

        // Recalculate average
        const sum = video.ratings.reduce((acc, r) => acc + r.score, 0);
        video.rating.average = sum / video.ratings.length;
        video.rating.count = video.ratings.length;

        await video.save();

        res.json({ message: 'Rating added', rating: video.rating });
    } catch (error) {
        res.status(500).json({ error: 'Rating failed' });
    }
});
```

**3. Add Frontend UI**:
```html
<!-- index.html -->
<div class="rating-widget">
    <span onclick="rateVideo(videoId, 1)">★</span>
    <span onclick="rateVideo(videoId, 2)">★</span>
    <span onclick="rateVideo(videoId, 3)">★</span>
    <span onclick="rateVideo(videoId, 4)">★</span>
    <span onclick="rateVideo(videoId, 5)">★</span>
    <span id="averageRating">0.0</span>
</div>
```

**4. Add Frontend Logic**:
```javascript
// app.js
async function rateVideo(videoId, score) {
    const response = await fetch(`${API_URL}/videos/${videoId}/rate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ score })
    });

    const data = await response.json();
    updateRatingDisplay(data.rating);
}
```

---

## Testing

### Manual Testing

**Test Checklist**:
- [ ] User registration
- [ ] Login/logout
- [ ] Video upload
- [ ] Video playback
- [ ] Search functionality
- [ ] Follow requests
- [ ] Privacy settings
- [ ] Comments
- [ ] Likes
- [ ] Profile editing
- [ ] Analytics

### API Testing

**Using cURL**:
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@test.com","password":"test123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'

# Get videos (with auth)
curl http://localhost:5000/api/videos \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Using Postman**:
1. Import collection
2. Set environment variables
3. Test all endpoints
4. Save test results

### Browser Testing

- Chrome
- Firefox
- Safari
- Edge
- Mobile browsers

### Error Testing

- Invalid inputs
- Missing required fields
- Unauthorized access
- Large file uploads
- Network errors

---

## Deployment

### Production Checklist

- [ ] Set strong JWT_SECRET
- [ ] Use production MongoDB (Atlas)
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up file size limits
- [ ] Implement rate limiting
- [ ] Set up logging
- [ ] Configure backups
- [ ] Set up monitoring

### Environment Variables (Production)

```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/flashrtv
JWT_SECRET=very-strong-secret-key-here
MAX_FILE_SIZE=524288000
ALLOWED_ORIGINS=https://yourdomain.com
```

### Deployment Platforms

**Backend**:
- Heroku
- AWS (EC2, Elastic Beanstalk)
- DigitalOcean
- Google Cloud Platform
- Azure

**Frontend**:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront

**Database**:
- MongoDB Atlas (recommended)
- Self-hosted MongoDB on VPS

### nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
    }

    location /uploads {
        alias /path/to/uploads;
    }
}
```

### PM2 Process Manager

```bash
# Install PM2
npm install -g pm2

# Start backend
cd modelhub-backend
pm2 start server.js --name flashrtv-api

# View logs
pm2 logs flashrtv-api

# Restart
pm2 restart flashrtv-api

# Auto-start on boot
pm2 startup
pm2 save
```

---

## Contributing

### Getting Started

1. **Fork the Repository**
2. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make Changes**
4. **Test Thoroughly**
5. **Commit Changes**
   ```bash
   git commit -m "Add feature: description"
   ```
6. **Push to Fork**
   ```bash
   git push origin feature/your-feature-name
   ```
7. **Create Pull Request**

### Code Style

**JavaScript**:
- Use ES6+ features
- Async/await for asynchronous operations
- Descriptive variable names
- Comment complex logic
- 4-space indentation

**Example**:
```javascript
// Good
async function loadUserVideos(userId) {
    try {
        const response = await fetch(`${API_URL}/users/${userId}`);
        const data = await response.json();
        return data.videos;
    } catch (error) {
        console.error('Failed to load videos:', error);
        return [];
    }
}

// Avoid
function getUserVids(id) {
    fetch(API_URL+'/users/'+id).then(r=>r.json()).then(d=>console.log(d));
}
```

### Git Commit Messages

**Format**:
```
type: Short description

Longer description if needed

- Bullet points for details
- Multiple changes
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

**Examples**:
```
feat: Add video rating system

- Add rating field to Video model
- Create rating API endpoint
- Implement rating UI component

fix: Correct follow request bug

Private videos were not showing for approved followers.
Updated canUserAccess method to properly check followers array.

docs: Update API documentation

Add documentation for new rating endpoints
```

### Pull Request Guidelines

- Clear title and description
- Reference related issues
- Include screenshots for UI changes
- Ensure all tests pass
- Update documentation
- Respond to review comments

---

## Additional Resources

### Learning Resources

**JavaScript**:
- MDN Web Docs
- JavaScript.info
- ES6 Features

**Node.js**:
- Node.js Documentation
- Express.js Guide

**MongoDB**:
- MongoDB University
- Mongoose Documentation

**Git**:
- Git Documentation
- GitHub Guides

### Tools

- **VS Code**: Primary editor
- **Postman**: API testing
- **MongoDB Compass**: Database GUI
- **Chrome DevTools**: Debugging

### Community

- GitHub Issues
- Discord Server (if available)
- Stack Overflow

---

**Happy coding!**
