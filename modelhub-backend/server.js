const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));
app.use(express.static('public'));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/modelhub', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// Import Models
const User = require('./models/User');
const Video = require('./models/Video');
const Comment = require('./models/Comment');
const Album = require('./models/Album');
const Report = require('./models/Report');
const Subscription = require('./models/Subscription');

// Import Stripe helpers
const {
    createStripeCustomer,
    createCheckoutSession,
    createOrGetPrice,
    cancelStripeSubscription,
    verifyWebhookSignature,
    // Stripe Connect
    createConnectAccount,
    createAccountLink,
    getConnectAccountStatus,
    createConnectCheckoutSession,
    createLoginLink
} = require('./config/stripe');

// Configure Multer for Video Upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === 'video') {
            cb(null, 'uploads/videos/');
        } else if (file.fieldname === 'thumbnail') {
            cb(null, 'uploads/thumbnails/');
        } else {
            cb(null, 'uploads/');
        }
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.fieldname === 'video') {
        if (file.mimetype.startsWith('video/')) {
            cb(null, true);
        } else {
            cb(new Error('Only video files are allowed!'), false);
        }
    } else if (file.fieldname === 'thumbnail') {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    } else {
        cb(null, true);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 500 * 1024 * 1024 // 500MB max file size
    },
    fileFilter: fileFilter
});

// Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// Optional Authentication Middleware (doesn't fail if no token)
const optionalAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
            if (!err) {
                req.user = user;
            }
        });
    }

    next();
};

// Check if user has access to video
const checkVideoAccess = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.videoId);

        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        // Check if user can access this video
        const userId = req.user ? req.user.id : null;
        const hasAccess = await video.canUserAccess(userId);

        if (!hasAccess) {
            return res.status(403).json({
                error: 'This video is private',
                visibility: video.visibility
            });
        }

        next();

    } catch (error) {
        res.status(500).json({ error: 'Error checking video access' });
    }
};

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password, accountType, termsAccepted } = req.body;

        // Validate terms acceptance (18+ requirement)
        if (!termsAccepted) {
            return res.status(400).json({ error: 'You must accept the Terms of Service and confirm you are 18+' });
        }

        // Check if user exists
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = new User({
            username,
            email,
            password: hashedPassword,
            accountType: accountType || 'creator',
            termsAcceptedAt: new Date(),
            ageVerifiedAt: new Date()
        });

        await user.save();

        // Generate token
        const token = jwt.sign(
            { id: user._id, username: user.username, accountType: user.accountType },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                accountType: user.accountType,
                avatar: user.avatar
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Error registering user' });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Check password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { id: user._id, username: user.username, accountType: user.accountType },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                accountType: user.accountType,
                avatar: user.avatar,
                isPremiumCreator: user.isPremiumCreator
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Error logging in' });
    }
});

// Get current user
app.get('/api/auth/me', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching user data' });
    }
});

// ==================== VIDEO ROUTES ====================

// Upload Video
app.post('/api/videos/upload', 
    authenticateToken,
    upload.fields([
        { name: 'video', maxCount: 1 },
        { name: 'thumbnail', maxCount: 1 }
    ]),
    async (req, res) => {
        try {
            const { title, description, category, albumId, tags, visibility } = req.body;

            if (!req.files.video) {
                return res.status(400).json({ error: 'Video file is required' });
            }

            const video = new Video({
                title,
                description,
                category,
                albumId: albumId || null,
                tags: tags ? JSON.parse(tags) : [],
                visibility: visibility || 'public',
                videoUrl: '/uploads/videos/' + req.files.video[0].filename,
                thumbnailUrl: req.files.thumbnail
                    ? '/uploads/thumbnails/' + req.files.thumbnail[0].filename
                    : null,
                uploadedBy: req.user.id,
                duration: req.body.duration || '0:00'
            });

            await video.save();

            // Update user's upload count
            await User.findByIdAndUpdate(req.user.id, {
                $inc: { uploadsCount: 1 }
            });

            // Update album video count if album is specified
            if (albumId) {
                await Album.findByIdAndUpdate(albumId, {
                    $inc: { videoCount: 1 }
                });
            }

            res.status(201).json({
                message: 'Video uploaded successfully',
                video
            });

        } catch (error) {
            console.error('Upload error:', error);
            res.status(500).json({ error: 'Error uploading video' });
        }
    }
);

// Get All Videos (with filters)
app.get('/api/videos', async (req, res) => {
    try {
        const { category, search, sortBy, page = 1, limit = 12, userId } = req.query;

        let query = { visibility: 'public' }; // Only show public videos by default

        // Category filter
        if (category && category !== 'all') {
            query.category = category;
        }

        // Filter by user
        if (userId) {
            query.uploadedBy = userId;
        }

        // Search filter
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        // Sorting
        let sortOptions = {};
        switch (sortBy) {
            case 'views':
                sortOptions = { views: -1 };
                break;
            case 'likes':
                sortOptions = { likes: -1 };
                break;
            case 'newest':
                sortOptions = { createdAt: -1 };
                break;
            default:
                sortOptions = { createdAt: -1 };
        }

        const skip = (page - 1) * limit;

        const videos = await Video.find(query)
            .populate('uploadedBy', 'username avatar isPremiumCreator')
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Video.countDocuments(query);

        res.json({
            videos,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error('Error fetching videos:', error);
        res.status(500).json({ error: 'Error fetching videos' });
    }
});

// Get Single Video
app.get('/api/videos/:videoId', optionalAuth, async (req, res) => {
    try {
        const video = await Video.findById(req.params.videoId)
            .populate('uploadedBy', 'username avatar isPremiumCreator subscriberCount followerCount');

        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        // Check if user has access to this video
        const userId = req.user ? req.user.id : null;
        const hasAccess = await video.canUserAccess(userId);

        if (!hasAccess) {
            return res.status(403).json({
                error: 'This video is private',
                visibility: video.visibility,
                message: 'This video is only available to approved followers'
            });
        }

        // Increment view count
        video.views += 1;
        await video.save();

        res.json(video);

    } catch (error) {
        console.error('Error fetching video:', error);
        res.status(500).json({ error: 'Error fetching video' });
    }
});

// Stream Video (with access check)
app.get('/api/videos/:videoId/stream', authenticateToken, checkVideoAccess, async (req, res) => {
    try {
        const video = await Video.findById(req.params.videoId);
        const videoPath = path.join(__dirname, video.videoUrl);
        
        res.sendFile(videoPath);

    } catch (error) {
        console.error('Error streaming video:', error);
        res.status(500).json({ error: 'Error streaming video' });
    }
});

// Like Video
app.post('/api/videos/:videoId/like', authenticateToken, async (req, res) => {
    try {
        const video = await Video.findById(req.params.videoId);
        
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        const userIndex = video.likedBy.indexOf(req.user.id);

        if (userIndex > -1) {
            // Unlike
            video.likedBy.splice(userIndex, 1);
            video.likes -= 1;
        } else {
            // Like
            video.likedBy.push(req.user.id);
            video.likes += 1;
        }

        await video.save();

        res.json({ 
            likes: video.likes,
            isLiked: userIndex === -1
        });

    } catch (error) {
        console.error('Error liking video:', error);
        res.status(500).json({ error: 'Error liking video' });
    }
});

// ==================== COMMENT ROUTES ====================

// Add Comment
app.post('/api/videos/:videoId/comments', authenticateToken, async (req, res) => {
    try {
        const { text } = req.body;

        const comment = new Comment({
            videoId: req.params.videoId,
            userId: req.user.id,
            text
        });

        await comment.save();

        const populatedComment = await Comment.findById(comment._id)
            .populate('userId', 'username avatar');

        res.status(201).json(populatedComment);

    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ error: 'Error adding comment' });
    }
});

// Get Comments
app.get('/api/videos/:videoId/comments', async (req, res) => {
    try {
        const comments = await Comment.find({ videoId: req.params.videoId })
            .populate('userId', 'username avatar')
            .sort({ createdAt: -1 });

        res.json(comments);

    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ error: 'Error fetching comments' });
    }
});

// ==================== REPORT ROUTES ====================

// Report a Video
app.post('/api/videos/:videoId/report', authenticateToken, async (req, res) => {
    try {
        const { reason, description } = req.body;
        const videoId = req.params.videoId;
        const userId = req.user.id;

        // Validate reason
        const validReasons = [
            'illegal_content',
            'underage_content',
            'non_consensual',
            'copyright',
            'spam',
            'harassment',
            'violence',
            'hate_speech',
            'other'
        ];

        if (!validReasons.includes(reason)) {
            return res.status(400).json({ error: 'Invalid report reason' });
        }

        // Check if video exists
        const video = await Video.findById(videoId);
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        // Check if user already reported this video
        const existingReport = await Report.findOne({
            videoId,
            reportedBy: userId
        });

        if (existingReport) {
            return res.status(400).json({ error: 'You have already reported this video' });
        }

        // Create report
        const report = new Report({
            videoId,
            reportedBy: userId,
            reason,
            description: description || ''
        });

        await report.save();

        // Increment report count on video
        video.reportCount = (video.reportCount || 0) + 1;
        video.isReported = true;
        await video.save();

        res.status(201).json({
            message: 'Report submitted successfully. Our moderation team will review it.',
            report: {
                id: report._id,
                reason: report.reason,
                status: report.status
            }
        });

    } catch (error) {
        console.error('Error submitting report:', error);
        res.status(500).json({ error: 'Error submitting report' });
    }
});

// Get All Reports (Admin Only)
app.get('/api/admin/reports', authenticateToken, async (req, res) => {
    try {
        // Check if user is admin or vintacletic
        const user = await User.findById(req.user.id);
        if (user.username !== 'vintacletic' && user.accountType !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { status = 'pending', page = 1, limit = 20 } = req.query;
        const skip = (page - 1) * limit;

        const query = status !== 'all' ? { status } : {};

        const reports = await Report.find(query)
            .populate('videoId', 'title thumbnailUrl uploadedBy')
            .populate('reportedBy', 'username avatar')
            .populate('reviewedBy', 'username')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Report.countDocuments(query);

        res.json({
            reports,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ error: 'Error fetching reports' });
    }
});

// Review Report (Admin Only)
app.put('/api/admin/reports/:reportId', authenticateToken, async (req, res) => {
    try {
        // Check if user is admin or vintacletic
        const user = await User.findById(req.user.id);
        if (user.username !== 'vintacletic' && user.accountType !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { status, action, adminNotes } = req.body;
        const report = await Report.findById(req.params.reportId);

        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        // Update report
        report.status = status || report.status;
        report.action = action || report.action;
        report.adminNotes = adminNotes || report.adminNotes;
        report.reviewedBy = req.user.id;
        report.reviewedAt = new Date();

        await report.save();

        // Take action if specified
        if (action === 'video_removed') {
            await Video.findByIdAndUpdate(report.videoId, {
                status: 'removed',
                visibility: 'private'
            });
        } else if (action === 'user_banned') {
            const video = await Video.findById(report.videoId);
            if (video) {
                await User.findByIdAndUpdate(video.uploadedBy, {
                    isBanned: true,
                    banReason: `Reported content: ${report.reason}`
                });
            }
        }

        res.json({
            message: 'Report reviewed successfully',
            report
        });

    } catch (error) {
        console.error('Error reviewing report:', error);
        res.status(500).json({ error: 'Error reviewing report' });
    }
});

// ==================== FOLLOW/FOLLOWER ROUTES ====================

// Follow a User (sends follow request)
app.post('/api/users/:userId/follow', authenticateToken, async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUserId = req.user.id;

        if (targetUserId === currentUserId) {
            return res.status(400).json({ error: 'You cannot follow yourself' });
        }

        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const currentUser = await User.findById(currentUserId);

        // Check if already following
        if (currentUser.following.includes(targetUserId)) {
            return res.status(400).json({ error: 'Already following this user' });
        }

        // Check if already pending
        if (targetUser.pendingFollowers.includes(currentUserId)) {
            return res.status(400).json({ error: 'Follow request already pending' });
        }

        // Add to pending followers (requires approval)
        await User.findByIdAndUpdate(targetUserId, {
            $push: { pendingFollowers: currentUserId }
        });

        res.json({
            message: 'Follow request sent',
            status: 'pending'
        });

    } catch (error) {
        console.error('Follow error:', error);
        res.status(500).json({ error: 'Error sending follow request' });
    }
});

// Unfollow a User
app.delete('/api/users/:userId/follow', authenticateToken, async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUserId = req.user.id;

        await User.findByIdAndUpdate(currentUserId, {
            $pull: { following: targetUserId },
            $inc: { followingCount: -1 }
        });

        await User.findByIdAndUpdate(targetUserId, {
            $pull: { followers: currentUserId },
            $inc: { followerCount: -1 }
        });

        res.json({ message: 'Successfully unfollowed user' });

    } catch (error) {
        console.error('Unfollow error:', error);
        res.status(500).json({ error: 'Error unfollowing user' });
    }
});

// Approve Follow Request
app.post('/api/users/follow-requests/:userId/approve', authenticateToken, async (req, res) => {
    try {
        const followerUserId = req.params.userId;
        const currentUserId = req.user.id;

        const currentUser = await User.findById(currentUserId);

        // Check if the user has a pending request
        if (!currentUser.pendingFollowers.includes(followerUserId)) {
            return res.status(400).json({ error: 'No pending follow request from this user' });
        }

        // Remove from pending and add to followers
        await User.findByIdAndUpdate(currentUserId, {
            $pull: { pendingFollowers: followerUserId },
            $push: { followers: followerUserId },
            $inc: { followerCount: 1 }
        });

        // Add to following for the requester
        await User.findByIdAndUpdate(followerUserId, {
            $push: { following: currentUserId },
            $inc: { followingCount: 1 }
        });

        res.json({ message: 'Follow request approved' });

    } catch (error) {
        console.error('Approve error:', error);
        res.status(500).json({ error: 'Error approving follow request' });
    }
});

// Reject Follow Request
app.post('/api/users/follow-requests/:userId/reject', authenticateToken, async (req, res) => {
    try {
        const followerUserId = req.params.userId;
        const currentUserId = req.user.id;

        const currentUser = await User.findById(currentUserId);

        // Check if the user has a pending request
        if (!currentUser.pendingFollowers.includes(followerUserId)) {
            return res.status(400).json({ error: 'No pending follow request from this user' });
        }

        // Remove from pending
        await User.findByIdAndUpdate(currentUserId, {
            $pull: { pendingFollowers: followerUserId }
        });

        res.json({ message: 'Follow request rejected' });

    } catch (error) {
        console.error('Reject error:', error);
        res.status(500).json({ error: 'Error rejecting follow request' });
    }
});

// Get Pending Follow Requests
app.get('/api/users/follow-requests', authenticateToken, async (req, res) => {
    try {
        const currentUser = await User.findById(req.user.id)
            .populate('pendingFollowers', 'username avatar bio followerCount uploadsCount');

        res.json({
            requests: currentUser.pendingFollowers || []
        });

    } catch (error) {
        console.error('Error fetching follow requests:', error);
        res.status(500).json({ error: 'Error fetching follow requests' });
    }
});

// Get User's Followers
app.get('/api/users/:userId/followers', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('followers', 'username avatar bio followerCount uploadsCount isVerified');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ followers: user.followers });

    } catch (error) {
        console.error('Error fetching followers:', error);
        res.status(500).json({ error: 'Error fetching followers' });
    }
});

// Get User's Following
app.get('/api/users/:userId/following', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('following', 'username avatar bio followerCount uploadsCount isVerified');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ following: user.following });

    } catch (error) {
        console.error('Error fetching following:', error);
        res.status(500).json({ error: 'Error fetching following' });
    }
});

// ==================== ALBUM ROUTES ====================

// Create Album
app.post('/api/albums', authenticateToken, async (req, res) => {
    try {
        const { title, description, visibility, category, tags } = req.body;

        const album = new Album({
            title,
            description,
            visibility: visibility || 'public',
            category: category || 'other',
            tags: tags || [],
            createdBy: req.user.id
        });

        await album.save();

        res.status(201).json({
            message: 'Album created successfully',
            album
        });

    } catch (error) {
        console.error('Error creating album:', error);
        res.status(500).json({ error: 'Error creating album' });
    }
});

// Get User's Albums
app.get('/api/users/:userId/albums', async (req, res) => {
    try {
        const albums = await Album.find({
            createdBy: req.params.userId,
            visibility: { $in: ['public', 'unlisted'] }
        }).sort({ order: 1, createdAt: -1 });

        res.json({ albums });

    } catch (error) {
        console.error('Error fetching albums:', error);
        res.status(500).json({ error: 'Error fetching albums' });
    }
});

// Get Album with Videos
app.get('/api/albums/:albumId', async (req, res) => {
    try {
        const album = await Album.findById(req.params.albumId)
            .populate('createdBy', 'username avatar isVerified');

        if (!album) {
            return res.status(404).json({ error: 'Album not found' });
        }

        const videos = await Video.find({
            albumId: req.params.albumId,
            visibility: 'public'
        }).populate('uploadedBy', 'username avatar').sort({ createdAt: -1 });

        res.json({
            album,
            videos
        });

    } catch (error) {
        console.error('Error fetching album:', error);
        res.status(500).json({ error: 'Error fetching album' });
    }
});

// Update Album
app.put('/api/albums/:albumId', authenticateToken, async (req, res) => {
    try {
        const album = await Album.findById(req.params.albumId);

        if (!album) {
            return res.status(404).json({ error: 'Album not found' });
        }

        if (album.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const { title, description, visibility, category, tags } = req.body;

        const updatedAlbum = await Album.findByIdAndUpdate(
            req.params.albumId,
            { title, description, visibility, category, tags },
            { new: true }
        );

        res.json(updatedAlbum);

    } catch (error) {
        console.error('Error updating album:', error);
        res.status(500).json({ error: 'Error updating album' });
    }
});

// Delete Album
app.delete('/api/albums/:albumId', authenticateToken, async (req, res) => {
    try {
        const album = await Album.findById(req.params.albumId);

        if (!album) {
            return res.status(404).json({ error: 'Album not found' });
        }

        if (album.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        // Remove album reference from videos
        await Video.updateMany(
            { albumId: req.params.albumId },
            { $set: { albumId: null } }
        );

        await Album.findByIdAndDelete(req.params.albumId);

        res.json({ message: 'Album deleted successfully' });

    } catch (error) {
        console.error('Error deleting album:', error);
        res.status(500).json({ error: 'Error deleting album' });
    }
});

// ==================== USER PROFILE ROUTES ====================

// Get User Profile
app.get('/api/users/:userId', optionalAuth, async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).select('-password');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const videos = await Video.find({ uploadedBy: req.params.userId })
            .sort({ createdAt: -1 })
            .limit(12);

        // Check if current user is following this profile
        let isFollowing = false;
        let isPending = false;
        if (req.user) {
            const currentUser = await User.findById(req.user.id);
            if (currentUser) {
                isFollowing = currentUser.following.includes(req.params.userId);
                isPending = user.pendingFollowers.includes(req.user.id);
            }
        }

        res.json({
            user,
            videos,
            isFollowing,
            isPending
        });

    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({ error: 'Error fetching user profile' });
    }
});

// Update User Profile
app.put('/api/users/profile', authenticateToken, async (req, res) => {
    try {
        const { bio, website, socialLinks, coverImage } = req.body;

        const updateData = {};
        if (bio !== undefined) updateData.bio = bio;
        if (website !== undefined) updateData.website = website;
        if (socialLinks !== undefined) updateData.socialLinks = socialLinks;
        if (coverImage !== undefined) updateData.coverImage = coverImage;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updateData,
            { new: true }
        ).select('-password');

        res.json(user);

    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ error: 'Error updating profile' });
    }
});

// Get Feed from Following
app.get('/api/feed/following', authenticateToken, async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (page - 1) * limit;

        const user = await User.findById(req.user.id);

        if (!user.following || user.following.length === 0) {
            return res.json({
                videos: [],
                pagination: { total: 0, page: 1, pages: 0 }
            });
        }

        const videos = await Video.find({
            uploadedBy: { $in: user.following },
            visibility: 'public'
        })
            .populate('uploadedBy', 'username avatar isVerified')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Video.countDocuments({
            uploadedBy: { $in: user.following },
            visibility: 'public'
        });

        res.json({
            videos,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error('Error fetching feed:', error);
        res.status(500).json({ error: 'Error fetching feed' });
    }
});

// Discover Creators
app.get('/api/discover/creators', async (req, res) => {
    try {
        const { page = 1, limit = 20, sortBy = 'popular' } = req.query;
        const skip = (page - 1) * limit;

        let sortOptions = {};
        switch (sortBy) {
            case 'popular':
                sortOptions = { followerCount: -1 };
                break;
            case 'active':
                sortOptions = { uploadsCount: -1 };
                break;
            case 'new':
                sortOptions = { createdAt: -1 };
                break;
            default:
                sortOptions = { followerCount: -1 };
        }

        const creators = await User.find({
            uploadsCount: { $gt: 0 }
        })
            .select('username avatar bio followerCount uploadsCount isVerified createdAt')
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await User.countDocuments({ uploadsCount: { $gt: 0 } });

        res.json({
            creators,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error('Error discovering creators:', error);
        res.status(500).json({ error: 'Error discovering creators' });
    }
});

// ==================== SUBSCRIPTION & MONETIZATION ROUTES ====================

// Enable Monetization for Creator
app.post('/api/users/monetization/enable', authenticateToken, async (req, res) => {
    try {
        const { tiers } = req.body;

        const user = await User.findById(req.user.id);

        if (user.accountType !== 'creator') {
            return res.status(400).json({ error: 'Only creators can enable monetization' });
        }

        // Update subscription tiers
        if (tiers) {
            user.subscriptionTiers = tiers;
        }

        user.isMonetized = true;
        await user.save();

        res.json({
            message: 'Monetization enabled successfully',
            user: user.getPublicProfile()
        });

    } catch (error) {
        console.error('Error enabling monetization:', error);
        res.status(500).json({ error: 'Error enabling monetization' });
    }
});

// Update Subscription Tiers
app.put('/api/users/monetization/tiers', authenticateToken, async (req, res) => {
    try {
        const { tiers } = req.body;

        const user = await User.findById(req.user.id);

        if (!user.isMonetized) {
            return res.status(400).json({ error: 'Monetization not enabled' });
        }

        user.subscriptionTiers = tiers;
        await user.save();

        res.json({
            message: 'Subscription tiers updated',
            tiers: user.subscriptionTiers
        });

    } catch (error) {
        console.error('Error updating tiers:', error);
        res.status(500).json({ error: 'Error updating subscription tiers' });
    }
});

// Subscribe to Creator
app.post('/api/subscriptions/subscribe', authenticateToken, async (req, res) => {
    try {
        const { creatorId, tier, paymentMethod } = req.body;

        const creator = await User.findById(creatorId);
        if (!creator || !creator.isMonetized) {
            return res.status(404).json({ error: 'Creator not found or not monetized' });
        }

        // Check if tier is enabled
        if (!creator.subscriptionTiers[tier]?.enabled) {
            return res.status(400).json({ error: 'This subscription tier is not available' });
        }

        // Check if already subscribed
        const existingSubscription = await Subscription.findOne({
            subscriber: req.user.id,
            creator: creatorId,
            status: 'active'
        });

        if (existingSubscription) {
            return res.status(400).json({ error: 'Already subscribed to this creator' });
        }

        const price = creator.subscriptionTiers[tier].price;
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 1); // 1 month subscription

        // Create subscription (in real app, this would be after payment confirmation)
        const subscription = new Subscription({
            subscriber: req.user.id,
            creator: creatorId,
            tier,
            price,
            status: paymentMethod === 'test' ? 'active' : 'pending',
            endDate,
            nextBillingDate: endDate,
            paymentMethod: paymentMethod || 'test'
        });

        await subscription.save();

        // Update creator stats
        if (subscription.status === 'active') {
            await User.findByIdAndUpdate(creatorId, {
                $inc: { subscriberCount: 1 }
            });
        }

        res.status(201).json({
            message: 'Subscription created successfully',
            subscription
        });

    } catch (error) {
        console.error('Error creating subscription:', error);
        res.status(500).json({ error: 'Error creating subscription' });
    }
});

// Get My Subscriptions (as subscriber)
app.get('/api/subscriptions/my-subscriptions', authenticateToken, async (req, res) => {
    try {
        const subscriptions = await Subscription.find({
            subscriber: req.user.id,
            status: { $in: ['active', 'pending'] }
        })
        .populate('creator', 'username avatar bio subscriberCount isMonetized')
        .sort({ createdAt: -1 });

        res.json({ subscriptions });

    } catch (error) {
        console.error('Error fetching subscriptions:', error);
        res.status(500).json({ error: 'Error fetching subscriptions' });
    }
});

// Get My Subscribers (as creator)
app.get('/api/subscriptions/my-subscribers', authenticateToken, async (req, res) => {
    try {
        const subscriptions = await Subscription.find({
            creator: req.user.id,
            status: 'active'
        })
        .populate('subscriber', 'username avatar createdAt')
        .sort({ createdAt: -1 });

        res.json({ subscriptions });

    } catch (error) {
        console.error('Error fetching subscribers:', error);
        res.status(500).json({ error: 'Error fetching subscribers' });
    }
});

// Cancel Subscription
app.post('/api/subscriptions/:subscriptionId/cancel', authenticateToken, async (req, res) => {
    try {
        const { reason } = req.body;
        const subscription = await Subscription.findById(req.params.subscriptionId);

        if (!subscription) {
            return res.status(404).json({ error: 'Subscription not found' });
        }

        if (subscription.subscriber.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        await subscription.cancel(reason);

        // Update creator stats
        await User.findByIdAndUpdate(subscription.creator, {
            $inc: { subscriberCount: -1 }
        });

        res.json({
            message: 'Subscription cancelled',
            subscription
        });

    } catch (error) {
        console.error('Error cancelling subscription:', error);
        res.status(500).json({ error: 'Error cancelling subscription' });
    }
});

// Check Subscription Status
app.get('/api/subscriptions/check/:creatorId', authenticateToken, async (req, res) => {
    try {
        const subscription = await Subscription.findOne({
            subscriber: req.user.id,
            creator: req.params.creatorId,
            status: 'active'
        });

        res.json({
            isSubscribed: !!subscription,
            subscription: subscription || null
        });

    } catch (error) {
        console.error('Error checking subscription:', error);
        res.status(500).json({ error: 'Error checking subscription' });
    }
});

// Get Creator Earnings (creator only)
app.get('/api/monetization/earnings', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user.isMonetized) {
            return res.status(400).json({ error: 'Monetization not enabled' });
        }

        // Get all active subscriptions with populated subscriber data
        const subscriptions = await Subscription.find({
            creator: req.user.id,
            status: 'active'
        }).populate('subscriber', 'username avatar createdAt');

        // Calculate monthly earnings
        const monthlyEarnings = subscriptions.reduce((sum, sub) => sum + sub.price, 0);

        // Get earnings by tier with count and total
        const earningsByTier = {
            basic: { count: 0, total: 0 },
            premium: { count: 0, total: 0 },
            vip: { count: 0, total: 0 }
        };

        subscriptions.forEach(sub => {
            if (earningsByTier[sub.tier]) {
                earningsByTier[sub.tier].count += 1;
                earningsByTier[sub.tier].total += sub.price;
            }
        });

        // Get recent subscribers (last 10)
        const recentSubscribers = subscriptions
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 10)
            .map(sub => ({
                subscriber: sub.subscriber,
                tier: sub.tier,
                price: sub.price,
                startDate: sub.createdAt
            }));

        res.json({
            totalEarnings: user.totalEarnings || 0,
            monthlyEarnings,
            activeSubscribers: subscriptions.length,
            earningsByTier,
            recentSubscribers,
            subscriptionTiers: user.subscriptionTiers
        });

    } catch (error) {
        console.error('Error fetching earnings:', error);
        res.status(500).json({ error: 'Error fetching earnings' });
    }
});

// ==================== STRIPE PAYMENT ROUTES ====================

// Get Stripe Publishable Key
app.get('/api/stripe/config', (req, res) => {
    res.json({
        publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || ''
    });
});

// Create Stripe Checkout Session
app.post('/api/stripe/create-checkout-session', authenticateToken, async (req, res) => {
    try {
        const { creatorId, tier } = req.body;

        const creator = await User.findById(creatorId);
        if (!creator || !creator.isMonetized) {
            return res.status(404).json({ error: 'Creator not found or not monetized' });
        }

        // Check if tier is enabled
        if (!creator.subscriptionTiers[tier]?.enabled) {
            return res.status(400).json({ error: 'This subscription tier is not available' });
        }

        const user = await User.findById(req.user.id);
        const price = creator.subscriptionTiers[tier].price;

        // Create or get Stripe customer
        if (!user.stripeCustomerId) {
            const customerId = await createStripeCustomer(user.email, user._id);
            user.stripeCustomerId = customerId;
            await user.save();
        }

        // Create or get Stripe price
        const priceId = await createOrGetPrice(price, tier, creatorId);

        // Create checkout session URLs
        const successUrl = `${process.env.FRONTEND_URL || 'http://localhost:8000'}?subscription=success`;
        const cancelUrl = `${process.env.FRONTEND_URL || 'http://localhost:8000'}?subscription=cancelled`;
        const metadata = { userId: user._id.toString(), creatorId: creatorId, tier: tier };

        let session;

        // Check if creator has Stripe Connect enabled
        if (creator.stripeConnectAccountId && creator.stripeOnboardingComplete) {
            // Use Connect checkout with 20% application fee
            session = await createConnectCheckoutSession(
                user.stripeCustomerId,
                priceId,
                creator.stripeConnectAccountId,
                metadata,
                successUrl,
                cancelUrl
            );
        } else {
            // Use standard checkout (legacy, no platform fee)
            session = await createCheckoutSession(
                user.stripeCustomerId,
                priceId,
                metadata,
                successUrl,
                cancelUrl
            );
        }

        res.json({ sessionId: session.id, url: session.url });

    } catch (error) {
        console.error('Error creating checkout session:', error);
        res.status(500).json({ error: 'Error creating checkout session' });
    }
});

// Stripe Webhook Handler
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];

    try {
        const event = verifyWebhookSignature(req.body, sig);

        // Handle the event
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object;
                const { userId, creatorId, tier } = session.metadata;

                // Create subscription in database
                const creator = await User.findById(creatorId);
                const price = creator.subscriptionTiers[tier].price;
                const endDate = new Date();
                endDate.setMonth(endDate.getMonth() + 1);

                const subscription = new Subscription({
                    subscriber: userId,
                    creator: creatorId,
                    tier,
                    price,
                    status: 'active',
                    endDate,
                    nextBillingDate: endDate,
                    stripeSubscriptionId: session.subscription,
                    stripeCustomerId: session.customer,
                    paymentMethod: 'stripe'
                });

                await subscription.save();

                // Update creator stats
                await User.findByIdAndUpdate(creatorId, {
                    $inc: { subscriberCount: 1, totalEarnings: price }
                });

                console.log(`✅ Subscription created for user ${userId} to creator ${creatorId}`);
                break;
            }

            case 'customer.subscription.deleted': {
                const stripeSubscription = event.data.object;

                // Mark subscription as cancelled
                await Subscription.findOneAndUpdate(
                    { stripeSubscriptionId: stripeSubscription.id },
                    { status: 'cancelled', cancelledAt: new Date() }
                );

                console.log(`❌ Subscription ${stripeSubscription.id} cancelled`);
                break;
            }

            case 'invoice.payment_succeeded': {
                const invoice = event.data.object;
                const stripeSubscriptionId = invoice.subscription;

                if (stripeSubscriptionId) {
                    // Update subscription payment info
                    const subscription = await Subscription.findOne({ stripeSubscriptionId });
                    if (subscription) {
                        subscription.lastPaymentDate = new Date();
                        subscription.lastPaymentAmount = invoice.amount_paid / 100; // Convert from cents
                        subscription.totalPaid = (subscription.totalPaid || 0) + (invoice.amount_paid / 100);
                        await subscription.save();

                        // Update creator earnings
                        await User.findByIdAndUpdate(subscription.creator, {
                            $inc: { totalEarnings: invoice.amount_paid / 100 }
                        });
                    }
                }

                console.log(`💰 Payment succeeded for invoice ${invoice.id}`);
                break;
            }

            case 'invoice.payment_failed': {
                const invoice = event.data.object;
                console.log(`❌ Payment failed for invoice ${invoice.id}`);
                break;
            }

            default:
                console.log(`Unhandled event type ${event.type}`);
        }

        res.json({ received: true });

    } catch (error) {
        console.error('Webhook error:', error);
        return res.status(400).send(`Webhook Error: ${error.message}`);
    }
});

// ==================== STRIPE CONNECT ROUTES ====================

// Create Stripe Connect Account for Creator
app.post('/api/stripe/connect/create', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (user.accountType !== 'creator') {
            return res.status(400).json({ error: 'Only creators can connect Stripe accounts' });
        }

        // Check if already has Connect account
        if (user.stripeConnectAccountId && user.stripeOnboardingComplete) {
            return res.status(400).json({ error: 'Stripe account already connected' });
        }

        // Create or retrieve Connect account
        let accountId = user.stripeConnectAccountId;
        if (!accountId) {
            accountId = await createConnectAccount(user.email, user._id);
            user.stripeConnectAccountId = accountId;
            await user.save();
        }

        // Create onboarding link
        const returnUrl = `${process.env.FRONTEND_URL || 'http://localhost:8000'}/monetization?connect=success`;
        const refreshUrl = `${process.env.FRONTEND_URL || 'http://localhost:8000'}/monetization?connect=refresh`;

        const onboardingUrl = await createAccountLink(accountId, returnUrl, refreshUrl);

        res.json({
            url: onboardingUrl,
            accountId: accountId
        });

    } catch (error) {
        console.error('Error creating Connect account:', error);
        res.status(500).json({ error: 'Error creating Stripe Connect account' });
    }
});

// Get Stripe Connect Account Status
app.get('/api/stripe/connect/status', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user.stripeConnectAccountId) {
            return res.json({
                connected: false,
                chargesEnabled: false,
                payoutsEnabled: false,
                detailsSubmitted: false
            });
        }

        const accountStatus = await getConnectAccountStatus(user.stripeConnectAccountId);

        // Update user fields if changed
        if (accountStatus.chargesEnabled !== user.stripeChargesEnabled ||
            accountStatus.payoutsEnabled !== user.stripePayoutsEnabled ||
            accountStatus.detailsSubmitted !== user.stripeDetailsSubmitted) {

            user.stripeChargesEnabled = accountStatus.chargesEnabled;
            user.stripePayoutsEnabled = accountStatus.payoutsEnabled;
            user.stripeDetailsSubmitted = accountStatus.detailsSubmitted;
            user.stripeOnboardingComplete = accountStatus.chargesEnabled && accountStatus.detailsSubmitted;
            await user.save();
        }

        res.json({
            connected: true,
            ...accountStatus
        });

    } catch (error) {
        console.error('Error fetching Connect status:', error);
        res.status(500).json({ error: 'Error fetching Stripe Connect status' });
    }
});

// Get Stripe Express Dashboard Login Link
app.get('/api/stripe/connect/dashboard', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user.stripeConnectAccountId) {
            return res.status(400).json({ error: 'No Stripe account connected' });
        }

        const loginUrl = await createLoginLink(user.stripeConnectAccountId);

        res.json({ url: loginUrl });

    } catch (error) {
        console.error('Error creating login link:', error);
        res.status(500).json({ error: 'Error accessing Stripe dashboard' });
    }
});

// Refresh Connect Onboarding
app.post('/api/stripe/connect/refresh', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user.stripeConnectAccountId) {
            return res.status(400).json({ error: 'No Stripe account found' });
        }

        const returnUrl = `${process.env.FRONTEND_URL || 'http://localhost:8000'}/monetization?connect=success`;
        const refreshUrl = `${process.env.FRONTEND_URL || 'http://localhost:8000'}/monetization?connect=refresh`;

        const onboardingUrl = await createAccountLink(user.stripeConnectAccountId, returnUrl, refreshUrl);

        res.json({ url: onboardingUrl });

    } catch (error) {
        console.error('Error refreshing Connect onboarding:', error);
        res.status(500).json({ error: 'Error refreshing Stripe Connect onboarding' });
    }
});

// ==================== ADMIN ROUTES ====================

// Get Dashboard Stats (Admin)
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
    try {
        // Check if user is admin
        const user = await User.findById(req.user.id);
        if (user.accountType !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const totalUsers = await User.countDocuments();
        const totalVideos = await Video.countDocuments();
        const totalSubscriptions = await Subscription.countDocuments({ status: 'active' });
        const totalViews = await Video.aggregate([
            { $group: { _id: null, total: { $sum: '$views' } } }
        ]);

        res.json({
            totalUsers,
            totalVideos,
            totalSubscriptions,
            totalViews: totalViews[0]?.total || 0
        });

    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: 'Error fetching stats' });
    }
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 FlashrTV Server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🎥 Free Video Sharing Platform - No Subscriptions!`);
});

module.exports = app;
