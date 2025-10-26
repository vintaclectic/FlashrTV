const mongoose = require('mongoose');

const albumSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        maxlength: 1000,
        default: ''
    },
    coverImage: {
        type: String,
        default: '/uploads/album-covers/default-album.jpg'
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
    totalViews: {
        type: Number,
        default: 0
    },
    visibility: {
        type: String,
        enum: ['public', 'unlisted', 'private'],
        default: 'public'
    },
    category: {
        type: String,
        enum: [
            'all',
            'trending',
            'new',
            'female',
            'male',
            'fashion',
            'fitness',
            'commercial',
            'editorial',
            'lifestyle',
            'beauty',
            'other'
        ],
        default: 'other'
    },
    tags: [{
        type: String,
        trim: true
    }],
    isDefault: {
        type: Boolean,
        default: false // Each user can have a default "All Videos" album
    },
    order: {
        type: Number,
        default: 0 // For custom ordering of albums
    }
}, {
    timestamps: true
});

// Indexes
albumSchema.index({ createdBy: 1, createdAt: -1 });
albumSchema.index({ visibility: 1 });
albumSchema.index({ category: 1 });
albumSchema.index({ tags: 1 });

// Method to get album with video count
albumSchema.methods.getAlbumInfo = async function() {
    const Video = mongoose.model('Video');
    const videoCount = await Video.countDocuments({ albumId: this._id });

    return {
        id: this._id,
        title: this.title,
        description: this.description,
        coverImage: this.coverImage,
        videoCount: videoCount,
        totalViews: this.totalViews,
        visibility: this.visibility,
        category: this.category,
        tags: this.tags,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
    };
};

module.exports = mongoose.model('Album', albumSchema);
