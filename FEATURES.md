# Features Documentation

Comprehensive guide to all features available in FlashrTV.

## Table of Contents

1. [Authentication System](#authentication-system)
2. [Video Upload & Management](#video-upload--management)
3. [Privacy Controls](#privacy-controls)
4. [Follow Request System](#follow-request-system)
5. [Video Player](#video-player)
6. [Search & Discovery](#search--discovery)
7. [Tag System](#tag-system)
8. [Analytics Dashboard](#analytics-dashboard)
9. [Share Functionality](#share-functionality)
10. [Related Videos](#related-videos)
11. [Comment System](#comment-system)
12. [User Profiles](#user-profiles)
13. [Album System](#album-system)

## Authentication System

### Overview
Secure JWT-based authentication with role-based access control.

### Features

#### User Registration
- **Username**: 3-30 characters, unique across platform
- **Email**: Valid email format, unique
- **Password**: Minimum 6 characters, hashed with bcrypt
- **Account Types**:
  - **Viewer**: Can watch, like, comment, and follow
  - **Creator**: All viewer features + upload, analytics
  - **Admin**: All features + moderation capabilities

#### Login/Logout
- JWT token stored in localStorage
- Token included in Authorization header for protected routes
- Automatic token validation on each request
- Logout clears token and redirects to home

### Implementation Details

**Frontend (app.js)**
```javascript
// Login flow
const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
});
const data = await response.json();
localStorage.setItem('token', data.token);
localStorage.setItem('user', JSON.stringify(data.user));
```

**Backend (server.js)**
- Password hashing: `bcrypt.hash(password, 10)`
- Token generation: `jwt.sign({ id, email, accountType }, JWT_SECRET, { expiresIn: '7d' })`
- Middleware: `authenticateToken` validates JWT on protected routes

## Video Upload & Management

### Upload Features

#### Supported Formats
- **Video**: MP4, WebM, AVI
- **Thumbnails**: JPG, PNG, GIF
- **Max Size**: 500MB per video

#### Upload Process
1. Select video file and optional thumbnail
2. Fill in metadata:
   - Title (required, max 200 characters)
   - Description (optional, max 5000 characters)
   - Category (required)
   - Tags (optional, comma-separated)
   - Visibility (public/private)
3. Upload to server
4. Files stored in `/uploads/videos/` and `/uploads/thumbnails/`

#### Metadata Fields
- **Title**: Displayed on video cards and player
- **Description**: Full description shown in player
- **Category**: One of 11 predefined categories
- **Tags**: Array of keywords for search/discovery
- **Visibility**: Controls who can view the video
- **Duration**: Auto-calculated from video file
- **Quality**: Detected from video resolution
- **File Size**: Stored in bytes

### Video Management

#### Edit Video
- Update title, description
- Change category
- Modify tags
- Change visibility settings
- Cannot change video file after upload

#### Delete Video
- Removes video file from storage
- Deletes associated comments
- Removes from user's upload count
- Updates analytics

### Categories

Available categories:
1. **All**: General content
2. **Trending**: Popular content
3. **New**: Recently uploaded
4. **Female**: Female-focused content
5. **Male**: Male-focused content
6. **Fashion**: Fashion and style
7. **Fitness**: Fitness and health
8. **Commercial**: Commercial work
9. **Premium**: High-quality content
10. **Editorial**: Editorial shoots
11. **Lifestyle**: Lifestyle content
12. **Beauty**: Beauty and makeup

### File Storage

**Structure**:
```
uploads/
├── videos/
│   └── video-{timestamp}-{originalname}
├── thumbnails/
│   └── thumb-{timestamp}-{originalname}
├── avatars/
│   └── avatar-{timestamp}-{originalname}
└── covers/
    └── cover-{timestamp}-{originalname}
```

**Implementation**: Multer middleware handles file uploads with size limits and file type validation.

## Privacy Controls

### Visibility Levels

#### 1. Public
- **Who can view**: Everyone
- **Appears in**:
  - Home feed
  - Search results
  - Category pages
  - User profiles
- **Use case**: Content meant for wide audience

#### 2. Unlisted
- **Who can view**: Anyone with direct link
- **Appears in**: Only accessible via URL
- **Hidden from**:
  - Search results
  - Category filters
  - Public feeds
- **Use case**: Selective sharing without privacy restrictions

#### 3. Private
- **Who can view**:
  - Video owner (always)
  - Approved followers only
- **Access control**: Requires follow request approval
- **Use case**: Exclusive content for followers

### Access Control Logic

**Implemented in**: `modelhub-backend/models/Video.js:167-189`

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

### Privacy in Action

**Upload Modal**: Visibility selector in `index.html`
- Dropdown with public/private options
- Default: public
- Saves with video metadata

**Video Viewing**:
- Backend checks access before returning video
- Returns 403 error if no access
- Frontend displays lock icon and message for private videos

## Follow Request System

### Overview
Creator-controlled follower approval system for private content access.

### How It Works

#### For Viewers

1. **Send Request**
   - Click "Follow" button on creator profile
   - Request sent to creator's pending followers list
   - Button changes to "Request Sent" (disabled)
   - Cannot send multiple requests to same creator

2. **Request Status**
   - **Pending**: Waiting for approval
   - **Approved**: Now following, can view private content
   - **Rejected**: Can send new request after rejection

#### For Creators

1. **View Requests**
   - Navigate to "Requests" tab in profile
   - See list of pending follow requests
   - Each request shows:
     - Username and avatar
     - Bio
     - Follower count
     - Upload count

2. **Approve Request**
   - Click "Approve" button
   - User added to followers array
   - User can now view private videos
   - Follower count increments

3. **Reject Request**
   - Click "Reject" button
   - User removed from pending followers
   - User not added to followers
   - User can send new request

### Implementation

**Backend Endpoints**:
- `POST /api/users/:userId/follow` - Send follow request
- `GET /api/users/follow-requests` - Get pending requests
- `POST /api/users/follow-requests/:userId/approve` - Approve request
- `POST /api/users/follow-requests/:userId/reject` - Reject request

**Database Schema** (`modelhub-backend/models/User.js`):
```javascript
pendingFollowers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
}],
followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
}],
following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
}]
```

**Frontend** (`app.js`):
```javascript
// Send follow request
async function handleFollow(event, userId) {
    const response = await fetch(`${API_URL}/users/${userId}/follow`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });
    const data = await response.json();

    if (data.status === 'pending') {
        button.textContent = 'Request Sent';
        button.disabled = true;
    }
}
```

## Video Player

### Features

#### Video Playback
- HTML5 video player with native controls
- Supports all uploaded formats
- Responsive sizing
- Fullscreen mode
- Playback speed control
- Volume control

#### Video Information
- Title and description
- Upload date (relative time)
- View count
- Like count
- Creator information with avatar
- Category badge

#### Interaction Controls

**Like Button**
- Toggle like/unlike
- Updates like count in real-time
- Persists to database
- Requires authentication

**Share Button**
- Native Web Share API (mobile devices)
- Copy link fallback (desktop)
- Generates shareable URL with video ID parameter
- Shows success message

**Follow Creator**
- Follow button for creator
- Shows current follow status
- Handles follow requests
- Updates button state

#### Comments Section
- View all comments for video
- Add new comments (requires login)
- Delete own comments
- Real-time comment display
- Nested replies (structure in place)

#### Related Videos
- Shows 5 related videos from same category
- Excludes current video
- Displays thumbnails and metadata
- Clickable to navigate to related content

### Implementation

**Location**: `app.js:574-822`

```javascript
async function loadVideoPlayer(videoId) {
    // Fetch video with optional authentication
    const response = await fetch(`${API_URL}/videos/${videoId}`, { headers });
    const video = await response.json();

    // Check access permissions
    if (!response.ok && response.status === 403) {
        // Display private video error
        videoPlayerPage.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🔒</div>
                <h2>This video is private</h2>
                <p>${video.message}</p>
            </div>
        `;
        return;
    }

    // Render video player UI
    videoPlayerPage.innerHTML = `
        <div class="video-player-wrapper">
            <video src="${video.videoUrl}" controls></video>
            <div class="video-details">
                <!-- Title, creator info, stats -->
            </div>
            <div class="video-actions">
                <!-- Like, share buttons -->
            </div>
            <div class="video-description">
                <!-- Full description -->
            </div>
            <div class="comments-section">
                <!-- Comments -->
            </div>
            <div class="related-videos">
                <!-- Related content -->
            </div>
        </div>
    `;

    // Load comments and related videos
    await loadComments(videoId);
    await loadRelatedVideos(video.category, video.uploadedBy._id, videoId);
}
```

## Search & Discovery

### Search Features

#### Text Search
- **Search across**: Titles, descriptions, tags
- **Type**: Full-text search with MongoDB text index
- **Updates**: Real-time as you type
- **Minimum**: 3 characters to trigger search

#### Filters

**Sort By**
- Newest first (default)
- Most viewed
- Most liked

**Upload Date**
- All time (default)
- Today
- This week
- This month
- This year

**Duration**
- All lengths (default)
- Short (< 5 minutes)
- Medium (5-20 minutes)
- Long (> 20 minutes)

**Category**
- All categories (default)
- 11 specific categories

### How to Use

1. **Basic Search**
   - Type in search box
   - Results update automatically
   - Shows matching videos

2. **Advanced Filtering**
   - Select sort option from dropdown
   - Choose upload date range
   - Filter by duration
   - Select specific category

3. **Combine Filters**
   - All filters work together
   - Results match ALL selected criteria
   - Real-time updates

### Implementation

**Frontend** (`app.js`):
```javascript
async function handleSearch() {
    const searchQuery = searchInput.value.trim();
    const sortBy = document.getElementById('sortBy').value;
    const uploadDate = document.getElementById('uploadDate').value;
    const duration = document.getElementById('duration').value;

    let url = `${API_URL}/videos?`;
    if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}&`;
    if (sortBy) url += `sort=${sortBy}&`;
    if (uploadDate) url += `uploadDate=${uploadDate}&`;
    if (duration) url += `duration=${duration}&`;

    const response = await fetch(url);
    const data = await response.json();
    displayVideos(data.videos);
}
```

**Backend** (`server.js`):
```javascript
app.get('/api/videos', optionalAuth, async (req, res) => {
    const { search, category, sort, uploadDate, duration } = req.query;

    let query = { status: 'published' };

    // Text search
    if (search) {
        query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { tags: { $in: [new RegExp(search, 'i')] } }
        ];
    }

    // Apply other filters...
    const videos = await Video.find(query)
        .populate('uploadedBy', 'username avatar')
        .sort(sortOptions)
        .limit(50);

    res.json({ videos });
});
```

## Tag System

### Overview
Keyword-based categorization and discovery system.

### Features

#### Adding Tags
- **During Upload**: Add tags in upload modal
- **Format**: Comma-separated list
- **Processing**: Trimmed and stored as array
- **Limit**: No hard limit, recommended 5-10 tags
- **Examples**: "fashion, summer, outdoor, commercial"

#### Tag Display

**Video Cards**
- Shows first 3 tags
- Clickable tags
- Styled with background color and padding

**Video Player**
- Shows all tags
- Clickable to search
- Located below video description

#### Tag Search
- Click any tag
- Automatically searches for videos with that tag
- Updates search input
- Shows all matching results

### Implementation

**Upload Handler** (`app.js:491-516`):
```javascript
async function handleUpload() {
    const tagsInput = document.getElementById('videoTags').value;

    // Parse tags
    const tags = tagsInput
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

    formData.append('tags', JSON.stringify(tags));
}
```

**Display Tags** (`app.js`):
```javascript
function displayTags(tags) {
    if (tags && tags.length > 0) {
        return tags.slice(0, 3).map(tag => `
            <span class="tag" onclick="searchByTag('${tag}')">
                ${tag}
            </span>
        `).join('');
    }
    return '';
}

function searchByTag(tag) {
    searchInput.value = tag;
    handleSearch();
}
```

**CSS Styling** (`index.html`):
```css
.tag {
    display: inline-block;
    background: rgba(255, 255, 255, 0.1);
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    margin-right: 4px;
    cursor: pointer;
}
```

## Analytics Dashboard

### Overview
Comprehensive statistics dashboard for content creators.

### Metrics

#### Total Views
- Sum of views across all videos
- Updated in real-time
- Displayed in analytics tab

#### Total Likes
- Sum of likes across all videos
- Reflects overall engagement
- Updated when users like/unlike

#### Average Views
- Total views ÷ number of videos
- Helps understand typical performance
- Rounded to nearest whole number

#### Top Performing Videos
- Bar chart showing top 5 videos
- Sorted by view count
- Visual comparison of performance

### Access

**Location**: User Profile > Analytics Tab

**Requirements**:
- Must be logged in
- Viewing own profile
- Creator account type

### Implementation

**Frontend** (`app.js:386-474`):
```javascript
async function loadAnalytics(userId) {
    const response = await fetch(`${API_URL}/users/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    const videos = data.videos || [];

    // Calculate metrics
    const totalViews = videos.reduce((sum, v) => sum + (v.views || 0), 0);
    const totalLikes = videos.reduce((sum, v) => sum + (v.likes || 0), 0);
    const avgViews = videos.length > 0 ? Math.round(totalViews / videos.length) : 0;

    // Get top videos
    const topVideos = videos
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 5);

    // Display analytics
    analyticsContent.innerHTML = `
        <div class="analytics-grid">
            <div class="stat-card">
                <h3>${totalViews.toLocaleString()}</h3>
                <p>Total Views</p>
            </div>
            <div class="stat-card">
                <h3>${totalLikes.toLocaleString()}</h3>
                <p>Total Likes</p>
            </div>
            <div class="stat-card">
                <h3>${avgViews.toLocaleString()}</h3>
                <p>Average Views</p>
            </div>
        </div>
        <div class="top-videos-chart">
            <!-- Chart visualization -->
        </div>
    `;
}
```

## Share Functionality

### Overview
Share videos across platforms or copy link to clipboard.

### Features

#### Web Share API (Mobile)
- Native sharing interface
- Share to:
  - Social media apps
  - Messaging apps
  - Email
  - Other installed apps
- Includes video title and URL

#### Copy to Clipboard (Desktop)
- Fallback for devices without Web Share API
- Copies full URL with video ID parameter
- Shows success notification
- Works on all browsers

### Share URL Format
```
http://localhost:8000/?v={videoId}
```

Example: `http://localhost:8000/?v=507f1f77bcf86cd799439011`

### Deep Linking
- URL parameter `?v=` detected on page load
- Automatically navigates to video player
- Plays specified video

### Implementation

**Share Handler** (`app.js:1108-1130`):
```javascript
function handleShare(videoId, title) {
    const decodedTitle = decodeURIComponent(title);
    const shareUrl = `${window.location.origin}${window.location.pathname}?v=${videoId}`;

    if (navigator.share) {
        // Use Web Share API
        navigator.share({
            title: `Watch ${decodedTitle} on FlashrTV`,
            url: shareUrl
        }).catch(err => console.log('Share cancelled'));
    } else {
        // Copy to clipboard
        navigator.clipboard.writeText(shareUrl).then(() => {
            showMessage('Link copied to clipboard!');
        });
    }
}
```

**Deep Link Handler** (`app.js`):
```javascript
// On page load
window.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const videoId = urlParams.get('v');

    if (videoId) {
        showVideoPlayer(videoId);
    }
});
```

## Related Videos

### Overview
Discover similar content based on category.

### Features

#### Selection Algorithm
1. Fetch videos from same category
2. Exclude current video
3. Limit to 5 videos
4. Sorted by newest first

#### Display
- Thumbnail grid below video player
- Shows title, creator, view count
- Clickable to navigate to video
- Responsive grid layout

### Implementation

**Location**: `app.js:1125-1173`

```javascript
async function loadRelatedVideos(category, creatorId, currentVideoId) {
    const response = await fetch(`${API_URL}/videos?category=${category}&limit=6`);
    const data = await response.json();

    const relatedVideos = data.videos
        .filter(v => v._id !== currentVideoId)
        .slice(0, 5);

    const relatedContainer = document.getElementById('relatedVideos');
    relatedContainer.innerHTML = `
        <h3>Related Videos</h3>
        <div class="related-grid">
            ${relatedVideos.map(video => `
                <div class="related-video-card" onclick="showVideoPlayer('${video._id}')">
                    <img src="${video.thumbnailUrl}" alt="${video.title}">
                    <h4>${video.title}</h4>
                    <p>${video.uploadedBy.username}</p>
                    <span>${video.views} views</span>
                </div>
            `).join('')}
        </div>
    `;
}
```

## Comment System

### Features

#### View Comments
- All comments displayed under video
- Shows commenter name and avatar
- Timestamp (relative time)
- Sorted by newest first

#### Add Comments
- Text area for new comments
- Submit button
- Requires authentication
- Character limit: 1000

#### Delete Comments
- Own comments deletable
- Trash icon next to comment
- Confirms before deletion
- Updates comment count

### Database Schema

**Model**: `modelhub-backend/models/Comment.js`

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
    }
}, { timestamps: true });
```

## User Profiles

### Profile Information

#### Public Profile
- Username
- Avatar
- Bio
- Cover image
- Follower count
- Following count
- Upload count
- Social links (Instagram, Twitter, website)
- Verification status

#### Tabs

**Videos**
- All user uploads
- Grid layout
- Filter by category
- Sort options

**Analytics** (own profile only)
- View statistics
- Engagement metrics
- Top videos

**Requests** (own profile only, creators)
- Pending follow requests
- Approve/reject buttons
- Requester information

### Edit Profile

**Editable Fields**:
- Avatar image
- Cover image
- Bio (max 500 characters)
- Website URL
- Social links

**Access**: Profile page > Edit Profile button (own profile only)

### Profile URL
```
/#/profile/{userId}
```

## Album System

### Features (Backend Only)

Albums are implemented in the backend but UI is pending.

#### Album Schema

```javascript
const albumSchema = new mongoose.Schema({
    title: String,
    description: String,
    coverImage: String,
    createdBy: { type: ObjectId, ref: 'User' },
    videoCount: Number,
    visibility: { type: String, enum: ['public', 'private'] }
});
```

#### API Endpoints
- `POST /api/albums` - Create album
- `GET /api/users/:userId/albums` - Get user albums
- `GET /api/albums/:albumId` - Get album with videos
- `PUT /api/albums/:albumId` - Update album
- `DELETE /api/albums/:albumId` - Delete album

#### Future UI
- Album creation modal
- Organize videos into albums
- Album view page
- Add/remove videos from albums

---

For more information:
- [API Documentation](API.md) - Complete API reference
- [User Guide](USER_GUIDE.md) - How to use features
- [Developer Guide](DEVELOPER_GUIDE.md) - Contributing and customization
