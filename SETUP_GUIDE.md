# ModelHub - Complete Setup Guide

## What's Been Done So Far

I've completed the following setup steps for you:

1. ✅ Explored the project structure and documentation
2. ✅ Verified Node.js v20.19.5 and npm 10.8.2 are installed
3. ✅ Installed all Node.js dependencies (523 packages)
4. ✅ Created .env configuration file
5. ✅ Connected frontend to backend API with full integration

## What You Need to Do

### Step 1: Install MongoDB (Required - Needs sudo password)

Run these commands in your terminal:

```bash
# Add MongoDB GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-7.0.gpg

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update package list
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod

# Enable MongoDB to start on boot (optional)
sudo systemctl enable mongod

# Verify MongoDB is running
sudo systemctl status mongod
```

### Step 2: Seed the Database with Sample Data

Once MongoDB is running, seed the database:

```bash
cd /mnt/c/Users/VINTA/Documents/Code/FlashrTV/modelhub-backend
npm run seed
```

This will create:
- 1 Admin account (admin@modelhub.com / admin123)
- 5 Creator accounts (models)
- 2 Viewer accounts
- 44 Sample videos
- Sample comments

### Step 3: Start the Backend Server

```bash
cd /mnt/c/Users/VINTA/Documents/Code/FlashrTV/modelhub-backend
npm run dev
```

The server will run at: http://localhost:5000

### Step 4: Open the Frontend

In a new terminal or browser, open the frontend:

```bash
# Option 1: Open directly in browser
cd /mnt/c/Users/VINTA/Documents/Code/FlashrTV
explorer.exe modelhub-frontend.html

# Option 2: Use a simple HTTP server
npx http-server /mnt/c/Users/VINTA/Documents/Code/FlashrTV -p 3000
# Then visit: http://localhost:3000/modelhub-frontend.html
```

## Test Accounts

Once everything is running, you can log in with these accounts:

### Admin Account
- **Email:** admin@modelhub.com
- **Password:** admin123
- **Access:** Full platform control

### Creator Account (Sophia)
- **Email:** sophia@modelhub.com
- **Password:** creator123
- **Access:** Upload videos, manage subscriptions

### Creator Account (Isabella)
- **Email:** isabella@modelhub.com
- **Password:** creator123
- **Access:** Upload videos, premium content

### Viewer Account
- **Email:** john@example.com
- **Password:** viewer123
- **Access:** Browse and subscribe to content

## API Endpoints Available

The backend exposes these endpoints:

- `GET /api/videos` - Get all videos
- `GET /api/videos/:id` - Get specific video
- `GET /api/videos/:id/comments` - Get video comments
- `GET /api/videos/search?q=query` - Search videos
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register new user
- `POST /api/videos/upload` - Upload video (requires authentication)
- `POST /api/videos/:id/comments` - Add comment (requires authentication)

## Frontend Features Implemented

The frontend now connects to your backend API with:

- ✅ Real-time video loading from database
- ✅ Category filtering
- ✅ Search functionality
- ✅ Video player integration
- ✅ Comments loading and display
- ✅ Premium badge display for premium content
- ✅ Responsive design
- ✅ Fallback to sample data if backend is offline

## Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start if not running
sudo systemctl start mongod
```

### Port 5000 Already in Use
Edit the `.env` file in `modelhub-backend/` and change:
```
PORT=5001
```

### CORS Errors
The backend is already configured to accept requests from `http://localhost:3000`. If you're using a different port, update the `FRONTEND_URL` in `.env`.

## Project Structure

```
FlashrTV/
├── modelhub-backend/          # Backend server
│   ├── server.js              # Main server file
│   ├── models/                # MongoDB models
│   ├── scripts/               # Database seeder
│   ├── package.json           # Dependencies
│   ├── .env                   # Configuration (created)
│   └── uploads/               # Video uploads folder
├── modelhub-frontend.html     # Frontend (API-connected)
└── SETUP_GUIDE.md             # This file
```

## Next Steps After Setup

1. Test the login functionality
2. Upload some test videos
3. Create subscriptions between users
4. Explore the admin dashboard features
5. Customize the styling and features
6. Deploy to a production server when ready

## Need Help?

- Check `modelhub-backend/README.md` for detailed API documentation
- Check `modelhub-backend/QUICKSTART.md` for quick start guide
- Check `modelhub-backend/ARCHITECTURE.md` for system architecture

---

**Status:** Ready to run after MongoDB installation
**Estimated Time:** 5-10 minutes to complete setup
