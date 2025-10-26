const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

// Helper to create a Stripe customer
async function createStripeCustomer(email, userId) {
    try {
        const customer = await stripe.customers.create({
            email: email,
            metadata: {
                userId: userId.toString()
            }
        });
        return customer.id;
    } catch (error) {
        console.error('Error creating Stripe customer:', error);
        throw error;
    }
}

// Helper to create a subscription
async function createStripeSubscription(customerId, priceId, metadata = {}) {
    try {
        const subscription = await stripe.subscriptions.create({
            customer: customerId,
            items: [{ price: priceId }],
            payment_behavior: 'default_incomplete',
            payment_settings: { save_default_payment_method: 'on_subscription' },
            expand: ['latest_invoice.payment_intent'],
            metadata: metadata
        });
        return subscription;
    } catch (error) {
        console.error('Error creating Stripe subscription:', error);
        throw error;
    }
}

// Helper to cancel a subscription
async function cancelStripeSubscription(subscriptionId) {
    try {
        const subscription = await stripe.subscriptions.cancel(subscriptionId);
        return subscription;
    } catch (error) {
        console.error('Error canceling Stripe subscription:', error);
        throw error;
    }
}

// Helper to create a price for a subscription tier
async function createOrGetPrice(amount, tierName, creatorId) {
    try {
        // Try to find existing price first
        const prices = await stripe.prices.list({
            active: true,
            limit: 100
        });

        const existingPrice = prices.data.find(p =>
            p.unit_amount === Math.round(amount * 100) &&
            p.metadata.tierName === tierName &&
            p.metadata.creatorId === creatorId
        );

        if (existingPrice) {
            return existingPrice.id;
        }

        // Create new price
        const price = await stripe.prices.create({
            unit_amount: Math.round(amount * 100), // Convert to cents
            currency: 'usd',
            recurring: { interval: 'month' },
            product_data: {
                name: `${tierName} Tier Subscription`,
                metadata: {
                    tierName: tierName,
                    creatorId: creatorId
                }
            },
            metadata: {
                tierName: tierName,
                creatorId: creatorId
            }
        });

        return price.id;
    } catch (error) {
        console.error('Error creating price:', error);
        throw error;
    }
}

// Helper to create a checkout session
async function createCheckoutSession(customerId, priceId, metadata = {}, successUrl, cancelUrl) {
    try {
        const session = await stripe.checkout.sessions.create({
            customer: customerId,
            payment_method_types: ['card'],
            line_items: [{
                price: priceId,
                quantity: 1
            }],
            mode: 'subscription',
            success_url: successUrl,
            cancel_url: cancelUrl,
            metadata: metadata
        });
        return session;
    } catch (error) {
        console.error('Error creating checkout session:', error);
        throw error;
    }
}

// Helper to verify webhook signature
function verifyWebhookSignature(payload, signature) {
    try {
        const event = stripe.webhooks.constructEvent(
            payload,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder'
        );
        return event;
    } catch (error) {
        console.error('Webhook signature verification failed:', error);
        throw error;
    }
}

// ===== STRIPE CONNECT FUNCTIONS =====

// Helper to create a Stripe Connect account for creators
async function createConnectAccount(email, userId) {
    try {
        const account = await stripe.accounts.create({
            type: 'express',
            email: email,
            capabilities: {
                card_payments: { requested: true },
                transfers: { requested: true }
            },
            metadata: {
                userId: userId.toString()
            }
        });
        return account.id;
    } catch (error) {
        console.error('Error creating Connect account:', error);
        throw error;
    }
}

// Helper to create account link for onboarding
async function createAccountLink(accountId, returnUrl, refreshUrl) {
    try {
        const accountLink = await stripe.accountLinks.create({
            account: accountId,
            refresh_url: refreshUrl,
            return_url: returnUrl,
            type: 'account_onboarding'
        });
        return accountLink.url;
    } catch (error) {
        console.error('Error creating account link:', error);
        throw error;
    }
}

// Helper to retrieve Connect account status
async function getConnectAccountStatus(accountId) {
    try {
        const account = await stripe.accounts.retrieve(accountId);
        return {
            chargesEnabled: account.charges_enabled,
            payoutsEnabled: account.payouts_enabled,
            detailsSubmitted: account.details_submitted,
            requirements: account.requirements
        };
    } catch (error) {
        console.error('Error retrieving account status:', error);
        throw error;
    }
}

// Helper to create checkout session with application fee (20% platform fee)
async function createConnectCheckoutSession(customerId, priceId, connectedAccountId, metadata = {}, successUrl, cancelUrl) {
    try {
        const platformFeePercent = parseInt(process.env.STRIPE_PLATFORM_FEE_PERCENT || '20');

        // Get price details to calculate fee
        const price = await stripe.prices.retrieve(priceId);
        const amount = price.unit_amount;
        const applicationFee = Math.round(amount * (platformFeePercent / 100));

        const session = await stripe.checkout.sessions.create({
            customer: customerId,
            payment_method_types: ['card'],
            line_items: [{
                price: priceId,
                quantity: 1
            }],
            mode: 'subscription',
            success_url: successUrl,
            cancel_url: cancelUrl,
            metadata: metadata,
            payment_intent_data: {
                application_fee_amount: applicationFee,
                transfer_data: {
                    destination: connectedAccountId
                }
            },
            subscription_data: {
                application_fee_percent: platformFeePercent,
                metadata: metadata
            }
        });
        return session;
    } catch (error) {
        console.error('Error creating Connect checkout session:', error);
        throw error;
    }
}

// Helper to create a login link for Express Dashboard
async function createLoginLink(accountId) {
    try {
        const loginLink = await stripe.accounts.createLoginLink(accountId);
        return loginLink.url;
    } catch (error) {
        console.error('Error creating login link:', error);
        throw error;
    }
}

module.exports = {
    stripe,
    createStripeCustomer,
    createStripeSubscription,
    cancelStripeSubscription,
    createOrGetPrice,
    createCheckoutSession,
    verifyWebhookSignature,
    // Stripe Connect
    createConnectAccount,
    createAccountLink,
    getConnectAccountStatus,
    createConnectCheckoutSession,
    createLoginLink
};
