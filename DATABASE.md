# Database Documentation

Complete database schema and models documentation for FlashrTV.

## Table of Contents

1. [Database Overview](#database-overview)
2. [User Model](#user-model)
3. [Video Model](#video-model)
4. [Comment Model](#comment-model)
5. [Album Model](#album-model)
6. [Relationships](#relationships)
7. [Indexes](#indexes)
8. [Methods and Virtuals](#methods-and-virtuals)

## Database Overview

### Technology
- **Database**: MongoDB (NoSQL document database)
- **ODM**: Mongoose (MongoDB object modeling)
- **Connection**: `mongodb://localhost:27017/flashrtv`

### Collections

1. **users** - User accounts and profiles
2. **videos** - Uploaded video content
3. **comments** - Video comments
4. **albums** - Video collections

### Design Principles

- **Embedded vs Referenced**: Related data uses references (ObjectId) for flexibility
- **Denormalization**: Counts (followers, views, likes) stored for performance
- **Indexes**: Text search and query optimization
- **Timestamps**: Automatic createdAt/updatedAt on all models

---

## User Model

### Location
`modelhub-backend/models/User.js`

### Schema

```javascript
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    accountType: {
        type: String,
        enum: ['viewer', 'creator', 'admin'],
        default: 'viewer'
    },
    avatar: {
        type: String,
        default: '/uploads/avatars/default-avatar.png'
    },
    bio: {
        type: String,
        maxlength: 500,
        default: ''
    },
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    pendingFollowers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    followerCount: {
        type: Number,
        default: 0
    },
    followingCount: {
        type: Number,
        default: 0
    },
    uploadsCount: {
        type: Number,
        default: 0
    },
    totalViews: {
        type: Number,
        default: 0
    },
    coverImage: {
        type: String,
        default: '/uploads/covers/default-cover.jpg'
    },
    website: String,
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationStatus: {
        type: String,
        enum: ['none', 'pending', 'approved', 'rejected'],
        default: 'none'
    },
    verificationDocuments: [{
        type: String // URLs to uploaded ID documents
    }],
    socialLinks: {
        instagram: String,
        twitter: String,
        website: String
    },
    preferences: {
        emailNotifications: {
            type: Boolean,
            default: true
        },
        newSubscribers: {
            type: Boolean,
            default: true
        },
        comments: {
            type: Boolean,
            default: true
        },
        likes: {
            type: Boolean,
            default: false
        }
    },
    lastLogin: {
        type: Date,
        default: Date.now
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isBanned: {
        type: Boolean,
        default: false
    },
    banReason: String
}, {
    timestamps: true
});
```

### Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `username` | String | Unique username, 3-30 characters |
| `email` | String | Unique email address, lowercase |
| `password` | String | Hashed password (bcrypt) |
| `accountType` | String | User role: viewer, creator, or admin |
| `avatar` | String | URL to avatar image |
| `bio` | String | User biography, max 500 characters |
| `followers` | Array[ObjectId] | Users following this user (approved) |
| `following` | Array[ObjectId] | Users this user follows |
| `pendingFollowers` | Array[ObjectId] | Pending follow requests |
| `followerCount` | Number | Count of followers (denormalized) |
| `followingCount` | Number | Count of following (denormalized) |
| `uploadsCount` | Number | Count of uploaded videos |
| `totalViews` | Number | Total views across all videos |
| `coverImage` | String | URL to cover image |
| `website` | String | Personal website URL |
| `isVerified` | Boolean | Verification badge status |
| `verificationStatus` | String | Verification process status |
| `verificationDocuments` | Array[String] | URLs to verification documents |
| `socialLinks` | Object | Social media links |
| `preferences` | Object | User notification preferences |
| `lastLogin` | Date | Last login timestamp |
| `isActive` | Boolean | Account active status |
| `isBanned` | Boolean | Ban status |
| `banReason` | String | Reason for ban |

### Indexes

```javascript
userSchema.index({ username: 'text', email: 'text' });
```

### Methods

#### getPublicProfile()

Returns public user profile information (excludes sensitive data).

**Location**: `modelhub-backend/models/User.js:127-142`

```javascript
userSchema.methods.getPublicProfile = function() {
    return {
        id: this._id,
        username: this.username,
        avatar: this.avatar,
        bio: this.bio,
        coverImage: this.coverImage,
        followerCount: this.followerCount,
        followingCount: this.followingCount,
        uploadsCount: this.uploadsCount,
        isVerified: this.isVerified,
        socialLinks: this.socialLinks,
        website: this.website,
        createdAt: this.createdAt
    };
};
```

---

## Video Model

### Location
`modelhub-backend/models/Video.js`

### Schema

```javascript
const videoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    description: {
        type: String,
        maxlength: 5000
    },
    videoUrl: {
        type: String,
        required: true
    },
    thumbnailUrl: {
        type: String,
        default: '/uploads/thumbnails/default-thumbnail.jpg'
    },
    duration: {
        type: String,
        default: '0:00'
    },
    category: {
        type: String,
        required: true,
        enum: [
            'all',
            'trending',
            'new',
            'female',
            'male',
            'fashion',
            'fitness',
            'commercial',
            'premium',
            'editorial',
            'lifestyle',
            'beauty'
        ]
    },
    tags: [{
        type: String,
        trim: true
    }],
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    albumId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Album',
        default: null
    },
    views: {
        type: Number,
        default: 0
    },
    likes: {
        type: Number,
        default: 0
    },
    likedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    commentCount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['processing', 'published', 'private', 'unlisted', 'removed'],
        default: 'published'
    },
    visibility: {
        type: String,
        enum: ['public', 'unlisted', 'private'],
        default: 'public'
    },
    isAgeRestricted: {
        type: Boolean,
        default: false
    },
    modelInfo: {
        models: [{
            name: String,
            portfolio: String
        }],
        photographer: String,
        location: String,
        shootDate: Date
    },
    quality: {
        type: String,
        enum: ['720p', '1080p', '4K', '8K'],
        default: '1080p'
    },
    fileSize: {
        type: Number, // in bytes
        default: 0
    },
    encoding: {
        status: {
            type: String,
            enum: ['pending', 'processing', 'completed', 'failed'],
            default: 'completed'
        },
        formats: [{
            resolution: String,
            url: String,
            size: Number
        }]
    },
    analytics: {
        averageWatchTime: {
            type: Number,
            default: 0
        },
        completionRate: {
            type: Number,
            default: 0
        },
        shares: {
            type: Number,
            default: 0
        },
        saves: {
            type: Number,
            default: 0
        }
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    reportCount: {
        type: Number,
        default: 0
    },
    isReported: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});
```

### Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `title` | String | Video title, max 200 characters |
| `description` | String | Video description, max 5000 characters |
| `videoUrl` | String | Path to video file |
| `thumbnailUrl` | String | Path to thumbnail image |
| `duration` | String | Video duration (formatted) |
| `category` | String | Video category (enum) |
| `tags` | Array[String] | Search tags |
| `uploadedBy` | ObjectId | Reference to User |
| `albumId` | ObjectId | Reference to Album (optional) |
| `views` | Number | View count |
| `likes` | Number | Like count |
| `likedBy` | Array[ObjectId] | Users who liked |
| `commentCount` | Number | Comment count |
| `status` | String | Publishing status |
| `visibility` | String | Privacy level |
| `isAgeRestricted` | Boolean | Age restriction flag |
| `modelInfo` | Object | Model and shoot information |
| `quality` | String | Video quality/resolution |
| `fileSize` | Number | File size in bytes |
| `encoding` | Object | Encoding status and formats |
| `analytics` | Object | Video analytics data |
| `isFeatured` | Boolean | Featured status |
| `reportCount` | Number | Report count |
| `isReported` | Boolean | Reported flag |

### Indexes

```javascript
videoSchema.index({ title: 'text', description: 'text', tags: 'text' });
videoSchema.index({ uploadedBy: 1, createdAt: -1 });
videoSchema.index({ category: 1, createdAt: -1 });
videoSchema.index({ views: -1 });
videoSchema.index({ likes: -1 });
videoSchema.index({ albumId: 1 });
videoSchema.index({ visibility: 1 });
```

### Methods

#### canUserAccess(userId)

Check if user has permission to access video based on visibility settings.

**Location**: `modelhub-backend/models/Video.js:167-189`

```javascript
videoSchema.methods.canUserAccess = async function(userId) {
    // Public videos are accessible to everyone
    if (this.visibility === 'public') return true;

    // Owner can always access their own videos
    if (userId && this.uploadedBy.toString() === userId.toString()) return true;

    // Unlisted videos can be accessed if you have the link
    if (this.visibility === 'unlisted') return true;

    // Private videos only accessible by approved followers
    if (this.visibility === 'private' && userId) {
        const User = mongoose.model('User');
        const creator = await User.findById(this.uploadedBy);

        if (creator && creator.followers.includes(userId)) {
            return true;
        }
    }

    // Default: no access
    return false;
};
```

**Parameters**:
- `userId` (ObjectId): User requesting access

**Returns**: Boolean - true if user can access, false otherwise

**Access Logic**:
1. Public videos → Always accessible
2. Owner's videos → Always accessible to owner
3. Unlisted videos → Accessible to anyone with link
4. Private videos → Only approved followers
5. Default → No access

---

## Comment Model

### Location
`modelhub-backend/models/Comment.js`

### Schema

```javascript
const commentSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true,
        maxlength: 1000
    },
    videoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Video',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
        default: null
    },
    likes: {
        type: Number,
        default: 0
    },
    isEdited: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});
```

### Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `content` | String | Comment text, max 1000 characters |
| `videoId` | ObjectId | Reference to Video |
| `userId` | ObjectId | Reference to User (author) |
| `parentId` | ObjectId | Reference to parent Comment (for replies) |
| `likes` | Number | Comment like count |
| `isEdited` | Boolean | Edit flag |

### Indexes

```javascript
commentSchema.index({ videoId: 1, createdAt: -1 });
commentSchema.index({ userId: 1 });
commentSchema.index({ parentId: 1 });
```

### Comment Threading

Comments support nested replies through the `parentId` field:
- Top-level comments: `parentId = null`
- Replies: `parentId = parent comment's _id`

---

## Album Model

### Location
`modelhub-backend/models/Album.js`

### Schema

```javascript
const albumSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        maxlength: 1000
    },
    coverImage: {
        type: String,
        default: '/uploads/covers/default-album.jpg'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    videoCount: {
        type: Number,
        default: 0
    },
    visibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'public'
    },
    isPublished: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});
```

### Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `title` | String | Album title, max 100 characters |
| `description` | String | Album description, max 1000 characters |
| `coverImage` | String | URL to album cover image |
| `createdBy` | ObjectId | Reference to User (creator) |
| `videoCount` | Number | Count of videos in album |
| `visibility` | String | Public or private |
| `isPublished` | Boolean | Published status |

### Indexes

```javascript
albumSchema.index({ createdBy: 1, createdAt: -1 });
albumSchema.index({ visibility: 1 });
```

---

## Relationships

### Entity Relationship Diagram

```
┌─────────────┐          ┌─────────────┐
│    User     │          │    Video    │
├─────────────┤          ├─────────────┤
│ _id         │◄─────────┤ uploadedBy  │
│ username    │          │ title       │
│ email       │          │ videoUrl    │
│ followers[] │          │ visibility  │
│ following[] │          │ likedBy[]   │
│ pending[]   │          │ albumId     │
└─────────────┘          └─────────────┘
       │                        │
       │                        │
       │                 ┌──────▼──────┐
       │                 │   Comment   │
       │                 ├─────────────┤
       │                 │ _id         │
       └─────────────────┤ userId      │
                         │ videoId     │
                         │ parentId    │
                         └─────────────┘

┌─────────────┐
│    Album    │
├─────────────┤
│ _id         │
│ title       │
│ createdBy   │◄────── User._id
│ visibility  │
└─────────────┘
```

### Relationship Types

#### User ↔ User (Follow System)
- **Type**: Many-to-Many
- **Fields**:
  - `User.followers[]` - Users following this user
  - `User.following[]` - Users this user follows
  - `User.pendingFollowers[]` - Pending follow requests
- **Implementation**: Array of ObjectId references

#### User → Video
- **Type**: One-to-Many
- **Field**: `Video.uploadedBy`
- **Implementation**: ObjectId reference
- **Cascade**: Deleting user should handle associated videos

#### Video ↔ User (Likes)
- **Type**: Many-to-Many
- **Field**: `Video.likedBy[]`
- **Implementation**: Array of ObjectId references

#### Video → Comment
- **Type**: One-to-Many
- **Field**: `Comment.videoId`
- **Implementation**: ObjectId reference

#### User → Comment
- **Type**: One-to-Many
- **Field**: `Comment.userId`
- **Implementation**: ObjectId reference

#### Comment → Comment (Replies)
- **Type**: Self-referencing
- **Field**: `Comment.parentId`
- **Implementation**: Optional ObjectId reference

#### Album → Video
- **Type**: One-to-Many
- **Field**: `Video.albumId`
- **Implementation**: Optional ObjectId reference

#### User → Album
- **Type**: One-to-Many
- **Field**: `Album.createdBy`
- **Implementation**: ObjectId reference

---

## Indexes

### Purpose

Indexes improve query performance for:
- Search operations
- Sorting
- Filtering
- Lookups

### User Indexes

```javascript
{ username: 'text', email: 'text' }  // Text search
```

### Video Indexes

```javascript
{ title: 'text', description: 'text', tags: 'text' }  // Full-text search
{ uploadedBy: 1, createdAt: -1 }                       // User's videos
{ category: 1, createdAt: -1 }                          // Category filtering
{ views: -1 }                                           // Sort by views
{ likes: -1 }                                           // Sort by likes
{ albumId: 1 }                                          // Album videos
{ visibility: 1 }                                       // Privacy filtering
```

### Comment Indexes

```javascript
{ videoId: 1, createdAt: -1 }  // Video's comments
{ userId: 1 }                   // User's comments
{ parentId: 1 }                 // Comment replies
```

### Album Indexes

```javascript
{ createdBy: 1, createdAt: -1 }  // User's albums
{ visibility: 1 }                 // Privacy filtering
```

---

## Methods and Virtuals

### User Methods

#### getPublicProfile()
Returns safe public profile data (excludes password, email, etc.)

### Video Methods

#### canUserAccess(userId)
Checks if user can view video based on visibility and follower status

### Video Virtuals

#### formattedDuration
Returns formatted duration string (already stored as string)

```javascript
videoSchema.virtual('formattedDuration').get(function() {
    return this.duration;
});
```

---

## Data Integrity

### Constraints

1. **Unique Constraints**
   - `User.username` - Unique
   - `User.email` - Unique

2. **Required Fields**
   - `User`: username, email, password
   - `Video`: title, videoUrl, category, uploadedBy
   - `Comment`: content, videoId, userId
   - `Album`: title, createdBy

3. **Enum Validation**
   - `User.accountType`: viewer, creator, admin
   - `User.verificationStatus`: none, pending, approved, rejected
   - `Video.category`: 12 predefined categories
   - `Video.status`: processing, published, private, unlisted, removed
   - `Video.visibility`: public, unlisted, private
   - `Video.quality`: 720p, 1080p, 4K, 8K
   - `Album.visibility`: public, private

### Cascading Operations

**On User Delete** (should implement):
- Delete or transfer user's videos
- Remove from all followers/following arrays
- Delete user's comments
- Delete user's albums

**On Video Delete**:
- Delete associated comments
- Update user's uploadCount
- Remove from album videoCount

**On Album Delete**:
- Set videos' albumId to null
- Or delete videos (based on requirements)

---

## Query Examples

### Find Public Videos
```javascript
const videos = await Video.find({ visibility: 'public', status: 'published' })
    .populate('uploadedBy', 'username avatar')
    .sort({ createdAt: -1 })
    .limit(20);
```

### Search Videos
```javascript
const videos = await Video.find({
    $text: { $search: searchQuery },
    visibility: 'public'
}).populate('uploadedBy');
```

### Get User with Followers
```javascript
const user = await User.findById(userId)
    .populate('followers', 'username avatar')
    .populate('following', 'username avatar');
```

### Get Video with Comments
```javascript
const video = await Video.findById(videoId)
    .populate('uploadedBy', 'username avatar followerCount');

const comments = await Comment.find({ videoId: videoId })
    .populate('userId', 'username avatar')
    .sort({ createdAt: -1 });
```

### Check User Access to Video
```javascript
const video = await Video.findById(videoId);
const hasAccess = await video.canUserAccess(userId);
```

---

For more information:
- [API Documentation](API.md) - API endpoints using these models
- [Features Documentation](FEATURES.md) - How features use the database
- [Developer Guide](DEVELOPER_GUIDE.md) - Working with the database
