const mongoose = require('mongoose');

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
            'amateur',
            'professional',
            'couples',
            'solo',
            'artistic',
            'educational'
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

// Indexes for search and filtering
videoSchema.index({ title: 'text', description: 'text', tags: 'text' });
videoSchema.index({ uploadedBy: 1, createdAt: -1 });
videoSchema.index({ category: 1, createdAt: -1 });
videoSchema.index({ views: -1 });
videoSchema.index({ likes: -1 });
videoSchema.index({ albumId: 1 });
videoSchema.index({ visibility: 1 });

// Virtual for formatted duration
videoSchema.virtual('formattedDuration').get(function() {
    return this.duration;
});

// Method to check if user has access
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

module.exports = mongoose.model('Video', videoSchema);
