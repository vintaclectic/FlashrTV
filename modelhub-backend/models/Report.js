const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    videoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Video',
        required: true
    },
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reason: {
        type: String,
        required: true,
        enum: [
            'illegal_content',
            'underage_content',
            'non_consensual',
            'copyright',
            'spam',
            'harassment',
            'violence',
            'hate_speech',
            'other'
        ]
    },
    description: {
        type: String,
        maxlength: 1000
    },
    status: {
        type: String,
        enum: ['pending', 'reviewing', 'resolved', 'dismissed'],
        default: 'pending'
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    reviewedAt: {
        type: Date,
        default: null
    },
    adminNotes: {
        type: String,
        maxlength: 2000
    },
    action: {
        type: String,
        enum: ['none', 'warning', 'video_removed', 'user_banned'],
        default: 'none'
    }
}, {
    timestamps: true
});

// Indexes for efficient queries
reportSchema.index({ videoId: 1, reportedBy: 1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reviewedBy: 1 });

module.exports = mongoose.model('Report', reportSchema);
