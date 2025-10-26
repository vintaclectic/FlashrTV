# How to Run ModelHub - Quick Reference

## Current Status: ✅ FULLY OPERATIONAL

Your ModelHub application is now completely set up and running!

## Backend Server

**Status:** 🟢 Running on http://localhost:5000

The backend is currently running in the background with:
- MongoDB connected
- 44 videos loaded
- 8 user accounts created
- API fully functional

### To check backend status:
```bash
curl http://localhost:5000/api/videos
```

### To restart backend (if needed):
```bash
cd /mnt/c/Users/VINTA/Documents/Code/FlashrTV/modelhub-backend
npm run dev
```

## Frontend

**Location:** `/mnt/c/Users/VINTA/Documents/Code/FlashrTV/modelhub-frontend.html`

### Option 1: Open directly in browser (Recommended)
```bash
cd /mnt/c/Users/VINTA/Documents/Code/FlashrTV
explorer.exe modelhub-frontend.html
```

### Option 2: Use a web server
```bash
cd /mnt/c/Users/VINTA/Documents/Code/FlashrTV
npx http-server . -p 3000 --cors
```
Then open: http://localhost:3000/modelhub-frontend.html

## Test Accounts

### Admin Account
- **Email:** admin@modelhub.com
- **Password:** admin123

### Premium Creator Accounts
- **Email:** sophia@modelhub.com | **Password:** creator123
- **Email:** isabella@modelhub.com | **Password:** creator123
- **Email:** alex@modelhub.com | **Password:** creator123

### Viewer Accounts
- **Email:** john@example.com | **Password:** viewer123
- **Email:** jane@example.com | **Password:** viewer123

## What's Available

✅ 44 sample videos across all categories
✅ 5 creator accounts (models)
✅ 2 viewer accounts
✅ 1 admin account
✅ Sample comments on videos
✅ Premium and free content
✅ All video categories populated

## API Endpoints

Base URL: `http://localhost:5000/api`

- `GET /videos` - Get all videos (paginated)
- `GET /videos/:id` - Get specific video
- `GET /videos/:id/comments` - Get video comments
- `GET /videos/search?q=query` - Search videos
- `POST /auth/login` - Login
- `POST /auth/register` - Register
- `POST /videos/upload` - Upload video (auth required)

## Stopping the Backend

To stop the backend server:
```bash
# Find the process
ps aux | grep "node server.js"

# Kill it (replace PID with actual process ID)
kill [PID]
```

Or if you started it in a terminal, press `Ctrl+C`

## Troubleshooting

### Backend not responding?
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Restart MongoDB if needed
sudo systemctl restart mongod

# Restart backend
cd /mnt/c/Users/VINTA/Documents/Code/FlashrTV/modelhub-backend
npm run dev
```

### Frontend not loading videos?
- Check that backend is running: `curl http://localhost:5000/api/videos`
- Open browser console (F12) to see error messages
- The frontend will show sample data if backend is offline

## Next Steps

1. **Open the frontend** using one of the options above
2. **Browse videos** - All 44 videos are available
3. **Test login** - Use any of the test accounts
4. **Try searching** - Search functionality is fully working
5. **Filter by category** - Click on any category button
6. **View video details** - Click on any video card
7. **Read comments** - Each video has sample comments

## Development

### Making changes to backend:
- Edit files in `modelhub-backend/`
- Server will auto-restart (nodemon)

### Making changes to frontend:
- Edit `modelhub-frontend.html`
- Refresh browser to see changes

---

**Everything is ready to use!** 🎉

Your ModelHub platform is fully functional and ready for enhancement and customization.
