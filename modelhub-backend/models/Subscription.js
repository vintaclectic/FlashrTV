const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    subscriber: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tier: {
        type: String,
        enum: ['basic', 'premium', 'vip'],
        default: 'basic'
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ['active', 'cancelled', 'expired', 'pending', 'failed'],
        default: 'pending'
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: {
        type: Date,
        required: true
    },
    nextBillingDate: {
        type: Date
    },
    autoRenew: {
        type: Boolean,
        default: true
    },
    // Stripe integration
    stripeSubscriptionId: {
        type: String,
        default: null
    },
    stripeCustomerId: {
        type: String,
        default: null
    },
    stripePaymentIntentId: {
        type: String,
        default: null
    },
    // Payment tracking
    paymentMethod: {
        type: String,
        enum: ['stripe', 'paypal', 'test'],
        default: 'stripe'
    },
    lastPaymentDate: {
        type: Date,
        default: null
    },
    lastPaymentAmount: {
        type: Number,
        default: 0
    },
    totalPaid: {
        type: Number,
        default: 0
    },
    // Cancellation
    cancelledAt: {
        type: Date,
        default: null
    },
    cancelReason: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

// Indexes for efficient queries
subscriptionSchema.index({ subscriber: 1, creator: 1 });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ creator: 1, status: 1 });
subscriptionSchema.index({ nextBillingDate: 1, status: 1 });

// Method to check if subscription is active
subscriptionSchema.methods.isActive = function() {
    return this.status === 'active' && this.endDate > new Date();
};

// Method to renew subscription
subscriptionSchema.methods.renew = async function(months = 1) {
    const newEndDate = new Date(this.endDate);
    newEndDate.setMonth(newEndDate.getMonth() + months);

    this.endDate = newEndDate;
    this.nextBillingDate = newEndDate;
    this.status = 'active';

    return this.save();
};

// Method to cancel subscription
subscriptionSchema.methods.cancel = async function(reason = null) {
    this.status = 'cancelled';
    this.cancelledAt = new Date();
    this.cancelReason = reason;
    this.autoRenew = false;

    return this.save();
};

module.exports = mongoose.model('Subscription', subscriptionSchema);
