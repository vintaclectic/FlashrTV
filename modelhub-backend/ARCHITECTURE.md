# ModelHub System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│  Web Browser (HTML/CSS/JS)                                       │
│  ├─ modelhub-platform.html (Frontend UI)                        │
│  ├─ modelhub-api.js (API Client)                                │
│  └─ localStorage (Token & User Data)                            │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS/REST API
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
├─────────────────────────────────────────────────────────────────┤
│  Node.js + Express Server (Port 5000)                           │
│  ├─ Authentication Middleware (JWT)                              │
│  ├─ Authorization Middleware (Role-based)                        │
│  ├─ File Upload Middleware (Multer)                             │
│  └─ Premium Access Middleware                                    │
│                                                                   │
│  API Routes:                                                      │
│  ├─ /api/auth/*         (Registration, Login)                   │
│  ├─ /api/videos/*       (CRUD, Stream, Like)                    │
│  ├─ /api/subscribe/*    (Subscriptions)                         │
│  ├─ /api/users/*        (Profiles)                              │
│  └─ /api/admin/*        (Platform Stats)                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                │
├─────────────────────────────────────────────────────────────────┤
│  MongoDB Database                                                 │
│  ├─ users          (User accounts & profiles)                   │
│  ├─ videos         (Video metadata)                             │
│  ├─ comments       (Video comments)                             │
│  └─ subscriptions  (Creator subscriptions)                      │
└─────────────────────────────────────────────────────────────────┘
                         
┌─────────────────────────────────────────────────────────────────┐
│                       STORAGE LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│  Local File System (Development)                                 │
│  ├─ /uploads/videos/      (Video files)                         │
│  ├─ /uploads/thumbnails/  (Thumbnails)                          │
│  └─ /uploads/avatars/     (Profile pictures)                    │
│                                                                   │
│  AWS S3 (Production - Recommended)                               │
│  └─ CloudFront CDN (Video delivery)                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Request Flow

### Example: User Watches Premium Video

```
1. User clicks video thumbnail
   │
   ▼
2. Frontend sends GET /api/videos/:id
   │
   ▼
3. Server validates JWT token
   │
   ▼
4. Check if video is premium
   │
   ├─ If FREE → Return video data
   │
   └─ If PREMIUM →
      │
      ▼
   5. Check user subscription
      │
      ├─ Has active subscription → Grant access
      │
      └─ No subscription → Return 403 error
         │
         ▼
      6. Frontend shows "Subscribe to view"
```

### Example: Creator Uploads Video

```
1. Creator selects video file
   │
   ▼
2. Frontend creates FormData with:
   - Video file
   - Thumbnail
   - Title, description, category
   - isPremium flag
   │
   ▼
3. POST /api/videos/upload
   │
   ▼
4. Server validates:
   - JWT token
   - User is creator
   - File type
   - File size
   │
   ▼
5. Multer saves files to disk
   │
   ▼
6. Create video document in MongoDB
   │
   ▼
7. Update creator's upload count
   │
   ▼
8. Return video data to frontend
   │
   ▼
9. Frontend shows success message
```

---

## 💾 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  accountType: 'viewer' | 'creator' | 'admin',
  avatar: String (URL),
  bio: String,
  isPremiumCreator: Boolean,
  subscriptionPrices: {
    basic: Number,
    premium: Number,
    vip: Number
  },
  subscriberCount: Number,
  uploadsCount: Number,
  earnings: Number,
  isVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Videos Collection
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  videoUrl: String,
  thumbnailUrl: String,
  duration: String,
  category: String,
  tags: [String],
  uploadedBy: ObjectId (ref: User),
  isPremium: Boolean,
  requiredSubscriptionTier: 'basic' | 'premium' | 'vip',
  views: Number,
  likes: Number,
  likedBy: [ObjectId],
  status: 'published' | 'private' | 'processing',
  quality: '720p' | '1080p' | '4K',
  createdAt: Date,
  updatedAt: Date
}
```

### Subscriptions Collection
```javascript
{
  _id: ObjectId,
  subscriber: ObjectId (ref: User),
  subscribedTo: ObjectId (ref: User),
  tier: 'basic' | 'premium' | 'vip',
  price: Number,
  status: 'active' | 'cancelled' | 'expired',
  startDate: Date,
  expiresAt: Date,
  autoRenew: Boolean,
  paymentHistory: [{
    amount: Number,
    date: Date,
    status: String,
    transactionId: String
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Comments Collection
```javascript
{
  _id: ObjectId,
  videoId: ObjectId (ref: Video),
  userId: ObjectId (ref: User),
  text: String,
  likes: Number,
  likedBy: [ObjectId],
  isEdited: Boolean,
  isDeleted: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔐 Authentication Flow

```
┌──────────────┐
│   Register   │
└──────┬───────┘
       │
       ▼
┌─────────────────────────┐
│ Hash password (bcrypt)  │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Store user in MongoDB   │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Generate JWT token      │
│ (contains: id, username,│
│  accountType)           │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Return token to client  │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Store in localStorage   │
└─────────────────────────┘

For subsequent requests:
┌─────────────────────────┐
│ Include token in header:│
│ Authorization: Bearer   │
│ <token>                 │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Server verifies token   │
│ jwt.verify(token)       │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Attach user to request  │
│ req.user = decoded      │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Process request         │
└─────────────────────────┘
```

---

## 💰 Subscription System Flow

```
User wants to view premium content
           │
           ▼
Check: Does user have subscription?
           │
           ├─ YES → Grant access
           │
           └─ NO →
              │
              ▼
      Show subscription tiers
              │
              ▼
      User selects tier (Basic/Premium/VIP)
              │
              ▼
      [Payment Processing]
      (Stripe/PayPal integration)
              │
              ▼
      Payment successful?
              │
              ├─ YES →
              │  │
              │  ▼
              │  Create subscription record
              │  │
              │  ▼
              │  Update creator's subscriber count
              │  │
              │  ▼
              │  Grant access to content
              │
              └─ NO →
                 │
                 ▼
                 Show error message
```

---

## 📊 Premium Content Access Control

```javascript
// Middleware checks:
1. Is video premium?
   └─ NO → Allow access
   └─ YES → Continue to step 2

2. Is user the video owner?
   └─ YES → Allow access
   └─ NO → Continue to step 3

3. Does user have active subscription?
   └─ Check subscriptions collection:
      - subscriber = user ID
      - subscribedTo = video owner ID
      - status = 'active'
      - expiresAt > now
   
   └─ Has subscription → Allow access
   └─ No subscription → Return 403 error
```

---

## 🚀 Scalability Considerations

### Current Setup (MVP)
- Single server (Node.js)
- Local file storage
- MongoDB on same machine

### Production Scaling

#### Horizontal Scaling
```
┌─────────────┐
│ Load        │
│ Balancer    │
│ (nginx)     │
└──────┬──────┘
       │
       ├──────┬──────┬──────┐
       ▼      ▼      ▼      ▼
    ┌────┐ ┌────┐ ┌────┐ ┌────┐
    │API │ │API │ │API │ │API │
    │ 1  │ │ 2  │ │ 3  │ │ 4  │
    └──┬─┘ └──┬─┘ └──┬─┘ └──┬─┘
       └──────┴──────┴──────┘
              │
              ▼
       ┌─────────────┐
       │   MongoDB   │
       │   Cluster   │
       └─────────────┘
```

#### Cloud Storage
```
┌──────────────┐
│   Frontend   │
└──────┬───────┘
       │
       ▼
┌──────────────┐     ┌─────────────┐
│  API Server  │────▶│   AWS S3    │
└──────┬───────┘     │  (Storage)  │
       │             └──────┬──────┘
       │                    │
       ▼                    ▼
┌──────────────┐     ┌─────────────┐
│   MongoDB    │     │ CloudFront  │
└──────────────┘     │    (CDN)    │
                     └─────────────┘
```

---

## 🔧 Technology Stack

### Backend
- **Runtime:** Node.js v16+
- **Framework:** Express.js v4.18+
- **Database:** MongoDB v5+
- **ODM:** Mongoose v7+
- **Auth:** JWT (jsonwebtoken)
- **Password:** bcryptjs
- **File Upload:** Multer
- **CORS:** cors

### Recommended Additions
- **Payments:** Stripe / PayPal SDK
- **Email:** Nodemailer + SendGrid
- **Video Processing:** FFmpeg
- **Caching:** Redis
- **Queue:** Bull
- **Monitoring:** PM2, Sentry
- **Testing:** Jest, Supertest

### Infrastructure (Production)
- **Hosting:** AWS EC2, DigitalOcean, Heroku
- **Database:** MongoDB Atlas
- **Storage:** AWS S3
- **CDN:** CloudFront
- **Email:** SendGrid, AWS SES
- **Domain:** Route53, Namecheap
- **SSL:** Let's Encrypt

---

## 📈 Performance Optimization

### Current
- Direct database queries
- Local file storage
- No caching

### Recommended
```
┌──────────────┐
│   Request    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Redis      │ ◄── Check cache first
│   Cache      │
└──────┬───────┘
       │ Cache miss
       ▼
┌──────────────┐
│   MongoDB    │ ◄── Query database
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Store in    │
│  Cache       │
└──────────────┘
```

### Optimization Strategies
1. **Database Indexing**
   - Index on uploadedBy + createdAt
   - Index on category + views
   - Text index on title + description

2. **Video Delivery**
   - Use CDN for video streaming
   - Multiple quality versions (720p, 1080p, 4K)
   - Adaptive bitrate streaming (HLS)

3. **API Optimization**
   - Implement pagination
   - Rate limiting
   - Response compression (gzip)
   - Query result caching

---

## 🎯 Development vs Production

| Feature | Development | Production |
|---------|------------|------------|
| Database | Local MongoDB | MongoDB Atlas |
| File Storage | Local disk | AWS S3 |
| Video Delivery | Direct stream | CloudFront CDN |
| Payments | Test mode | Live mode |
| HTTPS | Optional | Required |
| Error Logging | Console | Sentry/CloudWatch |
| Email | Console log | SendGrid/SES |
| Domain | localhost:5000 | modelhub.com |

---

This architecture provides a solid foundation for ModelHub and can scale from MVP to millions of users!
