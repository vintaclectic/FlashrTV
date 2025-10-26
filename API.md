# API Documentation

Complete API reference for FlashrTV backend.

## Base URL

```
http://localhost:5000/api
```

## Authentication

Most endpoints require JWT authentication via Bearer token.

### Headers

```
Authorization: Bearer {token}
Content-Type: application/json
```

### Getting a Token

Obtain a token by logging in or registering. The token is returned in the response and should be stored in localStorage.

---

## Authentication Endpoints

### Register User

Create a new user account.

**Endpoint**: `POST /api/auth/register`

**Authentication**: Not required

**Request Body**:
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "accountType": "creator"
}
```

**Fields**:
- `username` (required): 3-30 characters, unique
- `email` (required): Valid email, unique
- `password` (required): Minimum 6 characters
- `accountType` (optional): "viewer", "creator", or "admin" (default: "viewer")

**Success Response** (201):
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com",
    "accountType": "creator",
    "avatar": "/uploads/avatars/default-avatar.png",
    "followerCount": 0,
    "followingCount": 0
  }
}
```

**Error Response** (400):
```json
{
  "error": "Username already exists"
}
```

---

### Login

Authenticate and receive JWT token.

**Endpoint**: `POST /api/auth/login`

**Authentication**: Not required

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response** (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com",
    "accountType": "creator",
    "avatar": "/uploads/avatars/default-avatar.png"
  }
}
```

**Error Response** (401):
```json
{
  "error": "Invalid credentials"
}
```

---

### Get Current User

Get authenticated user's information.

**Endpoint**: `GET /api/auth/me`

**Authentication**: Required

**Success Response** (200):
```json
{
  "id": "507f1f77bcf86cd799439011",
  "username": "johndoe",
  "email": "john@example.com",
  "accountType": "creator",
  "avatar": "/uploads/avatars/default-avatar.png",
  "bio": "Professional photographer",
  "followerCount": 150,
  "followingCount": 75,
  "uploadsCount": 25
}
```

---

## Video Endpoints

### Get All Videos

Retrieve list of videos with optional filters.

**Endpoint**: `GET /api/videos`

**Authentication**: Optional (affects visibility filtering)

**Query Parameters**:
- `search` (optional): Text search across title, description, tags
- `category` (optional): Filter by category
- `sort` (optional): "newest", "views", "likes" (default: "newest")
- `uploadDate` (optional): "today", "week", "month", "year"
- `duration` (optional): "short", "medium", "long"
- `limit` (optional): Number of results (default: 50)

**Example Request**:
```
GET /api/videos?search=fashion&category=fashion&sort=views&limit=20
```

**Success Response** (200):
```json
{
  "videos": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Fashion Shoot 2024",
      "description": "Summer fashion collection",
      "videoUrl": "/uploads/videos/video-1234567890-fashion.mp4",
      "thumbnailUrl": "/uploads/thumbnails/thumb-1234567890-fashion.jpg",
      "duration": "5:30",
      "category": "fashion",
      "tags": ["fashion", "summer", "2024"],
      "visibility": "public",
      "views": 1250,
      "likes": 89,
      "uploadedBy": {
        "_id": "507f1f77bcf86cd799439011",
        "username": "johndoe",
        "avatar": "/uploads/avatars/avatar.jpg"
      },
      "createdAt": "2024-10-15T10:30:00.000Z"
    }
  ],
  "count": 1
}
```

---

### Get Single Video

Retrieve detailed information about a specific video.

**Endpoint**: `GET /api/videos/:videoId`

**Authentication**: Optional (required for private videos)

**Success Response** (200):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Fashion Shoot 2024",
  "description": "Summer fashion collection featuring the latest trends",
  "videoUrl": "/uploads/videos/video-1234567890-fashion.mp4",
  "thumbnailUrl": "/uploads/thumbnails/thumb-1234567890-fashion.jpg",
  "duration": "5:30",
  "category": "fashion",
  "tags": ["fashion", "summer", "2024"],
  "visibility": "public",
  "views": 1250,
  "likes": 89,
  "likedBy": [],
  "commentCount": 15,
  "uploadedBy": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "avatar": "/uploads/avatars/avatar.jpg",
    "followerCount": 150
  },
  "createdAt": "2024-10-15T10:30:00.000Z",
  "updatedAt": "2024-10-15T10:30:00.000Z"
}
```

**Error Response** (403):
```json
{
  "error": "This video is private",
  "visibility": "private",
  "message": "Only available to approved followers"
}
```

**Error Response** (404):
```json
{
  "error": "Video not found"
}
```

---

### Upload Video

Upload a new video with metadata.

**Endpoint**: `POST /api/videos/upload`

**Authentication**: Required

**Content-Type**: `multipart/form-data`

**Form Data**:
- `video` (required): Video file (MP4, WebM, AVI)
- `thumbnail` (optional): Image file (JPG, PNG)
- `title` (required): Video title
- `description` (optional): Video description
- `category` (required): Category name
- `tags` (optional): JSON array of tags
- `visibility` (required): "public", "unlisted", or "private"

**Example Request**:
```javascript
const formData = new FormData();
formData.append('video', videoFile);
formData.append('thumbnail', thumbnailFile);
formData.append('title', 'Fashion Shoot 2024');
formData.append('description', 'Summer collection');
formData.append('category', 'fashion');
formData.append('tags', JSON.stringify(['fashion', 'summer']));
formData.append('visibility', 'public');

fetch('http://localhost:5000/api/videos/upload', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});
```

**Success Response** (201):
```json
{
  "message": "Video uploaded successfully",
  "video": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Fashion Shoot 2024",
    "videoUrl": "/uploads/videos/video-1234567890-fashion.mp4",
    "thumbnailUrl": "/uploads/thumbnails/thumb-1234567890-fashion.jpg",
    "category": "fashion",
    "visibility": "public"
  }
}
```

**Error Response** (400):
```json
{
  "error": "No video file provided"
}
```

---

### Like Video

Toggle like on a video.

**Endpoint**: `POST /api/videos/:videoId/like`

**Authentication**: Required

**Success Response** (200):
```json
{
  "message": "Video liked",
  "likes": 90,
  "isLiked": true
}
```

Or if unliking:
```json
{
  "message": "Video unliked",
  "likes": 89,
  "isLiked": false
}
```

---

### Update Video

Update video metadata.

**Endpoint**: `PUT /api/videos/:videoId`

**Authentication**: Required (must be video owner)

**Request Body**:
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "category": "editorial",
  "tags": ["tag1", "tag2"],
  "visibility": "private"
}
```

**Success Response** (200):
```json
{
  "message": "Video updated successfully",
  "video": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Updated Title",
    "description": "Updated description"
  }
}
```

---

### Delete Video

Delete a video.

**Endpoint**: `DELETE /api/videos/:videoId`

**Authentication**: Required (must be video owner or admin)

**Success Response** (200):
```json
{
  "message": "Video deleted successfully"
}
```

---

## User Endpoints

### Get User Profile

Get user profile with videos.

**Endpoint**: `GET /api/users/:userId`

**Authentication**: Optional

**Success Response** (200):
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "avatar": "/uploads/avatars/avatar.jpg",
    "bio": "Professional photographer",
    "coverImage": "/uploads/covers/cover.jpg",
    "followerCount": 150,
    "followingCount": 75,
    "uploadsCount": 25,
    "isVerified": true,
    "socialLinks": {
      "instagram": "johndoe",
      "twitter": "johndoe",
      "website": "https://johndoe.com"
    },
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "videos": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Video Title",
      "thumbnailUrl": "/uploads/thumbnails/thumb.jpg",
      "views": 100,
      "likes": 10
    }
  ],
  "isFollowing": false,
  "isPending": false
}
```

---

### Update Profile

Update authenticated user's profile.

**Endpoint**: `PUT /api/users/profile`

**Authentication**: Required

**Content-Type**: `multipart/form-data` (if uploading images) or `application/json`

**Form Data / JSON**:
- `bio` (optional): User bio
- `website` (optional): Website URL
- `instagram` (optional): Instagram username
- `twitter` (optional): Twitter username
- `avatar` (optional): Avatar image file
- `coverImage` (optional): Cover image file

**Success Response** (200):
```json
{
  "message": "Profile updated successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "bio": "Updated bio",
    "avatar": "/uploads/avatars/avatar-new.jpg"
  }
}
```

---

### Follow User

Send follow request to a user.

**Endpoint**: `POST /api/users/:userId/follow`

**Authentication**: Required

**Success Response** (200):
```json
{
  "message": "Follow request sent",
  "status": "pending"
}
```

Or if user doesn't require approval:
```json
{
  "message": "Now following user",
  "status": "following"
}
```

---

### Unfollow User

Unfollow a user.

**Endpoint**: `DELETE /api/users/:userId/follow`

**Authentication**: Required

**Success Response** (200):
```json
{
  "message": "Unfollowed user"
}
```

---

### Get Follow Requests

Get pending follow requests (for current user).

**Endpoint**: `GET /api/users/follow-requests`

**Authentication**: Required

**Success Response** (200):
```json
{
  "requests": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "username": "janedoe",
      "avatar": "/uploads/avatars/avatar.jpg",
      "bio": "Fashion enthusiast",
      "followerCount": 50,
      "uploadsCount": 10
    }
  ]
}
```

---

### Approve Follow Request

Approve a pending follow request.

**Endpoint**: `POST /api/users/follow-requests/:userId/approve`

**Authentication**: Required

**Success Response** (200):
```json
{
  "message": "Follow request approved"
}
```

---

### Reject Follow Request

Reject a pending follow request.

**Endpoint**: `POST /api/users/follow-requests/:userId/reject`

**Authentication**: Required

**Success Response** (200):
```json
{
  "message": "Follow request rejected"
}
```

---

### Get User Followers

Get list of user's followers.

**Endpoint**: `GET /api/users/:userId/followers`

**Authentication**: Optional

**Success Response** (200):
```json
{
  "followers": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "username": "janedoe",
      "avatar": "/uploads/avatars/avatar.jpg",
      "followerCount": 50
    }
  ]
}
```

---

### Get User Following

Get list of users that a user follows.

**Endpoint**: `GET /api/users/:userId/following`

**Authentication**: Optional

**Success Response** (200):
```json
{
  "following": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "username": "johndoe",
      "avatar": "/uploads/avatars/avatar.jpg",
      "followerCount": 150
    }
  ]
}
```

---

## Comment Endpoints

### Get Video Comments

Get all comments for a video.

**Endpoint**: `GET /api/videos/:videoId/comments`

**Authentication**: Optional

**Success Response** (200):
```json
{
  "comments": [
    {
      "_id": "507f1f77bcf86cd799439015",
      "content": "Great video!",
      "userId": {
        "_id": "507f1f77bcf86cd799439013",
        "username": "janedoe",
        "avatar": "/uploads/avatars/avatar.jpg"
      },
      "createdAt": "2024-10-15T11:00:00.000Z"
    }
  ]
}
```

---

### Add Comment

Add a comment to a video.

**Endpoint**: `POST /api/videos/:videoId/comments`

**Authentication**: Required

**Request Body**:
```json
{
  "content": "Great video!"
}
```

**Success Response** (201):
```json
{
  "message": "Comment added successfully",
  "comment": {
    "_id": "507f1f77bcf86cd799439015",
    "content": "Great video!",
    "userId": "507f1f77bcf86cd799439013",
    "videoId": "507f1f77bcf86cd799439011",
    "createdAt": "2024-10-15T11:00:00.000Z"
  }
}
```

---

### Delete Comment

Delete a comment.

**Endpoint**: `DELETE /api/comments/:commentId`

**Authentication**: Required (must be comment author or admin)

**Success Response** (200):
```json
{
  "message": "Comment deleted successfully"
}
```

---

## Album Endpoints

### Create Album

Create a new album.

**Endpoint**: `POST /api/albums`

**Authentication**: Required

**Request Body**:
```json
{
  "title": "Summer Collection 2024",
  "description": "My best summer shoots",
  "visibility": "public"
}
```

**Success Response** (201):
```json
{
  "message": "Album created successfully",
  "album": {
    "_id": "507f1f77bcf86cd799439016",
    "title": "Summer Collection 2024",
    "description": "My best summer shoots",
    "visibility": "public",
    "createdBy": "507f1f77bcf86cd799439011",
    "videoCount": 0
  }
}
```

---

### Get User Albums

Get all albums for a user.

**Endpoint**: `GET /api/users/:userId/albums`

**Authentication**: Optional

**Success Response** (200):
```json
{
  "albums": [
    {
      "_id": "507f1f77bcf86cd799439016",
      "title": "Summer Collection 2024",
      "description": "My best summer shoots",
      "coverImage": "/uploads/thumbnails/album-cover.jpg",
      "videoCount": 15,
      "visibility": "public",
      "createdAt": "2024-06-01T00:00:00.000Z"
    }
  ]
}
```

---

### Get Album

Get album with videos.

**Endpoint**: `GET /api/albums/:albumId`

**Authentication**: Optional

**Success Response** (200):
```json
{
  "album": {
    "_id": "507f1f77bcf86cd799439016",
    "title": "Summer Collection 2024",
    "description": "My best summer shoots",
    "visibility": "public",
    "videoCount": 15,
    "createdBy": {
      "_id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "avatar": "/uploads/avatars/avatar.jpg"
    }
  },
  "videos": [
    {
      "_id": "507f1f77bcf86cd799439017",
      "title": "Beach Shoot",
      "thumbnailUrl": "/uploads/thumbnails/thumb.jpg",
      "views": 500,
      "likes": 45
    }
  ]
}
```

---

### Update Album

Update album details.

**Endpoint**: `PUT /api/albums/:albumId`

**Authentication**: Required (must be album owner)

**Request Body**:
```json
{
  "title": "Updated Album Title",
  "description": "Updated description",
  "visibility": "private"
}
```

**Success Response** (200):
```json
{
  "message": "Album updated successfully",
  "album": {
    "_id": "507f1f77bcf86cd799439016",
    "title": "Updated Album Title",
    "description": "Updated description",
    "visibility": "private"
  }
}
```

---

### Delete Album

Delete an album.

**Endpoint**: `DELETE /api/albums/:albumId`

**Authentication**: Required (must be album owner or admin)

**Success Response** (200):
```json
{
  "message": "Album deleted successfully"
}
```

---

## Feed & Discovery Endpoints

### Get Following Feed

Get videos from followed creators.

**Endpoint**: `GET /api/feed/following`

**Authentication**: Required

**Success Response** (200):
```json
{
  "videos": [
    {
      "_id": "507f1f77bcf86cd799439018",
      "title": "New Upload",
      "thumbnailUrl": "/uploads/thumbnails/thumb.jpg",
      "uploadedBy": {
        "_id": "507f1f77bcf86cd799439014",
        "username": "followeduser",
        "avatar": "/uploads/avatars/avatar.jpg"
      },
      "views": 100,
      "likes": 10,
      "createdAt": "2024-10-15T12:00:00.000Z"
    }
  ]
}
```

---

### Discover Creators

Get suggested creators to follow.

**Endpoint**: `GET /api/discover/creators`

**Authentication**: Optional

**Success Response** (200):
```json
{
  "creators": [
    {
      "_id": "507f1f77bcf86cd799439019",
      "username": "trendingcreator",
      "avatar": "/uploads/avatars/avatar.jpg",
      "bio": "Fashion photographer",
      "followerCount": 5000,
      "uploadsCount": 200,
      "isVerified": true
    }
  ]
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Error message describing what went wrong"
}
```

### 401 Unauthorized
```json
{
  "error": "No token provided"
}
```

Or:
```json
{
  "error": "Invalid token"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Server error",
  "message": "Detailed error message"
}
```

---

## Rate Limiting

Currently, there is no rate limiting implemented. For production use, consider implementing rate limiting using packages like `express-rate-limit`.

## CORS

CORS is enabled for all origins in development. For production, configure specific allowed origins in `server.js`.

## File Upload Limits

- Maximum file size: 500MB
- Allowed video formats: MP4, WebM, AVI
- Allowed image formats: JPG, PNG, GIF

---

For more information:
- [Features Documentation](FEATURES.md) - Understanding platform features
- [User Guide](USER_GUIDE.md) - How to use the platform
- [Developer Guide](DEVELOPER_GUIDE.md) - Contributing and customization
