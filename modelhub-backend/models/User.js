const mongoose = require('mongoose');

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
    banReason: String,
    termsAcceptedAt: {
        type: Date,
        default: null
    },
    ageVerifiedAt: {
        type: Date,
        default: null
    },
    // Monetization & Subscriptions
    isMonetized: {
        type: Boolean,
        default: false
    },
    subscriptionTiers: {
        basic: {
            enabled: { type: Boolean, default: false },
            price: { type: Number, default: 4.99 },
            description: { type: String, default: '' }
        },
        premium: {
            enabled: { type: Boolean, default: false },
            price: { type: Number, default: 9.99 },
            description: { type: String, default: '' }
        },
        vip: {
            enabled: { type: Boolean, default: false },
            price: { type: Number, default: 19.99 },
            description: { type: String, default: '' }
        }
    },
    subscriberCount: {
        type: Number,
        default: 0
    },
    totalEarnings: {
        type: Number,
        default: 0
    },
    // Stripe integration
    stripeAccountId: {
        type: String,
        default: null
    },
    stripeCustomerId: {
        type: String,
        default: null
    },
    // Stripe Connect (for creators receiving payments)
    stripeConnectAccountId: {
        type: String,
        default: null
    },
    stripeOnboardingComplete: {
        type: Boolean,
        default: false
    },
    stripeChargesEnabled: {
        type: Boolean,
        default: false
    },
    stripePayoutsEnabled: {
        type: Boolean,
        default: false
    },
    stripeDetailsSubmitted: {
        type: Boolean,
        default: false
    },
    payoutMethod: {
        type: String,
        enum: ['stripe', 'paypal', 'bank'],
        default: 'stripe'
    },
    payoutEmail: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

// Index for search optimization
userSchema.index({ username: 'text', email: 'text' });

// Method to get public profile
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

module.exports = mongoose.model('User', userSchema);
