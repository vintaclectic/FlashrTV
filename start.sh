#!/bin/bash

echo "🎥 Starting FlashrTV - Free Video Sharing Platform"
echo "=================================================="
echo ""

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first."
    echo "   Run: mongod"
    echo ""
fi

# Start backend
echo "📦 Starting backend server..."
cd modelhub-backend
npm run dev &
BACKEND_PID=$!
cd ..

echo "✅ Backend started (PID: $BACKEND_PID)"
echo ""

# Wait a bit for backend to start
sleep 3

# Start frontend
echo "🌐 Starting frontend server..."
npx http-server -p 8000 -o &
FRONTEND_PID=$!

echo "✅ Frontend started (PID: $FRONTEND_PID)"
echo ""
echo "=================================================="
echo "🎉 FlashrTV is ready!"
echo ""
echo "📍 Frontend: http://localhost:8000"
echo "📍 Backend API: http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop all servers"
echo "=================================================="

# Wait for user interrupt
wait
