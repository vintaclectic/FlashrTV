/**
 * ModelHub API Integration Helper
 * 
 * This file provides easy-to-use functions to connect your ModelHub frontend
 * to the backend API. Include this in your HTML or import in your JavaScript.
 */

class ModelHubAPI {
    constructor(baseURL = 'http://localhost:5000/api') {
        this.baseURL = baseURL;
        this.token = localStorage.getItem('token');
    }

    // Helper method to make authenticated requests
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const headers = {
            ...options.headers,
        };

        // Add auth token if available
        if (this.token && !options.skipAuth) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        // Add Content-Type for JSON requests
        if (options.body && typeof options.body !== 'FormData') {
            headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Request failed');
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // ==================== AUTH ====================

    async register(username, email, password, accountType = 'viewer') {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: { username, email, password, accountType },
            skipAuth: true
        });

        if (data.token) {
            this.token = data.token;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    }

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: { email, password },
            skipAuth: true
        });

        if (data.token) {
            this.token = data.token;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    }

    logout() {
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    async getCurrentUser() {
        return await this.request('/auth/me');
    }

    isLoggedIn() {
        return !!this.token;
    }

    getStoredUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    // ==================== VIDEOS ====================

    async getVideos(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return await this.request(`/videos${queryString ? '?' + queryString : ''}`);
    }

    async getVideo(videoId) {
        return await this.request(`/videos/${videoId}`);
    }

    async uploadVideo(formData) {
        // FormData should contain: video, thumbnail, title, description, category, isPremium
        return await this.request('/videos/upload', {
            method: 'POST',
            body: formData
        });
    }

    async likeVideo(videoId) {
        return await this.request(`/videos/${videoId}/like`, {
            method: 'POST'
        });
    }

    getVideoStreamURL(videoId) {
        return `${this.baseURL}/videos/${videoId}/stream`;
    }

    // ==================== COMMENTS ====================

    async getComments(videoId) {
        return await this.request(`/videos/${videoId}/comments`);
    }

    async addComment(videoId, text) {
        return await this.request(`/videos/${videoId}/comments`, {
            method: 'POST',
            body: { text }
        });
    }

    // ==================== SUBSCRIPTIONS ====================

    async subscribe(creatorId, tier = 'basic') {
        return await this.request(`/subscribe/${creatorId}`, {
            method: 'POST',
            body: { tier, paymentMethod: 'card' }
        });
    }

    async getMySubscriptions() {
        return await this.request('/subscriptions/my');
    }

    async cancelSubscription(subscriptionId) {
        return await this.request(`/subscriptions/${subscriptionId}`, {
            method: 'DELETE'
        });
    }

    // ==================== USERS ====================

    async getUserProfile(userId) {
        return await this.request(`/users/${userId}`);
    }

    async updateProfile(profileData) {
        return await this.request('/users/profile', {
            method: 'PUT',
            body: profileData
        });
    }

    // ==================== ADMIN ====================

    async getAdminStats() {
        return await this.request('/admin/stats');
    }
}

// Create global instance
const api = new ModelHubAPI();

// ==================== USAGE EXAMPLES ====================

/*

// Example 1: Login
async function handleLogin() {
    try {
        const result = await api.login('sophia@modelhub.com', 'creator123');
        console.log('Logged in:', result.user);
        window.location.href = '/dashboard.html';
    } catch (error) {
        alert('Login failed: ' + error.message);
    }
}

// Example 2: Get Videos with Filters
async function loadVideos() {
    try {
        const data = await api.getVideos({
            category: 'fashion',
            page: 1,
            limit: 12,
            sortBy: 'views'
        });
        
        console.log('Videos:', data.videos);
        console.log('Total pages:', data.pagination.pages);
        
        // Display videos in your UI
        displayVideos(data.videos);
    } catch (error) {
        console.error('Error loading videos:', error);
    }
}

// Example 3: Upload Video
async function handleVideoUpload(event) {
    const fileInput = event.target;
    const videoFile = fileInput.files[0];
    
    if (!videoFile) return;
    
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('title', 'My New Video');
    formData.append('description', 'Amazing content!');
    formData.append('category', 'fashion');
    formData.append('isPremium', 'true');
    
    try {
        const result = await api.uploadVideo(formData);
        console.log('Video uploaded:', result);
        alert('Video uploaded successfully!');
    } catch (error) {
        alert('Upload failed: ' + error.message);
    }
}

// Example 4: Like Video
async function handleLike(videoId) {
    try {
        const result = await api.likeVideo(videoId);
        console.log('Like result:', result);
        updateLikeButton(result.isLiked, result.likes);
    } catch (error) {
        console.error('Error liking video:', error);
    }
}

// Example 5: Add Comment
async function handleComment(videoId, commentText) {
    try {
        const comment = await api.addComment(videoId, commentText);
        console.log('Comment added:', comment);
        addCommentToUI(comment);
    } catch (error) {
        alert('Failed to add comment: ' + error.message);
    }
}

// Example 6: Subscribe to Creator
async function handleSubscribe(creatorId, tier = 'basic') {
    if (!api.isLoggedIn()) {
        alert('Please login first');
        return;
    }
    
    try {
        const subscription = await api.subscribe(creatorId, tier);
        console.log('Subscribed:', subscription);
        alert('Successfully subscribed!');
        updateSubscribeButton(true);
    } catch (error) {
        alert('Subscription failed: ' + error.message);
    }
}

// Example 7: Load User Profile
async function loadUserProfile(userId) {
    try {
        const data = await api.getUserProfile(userId);
        console.log('User:', data.user);
        console.log('Videos:', data.videos);
        
        displayUserProfile(data.user);
        displayUserVideos(data.videos);
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Example 8: Check if User is Logged In
function checkAuth() {
    if (api.isLoggedIn()) {
        const user = api.getStoredUser();
        console.log('Logged in as:', user.username);
        showUserMenu(user);
    } else {
        showLoginButton();
    }
}

// Example 9: Search Videos
async function searchVideos(query) {
    try {
        const data = await api.getVideos({
            search: query,
            page: 1,
            limit: 20
        });
        
        displaySearchResults(data.videos);
    } catch (error) {
        console.error('Search error:', error);
    }
}

// Example 10: Get My Subscriptions
async function loadMySubscriptions() {
    try {
        const subscriptions = await api.getMySubscriptions();
        console.log('My subscriptions:', subscriptions);
        
        subscriptions.forEach(sub => {
            console.log(`Subscribed to: ${sub.subscribedTo.username}`);
            console.log(`Tier: ${sub.tier}`);
            console.log(`Expires: ${sub.expiresAt}`);
        });
    } catch (error) {
        console.error('Error loading subscriptions:', error);
    }
}

*/

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ModelHubAPI;
}
