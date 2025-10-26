# FlashrTV - Video Sharing Platform

A comprehensive video sharing platform for content creators and viewers, built with MongoDB, Express.js, and vanilla JavaScript.

## Overview

FlashrTV is a full-featured video sharing platform that allows creators to upload, manage, and share their content with viewers. The platform includes advanced privacy controls, follow request systems, video analytics, search and discovery features, and a modern, responsive user interface.

## Key Features

- **Video Upload & Management** - Upload videos with custom thumbnails, descriptions, and metadata
- **Privacy Controls** - Public, unlisted, and private visibility options with follower approval system
- **Follow Request System** - Creators can approve/reject follow requests for private content access
- **Advanced Search** - Text search with filters for category, upload date, duration, and sorting options
- **Tag System** - Add tags to videos for better discovery and categorization
- **Video Analytics** - Track views, likes, average watch time, and engagement metrics
- **User Profiles** - Customizable profiles with avatars, bios, cover images, and social links
- **Video Player** - Full-featured player with comments, likes, sharing, and related videos
- **Share Functionality** - Share videos via Web Share API or copy link to clipboard
- **Related Videos** - Category-based video recommendations
- **Comment System** - Engage with content through comments and replies
- **Authentication** - Secure JWT-based authentication with user accounts

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4 or higher)
- npm or yarn

### Installation

1. **Start MongoDB**
   ```bash
   mongod
   ```

2. **Install Backend Dependencies**
   ```bash
   cd modelhub-backend
   npm install
   ```

3. **Start Backend Server**
   ```bash
   npm run dev
   ```
   Backend runs on: http://localhost:5000

4. **Start Frontend Server**
   ```bash
   # From root directory
   npx http-server -p 8000
   ```
   Frontend runs on: http://localhost:8000

   Alternatively, you can open `index.html` directly in your browser.

### First-Time Setup

1. Open http://localhost:8000 in your browser
2. Click "Sign Up" to create a new account
3. Choose account type: Viewer or Creator
4. Log in with your credentials
5. Start exploring or uploading content!

## Project Structure

```
FlashrTV/
├── index.html              # Main frontend UI
├── app.js                  # Frontend JavaScript (1100+ lines)
├── modelhub-backend/       # Backend server
│   ├── server.js           # Express server (875 lines)
│   ├── models/             # MongoDB schemas
│   │   ├── User.js         # User model with follow system
│   │   ├── Video.js        # Video model with access control
│   │   ├── Comment.js      # Comment model
│   │   └── Album.js        # Album model
│   ├── uploads/            # Uploaded files
│   │   ├── videos/         # Video files
│   │   ├── thumbnails/     # Thumbnail images
│   │   └── avatars/        # User avatars
│   └── package.json        # Backend dependencies
└── README.md               # This file
```

## Documentation

For detailed documentation, please see:

- [Installation Guide](INSTALLATION.md) - Detailed setup instructions
- [Features Documentation](FEATURES.md) - Complete feature explanations
- [API Documentation](API.md) - All API endpoints and usage
- [Database Schema](DATABASE.md) - MongoDB models and relationships
- [User Guide](USER_GUIDE.md) - How to use the platform
- [Developer Guide](DEVELOPER_GUIDE.md) - Contributing and development

## Technology Stack

### Frontend
- **HTML5** - Semantic markup and structure
- **CSS3** - Modern styling with flexbox/grid layouts
- **Vanilla JavaScript** - No frameworks, pure JS
- **Fetch API** - HTTP requests to backend

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **Multer** - File upload handling
- **bcrypt** - Password hashing

## User Roles

### Viewer
- Watch public and unlisted videos
- Follow creators
- Like and comment on videos
- Save videos to playlists
- View creator profiles

### Creator
- All viewer capabilities
- Upload videos with privacy controls
- Manage follower requests
- View analytics dashboard
- Create albums
- Organize content

### Admin
- All creator capabilities
- Moderate content
- Ban users
- Approve verification requests
- Access platform analytics

## Key Concepts

### Privacy System

Videos have three visibility levels:

1. **Public** - Anyone can view, appears in search
2. **Unlisted** - Anyone with the link can view, hidden from search
3. **Private** - Only approved followers can view

### Follow Request System

For private content access:

1. Viewer sends follow request to creator
2. Request appears in creator's "Requests" tab
3. Creator approves or rejects request
4. Approved followers can view private videos
5. Creators can unfollow/remove followers anytime

### Video Access Control

Access determined by `Video.canUserAccess()` method in modelhub-backend/models/Video.js:167-189:

- Public videos: Always accessible
- Unlisted videos: Accessible with direct link
- Private videos: Only owner and approved followers
- Owner: Always has access to their own videos

## Development

### Running in Development Mode

```bash
# Terminal 1 - MongoDB
mongod

# Terminal 2 - Backend
cd modelhub-backend
npm run dev

# Terminal 3 - Frontend
npx http-server -p 8000
```

### Environment Variables

Create `.env` file in `modelhub-backend/`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/flashrtv
JWT_SECRET=your-secret-key-here
```

## Features in Detail

### Video Upload
- Support for various video formats
- Custom thumbnail upload
- Title, description, category selection
- Tag system for categorization
- Privacy controls (public/private)
- File size limit: 500MB

### Search & Discovery
- Full-text search across titles, descriptions, tags
- Filter by category
- Sort by newest, most views, most likes
- Filter by upload date (today, week, month, year)
- Filter by duration (short, medium, long)
- Clickable tags for quick searches

### Analytics Dashboard
- Total views across all videos
- Total likes received
- Average views per video
- Top 5 performing videos chart
- Individual video statistics

### Video Player
- HTML5 video player with controls
- Video metadata display
- Like/unlike functionality
- Share button (native share or copy link)
- Comment section with real-time updates
- Related videos based on category
- Creator information with follow button

## Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
pgrep mongod

# If not running, start it
mongod
```

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Videos Not Uploading
- Check file size (must be under 500MB)
- Ensure uploads directory exists and has write permissions
- Verify backend server is running

### Follow Requests Not Working
- Ensure you're logged in
- Check user account type (viewers can follow, creators can approve)
- Verify backend server is running

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or feature requests, please open an issue on the GitHub repository.

---

**Version:** 1.0.0
**Last Updated:** October 2025
