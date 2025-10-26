# Stripe Connect Setup Guide - 20% Platform Fee

## Overview
This guide will help you set up Stripe Connect to collect 20% of all transactions while paying creators 80%.

## Step 1: Enable Stripe Connect

1. Go to https://dashboard.stripe.com
2. Navigate to **Connect** in the left sidebar
3. Click **Get Started**
4. Choose **Platform or marketplace** as your business type
5. Complete the onboarding questionnaire

## Step 2: Get Your API Keys

1. Go to **Developers** → **API keys**
2. You need these keys:
   - **Publishable key**: `pk_test_...` (for frontend)
   - **Secret key**: `sk_test_...` (for backend)
   - **Webhook signing secret**: `whsec_...` (created in Step 4)

## Step 3: Configure Connect Settings

1. Go to **Connect** → **Settings**
2. Set **Platform name**: FlashrTV
3. Under **Branding**:
   - Upload your logo
   - Set brand color
4. Under **Onboarding**:
   - Enable **Express** accounts (recommended for creators)
   - Set **Return URL**: `http://localhost:8000` (or your domain)
   - Set **Refresh URL**: `http://localhost:8000/connect/refresh`

## Step 4: Set Up Webhooks

1. Go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. Enter your webhook URL: `http://localhost:5000/api/stripe/webhook`
   - For production: `https://yourdomain.com/api/stripe/webhook`
4. Select these events:
   - `checkout.session.completed`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `account.updated` (for Connect accounts)
   - `account.application.deauthorized`
5. Copy the **Signing secret** (`whsec_...`)

## Step 5: Update Your .env File

Add these to `modelhub-backend/.env`:

```env
# Stripe API Keys
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
STRIPE_SECRET_KEY=sk_test_YOUR_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET_HERE

# Platform Fee (20%)
STRIPE_PLATFORM_FEE_PERCENT=20

# Connect Settings
STRIPE_CONNECT_REDIRECT_URI=http://localhost:8000/connect/callback
STRIPE_CONNECT_REFRESH_URI=http://localhost:8000/connect/refresh
```

## Step 6: Testing

Use Stripe's test mode:
- Test cards: https://stripe.com/docs/testing
- Test card: `4242 4242 4242 4242`
- Any future expiry date
- Any 3-digit CVC

## Step 7: Go Live

When ready for production:
1. Complete business verification in Stripe Dashboard
2. Switch from test keys to live keys
3. Update webhook endpoint to production URL
4. Enable live mode in Connect settings

## How It Works

1. **Creator Onboarding**: Creator connects their Stripe account
2. **Subscription Purchase**: User subscribes to creator
3. **Payment Split**:
   - Creator receives: 80% ($8.00 on a $10 subscription)
   - Platform (you) receives: 20% ($2.00)
4. **Automatic Transfers**: Stripe handles all transfers automatically

## Important Notes

- Stripe fees (~2.9% + 30¢) are deducted from the TOTAL before the split
- On a $10 subscription:
  - Stripe fee: ~$0.59
  - Platform gets: $2.00 (20% of $10)
  - Creator gets: $7.41 (80% of $10 minus Stripe fees)
- Creators must complete Stripe verification to receive payouts
- You can adjust the platform fee percentage in code (currently 20%)

## Support

- Stripe Documentation: https://stripe.com/docs/connect
- Express Accounts: https://stripe.com/docs/connect/express-accounts
- Application Fees: https://stripe.com/docs/connect/direct-charges
