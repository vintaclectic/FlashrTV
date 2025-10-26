# ModelHub - Premium Model Showcase Platform

A professional video sharing platform designed specifically for the modeling industry, featuring premium subscriptions, content monetization, and creator tools similar to OnlyFans business model.

## 🌟 Features

### For Models (Content Creators)
- ✅ Upload high-quality video portfolios
- 💰 Monetize content through tiered subscriptions (Basic, Premium, VIP)
- 🔒 Mark videos as premium/private content
- 📊 Analytics dashboard with earnings tracking
- ✅ Verified creator badges
- 💳 Direct payment integration (Stripe/PayPal)
- 👥 Build subscriber base
- 📧 Email notifications for new subscribers

### For Viewers
- 🎥 Browse extensive model portfolios
- 🔍 Advanced search and filtering
- 💬 Comment and interact with content
- ❤️ Like and save favorite videos
- 📱 Responsive mobile-friendly design
- ⭐ Subscribe to favorite creators
- 🔔 Get notifications for new content

### For Admins
- 📊 Platform analytics dashboard
- 👤 User management
- 🎬 Content moderation
- 💸 Transaction monitoring
- 📈 Revenue reporting

## 🏗️ Architecture

### Backend Stack
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Multer** - File uploads
- **Bcrypt** - Password hashing

### Key Features Implemented
- RESTful API architecture
- JWT-based authentication
- Role-based access control (Viewer, Creator, Admin)
- Premium content protection
- Subscription management system
- Video upload and streaming
- Comment system
- Like/dislike functionality
- Search and filtering

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Step 1: Clone and Install

```bash
# Navigate to project directory
cd modelhub-backend

# Install dependencies
npm install
```

### Step 2: Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/modelhub
JWT_SECRET=your-super-secret-key-here
STRIPE_SECRET_KEY=your_stripe_key
# ... (see .env.example for all options)
```

### Step 3: Database Setup

Make sure MongoDB is running, then seed the database:

```bash
# Start MongoDB (if not running)
mongod

# In another terminal, seed the database
npm run seed
```

This will create:
- Sample admin account
- 5 creator accounts (models)
- 2 viewer accounts
- 44 sample videos
- Sample comments

### Step 4: Create Required Directories

```bash
mkdir -p uploads/videos uploads/thumbnails uploads/avatars
```

### Step 5: Start the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

Server will start on `http://localhost:5000`

## 🔑 Sample Accounts

After seeding, you can login with:

**Admin Account:**
- Email: `admin@modelhub.com`
- Password: `admin123`

**Premium Creator:**
- Email: `sophia@modelhub.com`
- Password: `creator123`

**Viewer:**
- Email: `john@example.com`
- Password: `viewer123`

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register     - Register new user
POST   /api/auth/login        - Login user
GET    /api/auth/me          - Get current user (requires auth)
```

### Videos
```
GET    /api/videos                    - Get all videos (with filters)
GET    /api/videos/:videoId           - Get single video
POST   /api/videos/upload             - Upload video (requires auth)
GET    /api/videos/:videoId/stream    - Stream video (requires auth + premium check)
POST   /api/videos/:videoId/like      - Like/unlike video (requires auth)
```

### Comments
```
GET    /api/videos/:videoId/comments  - Get video comments
POST   /api/videos/:videoId/comments  - Add comment (requires auth)
```

### Subscriptions
```
POST   /api/subscribe/:creatorId      - Subscribe to creator (requires auth)
GET    /api/subscriptions/my          - Get user's subscriptions (requires auth)
DELETE /api/subscriptions/:id         - Cancel subscription (requires auth)
```

### Users
```
GET    /api/users/:userId             - Get user profile
PUT    /api/users/profile             - Update profile (requires auth)
```

### Admin
```
GET    /api/admin/stats               - Get platform statistics (admin only)
```

## 🎯 API Usage Examples

### Register New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newmodel",
    "email": "newmodel@example.com",
    "password": "securepass123",
    "accountType": "creator"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sophia@modelhub.com",
    "password": "creator123"
  }'
```

### Get Videos with Filters
```bash
curl "http://localhost:5000/api/videos?category=fashion&page=1&limit=12"
```

### Upload Video (multipart/form-data)
```bash
curl -X POST http://localhost:5000/api/videos/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "video=@/path/to/video.mp4" \
  -F "thumbnail=@/path/to/thumbnail.jpg" \
  -F "title=My New Video" \
  -F "description=Video description" \
  -F "category=fashion" \
  -F "isPremium=true"
```

## 💳 Payment Integration Setup

### Stripe Setup (Recommended)

1. Sign up at [Stripe Dashboard](https://dashboard.stripe.com)
2. Get your API keys
3. Add to `.env`:
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

4. Set up webhook endpoint for subscription events:
```
https://yourdomain.com/api/webhooks/stripe
```

### PayPal Setup (Alternative)

1. Sign up at [PayPal Developer](https://developer.paypal.com)
2. Create an app
3. Add credentials to `.env`:
```env
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret
```

## 📁 Project Structure

```
modelhub-backend/
├── models/
│   ├── User.js              # User model with roles
│   ├── Video.js             # Video model with premium flags
│   ├── Comment.js           # Comment model
│   └── Subscription.js      # Subscription model
├── scripts/
│   └── seedDatabase.js      # Database seeder
├── uploads/                 # File storage
│   ├── videos/
│   ├── thumbnails/
│   └── avatars/
├── server.js                # Main server file
├── package.json             # Dependencies
├── .env.example            # Environment variables template
└── README.md               # This file
```

## 🔐 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Premium content protection
- ✅ Input validation
- ✅ File type validation
- ✅ File size limits
- ⚠️ Recommended: Add rate limiting (included in dependencies)
- ⚠️ Recommended: Add helmet for security headers

## 🚀 Production Deployment

### Recommendations for Production:

1. **Video Storage**: Use AWS S3 or similar cloud storage
   - Current setup stores files locally (not scalable)
   - Implement S3 upload in video upload route

2. **Video Processing**: Add FFmpeg for transcoding
   - Convert videos to multiple resolutions
   - Generate thumbnails automatically
   - Optimize for streaming

3. **CDN**: Use CloudFront or similar for video delivery

4. **Database**: Use MongoDB Atlas (cloud)
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/modelhub
   ```

5. **Security**:
   - Enable HTTPS (SSL certificate)
   - Add rate limiting
   - Implement CSRF protection
   - Add request validation middleware

6. **Monitoring**:
   - Set up error logging (Winston/Sentry)
   - Add analytics
   - Monitor server performance

7. **Email Service**: Configure Nodemailer with:
   - SendGrid
   - Amazon SES
   - Mailgun

## 🛠️ Development Roadmap

### Phase 1: MVP (Current)
- ✅ User authentication
- ✅ Video upload/streaming
- ✅ Basic subscriptions
- ✅ Comments

### Phase 2: Enhanced Features
- [ ] Real payment processing (Stripe/PayPal)
- [ ] Video transcoding
- [ ] Direct messaging
- [ ] Push notifications
- [ ] Advanced analytics

### Phase 3: Advanced Features
- [ ] Live streaming
- [ ] Pay-per-view content
- [ ] Tipping system
- [ ] Custom watermarks
- [ ] Mobile apps (React Native)

## 🧪 Testing

```bash
# Run tests
npm test

# Watch mode
npm run test:watch
```

## 📱 Frontend Integration

Connect your frontend (ModelHub HTML) to this backend:

```javascript
// Example: Login
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

const data = await response.json();
localStorage.setItem('token', data.token);

// Example: Get videos
const videos = await fetch('http://localhost:5000/api/videos', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

### Port Already in Use
```bash
# Change PORT in .env file or:
PORT=5001 npm start
```

### File Upload Issues
```bash
# Ensure directories exist
mkdir -p uploads/videos uploads/thumbnails uploads/avatars

# Check permissions
chmod 755 uploads/
```

## 📄 License

MIT License - feel free to use for commercial or personal projects

## 🤝 Support

For issues or questions:
- Open an issue on GitHub
- Email: support@modelhub.com

## 🎓 Next Steps

1. **Test the API** using Postman or curl
2. **Connect frontend** to backend endpoints
3. **Configure payment** processing
4. **Set up video storage** (S3 recommended)
5. **Deploy to production** (AWS, DigitalOcean, Heroku)

---

Built with ❤️ for the modeling industry
