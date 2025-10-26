const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Video = require('../models/Video');
const Comment = require('../models/Comment');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/modelhub')
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Video.deleteMany({});
        await Comment.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create Admin User
        const adminPassword = await bcrypt.hash('admin123', 10);
        const admin = await User.create({
            username: 'admin',
            email: 'admin@modelhub.com',
            password: adminPassword,
            accountType: 'admin',
            bio: 'Platform Administrator',
            isVerified: true
        });
        console.log('✅ Created admin user');

        // Create Sample Creators (Models)
        const creatorPassword = await bcrypt.hash('creator123', 10);
        
        const creators = await User.insertMany([
            {
                username: 'sophia_martinez',
                email: 'sophia@modelhub.com',
                password: creatorPassword,
                accountType: 'creator',
                isPremiumCreator: true,
                bio: 'Professional fashion model based in NYC. Featured in Vogue, Elle, and Harper\'s Bazaar.',
                avatar: '/uploads/avatars/sophia.jpg',
                isVerified: true,
                subscriberCount: 15420,
                uploadsCount: 45,
                subscriptionPrices: {
                    basic: 12.99,
                    premium: 24.99,
                    vip: 59.99
                },
                socialLinks: {
                    instagram: 'https://instagram.com/sophia_martinez',
                    twitter: 'https://twitter.com/sophiamartinez'
                }
            },
            {
                username: 'alex_chen',
                email: 'alex@modelhub.com',
                password: creatorPassword,
                accountType: 'creator',
                isPremiumCreator: true,
                bio: 'Male fitness and commercial model. Specializing in athletic wear and lifestyle shoots.',
                avatar: '/uploads/avatars/alex.jpg',
                isVerified: true,
                subscriberCount: 8900,
                uploadsCount: 32,
                subscriptionPrices: {
                    basic: 9.99,
                    premium: 19.99,
                    vip: 44.99
                }
            },
            {
                username: 'isabella_rose',
                email: 'isabella@modelhub.com',
                password: creatorPassword,
                accountType: 'creator',
                isPremiumCreator: true,
                bio: 'Editorial and runway model. Beauty campaigns and high fashion.',
                avatar: '/uploads/avatars/isabella.jpg',
                isVerified: true,
                subscriberCount: 22100,
                uploadsCount: 67,
                subscriptionPrices: {
                    basic: 14.99,
                    premium: 29.99,
                    vip: 69.99
                }
            },
            {
                username: 'marcus_johnson',
                email: 'marcus@modelhub.com',
                password: creatorPassword,
                accountType: 'creator',
                isPremiumCreator: false,
                bio: 'Aspiring commercial model. Building my portfolio!',
                avatar: '/uploads/avatars/marcus.jpg',
                isVerified: false,
                subscriberCount: 1200,
                uploadsCount: 12
            },
            {
                username: 'emma_lee',
                email: 'emma@modelhub.com',
                password: creatorPassword,
                accountType: 'creator',
                isPremiumCreator: true,
                bio: 'Plus-size model breaking boundaries. Body positivity advocate.',
                avatar: '/uploads/avatars/emma.jpg',
                isVerified: true,
                subscriberCount: 18750,
                uploadsCount: 54,
                subscriptionPrices: {
                    basic: 11.99,
                    premium: 22.99,
                    vip: 49.99
                }
            }
        ]);
        console.log('✅ Created sample creators');

        // Create Sample Viewers
        const viewerPassword = await bcrypt.hash('viewer123', 10);
        const viewers = await User.insertMany([
            {
                username: 'john_doe',
                email: 'john@example.com',
                password: viewerPassword,
                accountType: 'viewer',
                bio: 'Model enthusiast and fashion lover'
            },
            {
                username: 'jane_smith',
                email: 'jane@example.com',
                password: viewerPassword,
                accountType: 'viewer',
                bio: 'Photography and modeling fan'
            }
        ]);
        console.log('✅ Created sample viewers');

        // Create Sample Videos
        const videoCategories = ['female', 'male', 'fashion', 'fitness', 'commercial', 'editorial'];
        const videos = [];

        // Sophia's videos (premium creator)
        for (let i = 1; i <= 10; i++) {
            videos.push({
                title: `Fashion Photoshoot ${i} - Behind the Scenes`,
                description: `Exclusive behind-the-scenes footage from my latest fashion campaign shoot. See the full process from concept to final shots.`,
                videoUrl: `/uploads/videos/sophia-video-${i}.mp4`,
                thumbnailUrl: `/uploads/thumbnails/sophia-thumb-${i}.jpg`,
                duration: `${Math.floor(Math.random() * 20) + 5}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
                category: i <= 5 ? 'fashion' : 'female',
                tags: ['fashion', 'photoshoot', 'bts', 'professional'],
                uploadedBy: creators[0]._id,
                isPremium: i > 3,
                requiredSubscriptionTier: i > 7 ? 'premium' : 'basic',
                views: Math.floor(Math.random() * 50000) + 10000,
                likes: Math.floor(Math.random() * 5000) + 500,
                status: 'published',
                quality: '1080p',
                isFeatured: i === 1
            });
        }

        // Alex's videos
        for (let i = 1; i <= 8; i++) {
            videos.push({
                title: `Fitness Modeling Session ${i}`,
                description: `Professional fitness modeling content. Athletic wear campaigns and workout footage.`,
                videoUrl: `/uploads/videos/alex-video-${i}.mp4`,
                thumbnailUrl: `/uploads/thumbnails/alex-thumb-${i}.jpg`,
                duration: `${Math.floor(Math.random() * 15) + 5}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
                category: i <= 4 ? 'fitness' : 'male',
                tags: ['fitness', 'athletic', 'commercial', 'male-model'],
                uploadedBy: creators[1]._id,
                isPremium: i > 4,
                requiredSubscriptionTier: 'basic',
                views: Math.floor(Math.random() * 30000) + 5000,
                likes: Math.floor(Math.random() * 3000) + 300,
                status: 'published',
                quality: '1080p'
            });
        }

        // Isabella's videos (high-end premium)
        for (let i = 1; i <= 12; i++) {
            videos.push({
                title: `Editorial Campaign ${i} - Exclusive Content`,
                description: `High-fashion editorial content from luxury brand campaigns. Exclusive access for subscribers.`,
                videoUrl: `/uploads/videos/isabella-video-${i}.mp4`,
                thumbnailUrl: `/uploads/thumbnails/isabella-thumb-${i}.jpg`,
                duration: `${Math.floor(Math.random() * 25) + 8}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
                category: i <= 6 ? 'editorial' : 'fashion',
                tags: ['editorial', 'luxury', 'high-fashion', 'runway'],
                uploadedBy: creators[2]._id,
                isPremium: i > 2,
                requiredSubscriptionTier: i > 8 ? 'vip' : 'premium',
                views: Math.floor(Math.random() * 80000) + 20000,
                likes: Math.floor(Math.random() * 8000) + 1000,
                status: 'published',
                quality: '4K',
                isFeatured: i === 3
            });
        }

        // Marcus's videos (free creator building portfolio)
        for (let i = 1; i <= 5; i++) {
            videos.push({
                title: `Portfolio Building ${i} - My Journey`,
                description: `Building my modeling portfolio. Follow my journey as an aspiring model!`,
                videoUrl: `/uploads/videos/marcus-video-${i}.mp4`,
                thumbnailUrl: `/uploads/thumbnails/marcus-thumb-${i}.jpg`,
                duration: `${Math.floor(Math.random() * 10) + 3}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
                category: 'commercial',
                tags: ['portfolio', 'aspiring-model', 'journey'],
                uploadedBy: creators[3]._id,
                isPremium: false,
                views: Math.floor(Math.random() * 5000) + 500,
                likes: Math.floor(Math.random() * 500) + 50,
                status: 'published',
                quality: '720p'
            });
        }

        // Emma's videos
        for (let i = 1; i <= 9; i++) {
            videos.push({
                title: `Body Positive Campaign ${i}`,
                description: `Celebrating all body types. Exclusive plus-size modeling content and empowerment messages.`,
                videoUrl: `/uploads/videos/emma-video-${i}.mp4`,
                thumbnailUrl: `/uploads/thumbnails/emma-thumb-${i}.jpg`,
                duration: `${Math.floor(Math.random() * 18) + 6}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
                category: i <= 5 ? 'female' : 'commercial',
                tags: ['body-positive', 'plus-size', 'empowerment', 'diversity'],
                uploadedBy: creators[4]._id,
                isPremium: i > 3,
                requiredSubscriptionTier: i > 6 ? 'premium' : 'basic',
                views: Math.floor(Math.random() * 40000) + 8000,
                likes: Math.floor(Math.random() * 4000) + 600,
                status: 'published',
                quality: '1080p',
                isFeatured: i === 2
            });
        }

        const createdVideos = await Video.insertMany(videos);
        console.log(`✅ Created ${createdVideos.length} sample videos`);

        // Create Sample Comments
        const comments = [];
        for (const video of createdVideos.slice(0, 20)) {
            const commentCount = Math.floor(Math.random() * 5) + 1;
            for (let i = 0; i < commentCount; i++) {
                comments.push({
                    videoId: video._id,
                    userId: viewers[Math.floor(Math.random() * viewers.length)]._id,
                    text: [
                        'Amazing content! Love your work!',
                        'This is so inspiring! Thank you for sharing.',
                        'Incredible photoshoot! The quality is outstanding.',
                        'You\'re so talented! Looking forward to more content.',
                        'Beautiful work! Keep it up!',
                        'This is exactly the content I was looking for.',
                        'Professional quality! Worth every penny of the subscription.'
                    ][Math.floor(Math.random() * 7)],
                    likes: Math.floor(Math.random() * 100)
                });
            }
        }

        await Comment.insertMany(comments);
        console.log(`✅ Created ${comments.length} sample comments`);

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('\n📝 Sample Accounts Created:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Admin:');
        console.log('  Email: admin@modelhub.com');
        console.log('  Password: admin123');
        console.log('\nPremium Creators:');
        console.log('  Email: sophia@modelhub.com');
        console.log('  Password: creator123');
        console.log('\n  Email: isabella@modelhub.com');
        console.log('  Password: creator123');
        console.log('\nViewers:');
        console.log('  Email: john@example.com');
        console.log('  Password: viewer123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
