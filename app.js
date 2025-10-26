// API Configuration
const API_URL = 'http://localhost:5000/api';

// State
let currentUser = null;
let currentPage = 'home';
let currentCategory = 'all';
let isLoginMode = true;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check age verification first
    if (!checkAgeVerification()) {
        showAgeGate();
        return;
    }

    checkAuth();
    createFooter();

    // Check for shared video URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const videoId = urlParams.get('v');

    if (videoId) {
        showVideoPlayer(videoId);
    } else {
        loadVideos();
    }
});

// Authentication
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
        try {
            currentUser = JSON.parse(user);
            updateUIForLoggedInUser();
        } catch (error) {
            console.error('Error parsing user data:', error);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    }
}

function updateUIForLoggedInUser() {
    const userMenu = document.getElementById('userMenu');
    const feedLink = document.getElementById('feedLink');
    const requestsLink = document.getElementById('requestsLink');

    if (currentUser) {
        feedLink.classList.remove('hidden');
        requestsLink.classList.remove('hidden');

        // Show admin link for vintacletic
        const isAdmin = currentUser.username === 'vintacletic';
        if (isAdmin) {
            const navLinks = document.querySelector('.nav-links');
            const adminLink = document.createElement('a');
            adminLink.href = '#';
            adminLink.className = 'nav-link';
            adminLink.dataset.page = 'admin';
            adminLink.onclick = (e) => {
                e.preventDefault();
                showAdminPanel();
            };
            adminLink.innerHTML = '🛡️ Admin';
            adminLink.style.color = '#ff4458';
            adminLink.style.fontWeight = '700';
            navLinks.appendChild(adminLink);
        }

        userMenu.innerHTML = `
            <button class="btn btn-primary" onclick="openUploadModal()">+ Upload</button>
            <button class="btn btn-secondary" onclick="showProfile('${currentUser.id}')">
                ${currentUser.username}
            </button>
            <button class="btn btn-secondary" onclick="handleLogout()">Logout</button>
        `;

        // Load follow request count
        loadFollowRequestCount();
    }
}

function openLoginModal() {
    isLoginMode = true;
    updateAuthModal();
    document.getElementById('authModal').classList.add('active');
}

function toggleAuthMode(e) {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    updateAuthModal();
}

function updateAuthModal() {
    const authTitle = document.getElementById('authTitle');
    const authSubmit = document.getElementById('authSubmit');
    const authToggleText = document.getElementById('authToggleText');
    const usernameGroup = document.getElementById('usernameGroup');
    const termsGroup = document.getElementById('termsGroup');

    if (isLoginMode) {
        authTitle.textContent = 'Sign In';
        authSubmit.textContent = 'Sign In';
        authToggleText.textContent = "Don't have an account?";
        usernameGroup.classList.add('hidden');
        termsGroup.classList.add('hidden');
    } else {
        authTitle.textContent = 'Sign Up';
        authSubmit.textContent = 'Sign Up';
        authToggleText.textContent = 'Already have an account?';
        usernameGroup.classList.remove('hidden');
        termsGroup.classList.remove('hidden');
    }

    // Clear error
    document.getElementById('authError').classList.add('hidden');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('active');
    document.getElementById('authEmail').value = '';
    document.getElementById('authUsername').value = '';
    document.getElementById('authPassword').value = '';
    document.getElementById('authError').classList.add('hidden');
}

async function handleAuth() {
    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;
    const username = document.getElementById('authUsername').value;
    const termsAccept = document.getElementById('termsAccept');
    const errorDiv = document.getElementById('authError');

    if (!email || !password || (!isLoginMode && !username)) {
        showAuthError('Please fill in all fields');
        return;
    }

    // Check terms acceptance for registration
    if (!isLoginMode && (!termsAccept || !termsAccept.checked)) {
        showAuthError('You must accept the Terms of Service and confirm you are 18+ to create an account');
        return;
    }

    try {
        const endpoint = isLoginMode ? '/auth/login' : '/auth/register';
        const body = isLoginMode
            ? { email, password }
            : { email, password, username, termsAccepted: true };

        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (response.ok && data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            currentUser = data.user;
            updateUIForLoggedInUser();
            closeAuthModal();
            showMessage(`Welcome${isLoginMode ? ' back' : ''}, ${data.user.username}!`);
        } else {
            showAuthError(data.error || 'Authentication failed');
        }
    } catch (error) {
        console.error('Auth error:', error);
        showAuthError('Authentication failed. Please try again.');
    }
}

function showAuthError(message) {
    const errorDiv = document.getElementById('authError');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    location.reload();
}

// Navigation
function showHome() {
    currentPage = 'home';
    hideAllPages();
    document.getElementById('homePage').classList.remove('hidden');
    updateActiveNav('home');
    loadVideos();
}

function showDiscover() {
    currentPage = 'discover';
    hideAllPages();
    document.getElementById('discoverPage').classList.remove('hidden');
    updateActiveNav('discover');
    loadCreators();
}

function showFeed() {
    if (!currentUser) {
        openLoginModal();
        return;
    }
    currentPage = 'feed';
    hideAllPages();
    document.getElementById('feedPage').classList.remove('hidden');
    updateActiveNav('feed');
    loadFeed();
}

function showProfile(userId) {
    currentPage = 'profile';
    hideAllPages();
    document.getElementById('profilePage').classList.remove('hidden');
    updateActiveNav(null);
    loadProfile(userId);
}

function showVideoPlayer(videoId) {
    currentPage = 'videoPlayer';
    hideAllPages();
    document.getElementById('videoPlayerPage').classList.remove('hidden');
    updateActiveNav(null);
    loadVideoPlayer(videoId);
}

function showFollowRequests() {
    if (!currentUser) {
        openLoginModal();
        return;
    }
    currentPage = 'requests';
    hideAllPages();
    document.getElementById('requestsPage').classList.remove('hidden');
    updateActiveNav('requests');
    loadFollowRequests();
}

function hideAllPages() {
    document.getElementById('homePage').classList.add('hidden');
    document.getElementById('discoverPage').classList.add('hidden');
    document.getElementById('feedPage').classList.add('hidden');
    document.getElementById('profilePage').classList.add('hidden');
    document.getElementById('videoPlayerPage').classList.add('hidden');
    document.getElementById('requestsPage').classList.add('hidden');
    document.getElementById('adminPage').classList.add('hidden');
}

function updateActiveNav(page) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });
}

// Load Videos
async function loadVideos(category = 'all') {
    const videoGrid = document.getElementById('videoGrid');
    videoGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-secondary);">Loading videos...</div>';

    try {
        const url = category === 'all'
            ? `${API_URL}/videos`
            : `${API_URL}/videos?category=${category}`;

        const response = await fetch(url);
        const data = await response.json();

        videoGrid.innerHTML = '';

        if (data.videos && data.videos.length > 0) {
            data.videos.forEach(video => {
                videoGrid.appendChild(createVideoCard(video));
            });
        } else {
            videoGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📹</div><div>No videos found. Be the first to upload!</div></div>';
        }
    } catch (error) {
        console.error('Error loading videos:', error);
        videoGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: #ff4458;">Failed to load videos. Please start the backend server.</div>';
    }
}

function createVideoCard(video) {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.onclick = () => showVideoPlayer(video._id);

    const views = formatNumber(video.views || 0);
    const timeAgo = video.createdAt ? formatTimeAgo(new Date(video.createdAt)) : 'Recently';
    const creatorName = video.uploadedBy?.username || 'Unknown';

    const tagsHtml = video.tags && video.tags.length > 0
        ? `<div class="video-tags">
            ${video.tags.slice(0, 3).map(tag => `<span class="tag" onclick="event.stopPropagation(); searchByTag('${tag}')">#${tag}</span>`).join('')}
        </div>`
        : '';

    card.innerHTML = `
        <div class="video-thumbnail">
            <img src="https://placehold.co/640x360/667eea/ffffff/png?text=${encodeURIComponent(video.title.substring(0, 20))}" alt="${video.title}">
            <div class="video-duration">${video.duration || '0:00'}</div>
            <div class="video-preview-overlay" data-video-id="${video._id}">
                <div class="video-preview-loading">Loading preview...</div>
            </div>
        </div>
        <div class="video-info">
            <div class="video-title">${video.title}</div>
            <div class="video-creator">
                <div class="creator-avatar"></div>
                <div class="creator-name">${creatorName}</div>
            </div>
            <div class="video-stats">
                <span>👁️ ${views} views</span>
                <span>💖 ${formatNumber(video.likes || 0)}</span>
                <span>⏰ ${timeAgo}</span>
            </div>
            ${tagsHtml}
        </div>
    `;

    // Add hover preview functionality
    let hoverTimeout;
    let previewVideo = null;

    card.addEventListener('mouseenter', () => {
        // Wait 500ms before showing preview
        hoverTimeout = setTimeout(() => {
            showVideoPreview(card, video);
        }, 500);
    });

    card.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimeout);
        hideVideoPreview(card);
    });

    return card;
}

// Video preview functions
function showVideoPreview(card, video) {
    const overlay = card.querySelector('.video-preview-overlay');
    if (!overlay) return;

    // Check if preview video already exists
    let previewVideo = overlay.querySelector('video');

    if (!previewVideo) {
        previewVideo = document.createElement('video');
        previewVideo.muted = true;
        previewVideo.loop = true;
        previewVideo.playsInline = true;
        previewVideo.src = `http://localhost:5000${video.videoUrl}`;

        // Remove loading text and add video
        overlay.innerHTML = '';
        overlay.appendChild(previewVideo);
    }

    // Show overlay and play video
    overlay.style.display = 'flex';
    previewVideo.play().catch(err => {
        console.log('Preview autoplay prevented:', err);
    });
}

function hideVideoPreview(card) {
    const overlay = card.querySelector('.video-preview-overlay');
    if (!overlay) return;

    const previewVideo = overlay.querySelector('video');
    if (previewVideo) {
        previewVideo.pause();
        previewVideo.currentTime = 0;
    }

    overlay.style.display = 'none';
}

// Load Creators
async function loadCreators(sortBy = 'popular') {
    const creatorGrid = document.getElementById('creatorGrid');
    creatorGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-secondary);">Loading creators...</div>';

    try {
        const response = await fetch(`${API_URL}/discover/creators?sortBy=${sortBy}`);
        const data = await response.json();

        creatorGrid.innerHTML = '';

        if (data.creators && data.creators.length > 0) {
            data.creators.forEach(creator => {
                creatorGrid.appendChild(createCreatorCard(creator));
            });
        } else {
            creatorGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">👤</div><div>No creators found yet.</div></div>';
        }
    } catch (error) {
        console.error('Error loading creators:', error);
        creatorGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: #ff4458;">Failed to load creators.</div>';
    }
}

function createCreatorCard(creator) {
    const card = document.createElement('div');
    card.className = 'creator-card';
    card.onclick = () => showProfile(creator._id);

    card.innerHTML = `
        <div class="creator-card-avatar"></div>
        <div class="creator-card-name">${creator.username}</div>
        <div class="creator-card-bio">${creator.bio || 'No bio yet'}</div>
        <div class="creator-card-stats">
            <div class="stat">
                <span class="stat-number">${formatNumber(creator.followerCount || 0)}</span>
                <span class="stat-label">Followers</span>
            </div>
            <div class="stat">
                <span class="stat-number">${formatNumber(creator.uploadsCount || 0)}</span>
                <span class="stat-label">Videos</span>
            </div>
        </div>
        <button class="btn btn-primary" onclick="handleFollow(event, '${creator._id}')">Follow</button>
    `;

    return card;
}

// Load Feed
async function loadFeed() {
    const feedGrid = document.getElementById('feedGrid');
    feedGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-secondary);">Loading your feed...</div>';

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/feed/following`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        feedGrid.innerHTML = '';

        if (data.videos && data.videos.length > 0) {
            data.videos.forEach(video => {
                feedGrid.appendChild(createVideoCard(video));
            });
        } else {
            feedGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📭</div><div>Your feed is empty. Follow some creators to see their content here!</div></div>';
        }
    } catch (error) {
        console.error('Error loading feed:', error);
        feedGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><div>Failed to load feed.</div></div>';
    }
}

// Load Profile
async function loadProfile(userId) {
    const profilePage = document.getElementById('profilePage');
    profilePage.innerHTML = '<div style="text-align: center; padding: 60px; color: var(--text-secondary);">Loading profile...</div>';

    try {
        const token = localStorage.getItem('token');
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}/users/${userId}`, { headers });
        const data = await response.json();

        const user = data.user;
        const videos = data.videos || [];
        const isFollowing = data.isFollowing || false;
        const isPending = data.isPending || false;

        const isOwnProfile = currentUser && currentUser.id === userId;

        // Calculate analytics for own profile
        const totalViews = videos.reduce((sum, v) => sum + (v.views || 0), 0);
        const totalLikes = videos.reduce((sum, v) => sum + (v.likes || 0), 0);
        const avgViews = videos.length > 0 ? Math.round(totalViews / videos.length) : 0;

        profilePage.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar-large"></div>
                <div class="profile-info">
                    <h1 class="profile-name">${user.username}</h1>
                    <div class="profile-bio">${user.bio || 'No bio yet'}</div>
                    <div class="profile-stats">
                        <div class="stat">
                            <span class="stat-number">${formatNumber(user.followerCount || 0)}</span>
                            <span class="stat-label">Followers</span>
                        </div>
                        <div class="stat">
                            <span class="stat-number">${formatNumber(user.followingCount || 0)}</span>
                            <span class="stat-label">Following</span>
                        </div>
                        <div class="stat">
                            <span class="stat-number">${formatNumber(user.uploadsCount || 0)}</span>
                            <span class="stat-label">Videos</span>
                        </div>
                    </div>
                    ${isOwnProfile
                        ? '<button class="btn btn-secondary">Edit Profile</button>'
                        : isPending
                            ? '<button class="btn btn-primary" style="opacity: 0.6; cursor: not-allowed;" disabled>Request Sent</button>'
                            : `<button class="btn btn-primary" onclick="handleFollow(event, '${userId}')">${isFollowing ? 'Unfollow' : 'Follow'}</button>`
                    }
                </div>
            </div>

            ${isOwnProfile ? `
                <div class="tabs" style="margin-bottom: 30px;">
                    <button class="tab active" onclick="switchProfileTab('videos')">Videos</button>
                    <button class="tab" onclick="switchProfileTab('analytics')">Analytics</button>
                    <button class="tab" onclick="switchProfileTab('monetization')">💰 Monetization</button>
                    <button class="tab" onclick="switchProfileTab('earnings')">💵 Earnings</button>
                </div>

                <div id="analyticsSection" class="hidden">
                    <div class="analytics-grid">
                        <div class="analytics-card">
                            <div class="analytics-card-value">${formatNumber(totalViews)}</div>
                            <div class="analytics-card-label">Total Views</div>
                        </div>
                        <div class="analytics-card">
                            <div class="analytics-card-value">${formatNumber(totalLikes)}</div>
                            <div class="analytics-card-label">Total Likes</div>
                        </div>
                        <div class="analytics-card">
                            <div class="analytics-card-value">${formatNumber(avgViews)}</div>
                            <div class="analytics-card-label">Avg Views/Video</div>
                        </div>
                        <div class="analytics-card">
                            <div class="analytics-card-value">${formatNumber(user.followerCount || 0)}</div>
                            <div class="analytics-card-label">Followers</div>
                        </div>
                    </div>

                    <div class="analytics-chart">
                        <h3 class="chart-title">Top Performing Videos</h3>
                        <div id="topVideosChart"></div>
                    </div>
                </div>

                <div id="monetizationSection" class="hidden">
                    <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 30px; margin-bottom: 20px;">
                        <h3 style="font-size: 20px; font-weight: 700; margin-bottom: 15px;">💰 Enable Monetization</h3>
                        <p style="color: var(--text-secondary); margin-bottom: 20px;">
                            Start earning from your content by offering subscription tiers to your fans.
                        </p>

                        <div id="monetizationStatus">Loading...</div>

                        <div id="subscriptionTiersForm" class="hidden">
                            <h4 style="font-size: 16px; font-weight: 600; margin: 20px 0 15px;">Subscription Tiers</h4>

                            <div style="display: grid; gap: 15px;">
                                <div style="background: var(--bg-dark); padding: 15px; border-radius: 8px; border: 1px solid var(--border-color);">
                                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                                        <input type="checkbox" id="tierBasicEnabled" style="width: 18px; height: 18px; cursor: pointer;">
                                        <label for="tierBasicEnabled" style="font-weight: 600; cursor: pointer;">Basic Tier</label>
                                    </div>
                                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 10px;">
                                        <div>
                                            <label style="font-size: 12px; color: var(--text-secondary);">Price (USD/month)</label>
                                            <input type="number" id="tierBasicPrice" value="4.99" step="0.01" min="0" style="width: 100%; padding: 8px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary);">
                                        </div>
                                        <div>
                                            <label style="font-size: 12px; color: var(--text-secondary);">Description</label>
                                            <input type="text" id="tierBasicDesc" placeholder="Access to all public content" style="width: 100%; padding: 8px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary);">
                                        </div>
                                    </div>
                                </div>

                                <div style="background: var(--bg-dark); padding: 15px; border-radius: 8px; border: 1px solid var(--border-color);">
                                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                                        <input type="checkbox" id="tierPremiumEnabled" style="width: 18px; height: 18px; cursor: pointer;">
                                        <label for="tierPremiumEnabled" style="font-weight: 600; cursor: pointer;">Premium Tier</label>
                                    </div>
                                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 10px;">
                                        <div>
                                            <label style="font-size: 12px; color: var(--text-secondary);">Price (USD/month)</label>
                                            <input type="number" id="tierPremiumPrice" value="9.99" step="0.01" min="0" style="width: 100%; padding: 8px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary);">
                                        </div>
                                        <div>
                                            <label style="font-size: 12px; color: var(--text-secondary);">Description</label>
                                            <input type="text" id="tierPremiumDesc" placeholder="Exclusive content + early access" style="width: 100%; padding: 8px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary);">
                                        </div>
                                    </div>
                                </div>

                                <div style="background: var(--bg-dark); padding: 15px; border-radius: 8px; border: 1px solid var(--border-color);">
                                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                                        <input type="checkbox" id="tierVipEnabled" style="width: 18px; height: 18px; cursor: pointer;">
                                        <label for="tierVipEnabled" style="font-weight: 600; cursor: pointer;">VIP Tier</label>
                                    </div>
                                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 10px;">
                                        <div>
                                            <label style="font-size: 12px; color: var(--text-secondary);">Price (USD/month)</label>
                                            <input type="number" id="tierVipPrice" value="19.99" step="0.01" min="0" style="width: 100%; padding: 8px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary);">
                                        </div>
                                        <div>
                                            <label style="font-size: 12px; color: var(--text-secondary);">Description</label>
                                            <input type="text" id="tierVipDesc" placeholder="All content + personal messages" style="width: 100%; padding: 8px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary);">
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button class="btn btn-primary" onclick="saveMonetizationSettings()" style="margin-top: 20px; width: 100%;">
                                💰 Save & Enable Monetization
                            </button>
                        </div>
                    </div>
                </div>

                <div id="earningsSection" class="hidden">
                    <div class="analytics-grid">
                        <div class="analytics-card">
                            <div class="analytics-card-value" id="earningsTotal">$0</div>
                            <div class="analytics-card-label">Total Earnings</div>
                        </div>
                        <div class="analytics-card">
                            <div class="analytics-card-value" id="earningsMonthly">$0</div>
                            <div class="analytics-card-label">Monthly Earnings</div>
                        </div>
                        <div class="analytics-card">
                            <div class="analytics-card-value" id="earningsSubscribers">0</div>
                            <div class="analytics-card-label">Active Subscribers</div>
                        </div>
                        <div class="analytics-card">
                            <div class="analytics-card-value" id="earningsAverage">$0</div>
                            <div class="analytics-card-label">Avg per Subscriber</div>
                        </div>
                    </div>

                    <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; margin-top: 20px;">
                        <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 15px;">Earnings by Tier</h3>
                        <div id="earningsByTier"></div>
                    </div>

                    <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px; margin-top: 20px;">
                        <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 15px;">Recent Subscribers</h3>
                        <div id="recentSubscribers">Loading...</div>
                    </div>
                </div>
            ` : ''}

            <div id="videosSection">
                <div class="section-header">
                    <h2 class="section-title">Videos</h2>
                </div>
                <div class="video-grid" id="profileVideoGrid"></div>
            </div>
        `;

        const videoGrid = document.getElementById('profileVideoGrid');
        if (videos.length > 0) {
            videos.forEach(video => {
                videoGrid.appendChild(createVideoCard(video));
            });

            // Load top videos chart if own profile
            if (isOwnProfile) {
                loadTopVideosChart(videos);
            }
        } else {
            videoGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📹</div><div>No videos yet</div></div>';
        }

        // Store current profile data
        window.currentProfileVideos = videos;

    } catch (error) {
        console.error('Error loading profile:', error);
        profilePage.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><div>Failed to load profile</div></div>';
    }
}

// Follow/Unfollow
async function handleFollow(event, userId) {
    event.stopPropagation();

    if (!currentUser) {
        openLoginModal();
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const button = event.target;
        const isFollowing = button.textContent === 'Unfollow';

        const response = await fetch(`${API_URL}/users/${userId}/follow`, {
            method: isFollowing ? 'DELETE' : 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            if (isFollowing) {
                button.textContent = 'Follow';
                showMessage('Unfollowed successfully');
            } else {
                // Check if it's pending or immediately approved
                if (data.status === 'pending') {
                    button.textContent = 'Request Sent';
                    button.disabled = true;
                    button.style.opacity = '0.6';
                    showMessage('Follow request sent');
                } else {
                    button.textContent = 'Unfollow';
                    showMessage('Followed successfully');
                }
            }
        }
    } catch (error) {
        console.error('Error following/unfollowing:', error);
        showMessage('Failed to update follow status');
    }
}

// Upload Modal
function openUploadModal() {
    if (!currentUser) {
        openLoginModal();
        return;
    }
    document.getElementById('uploadModal').classList.add('active');
}

function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('active');
    document.getElementById('videoFile').value = '';
    document.getElementById('videoTitle').value = '';
    document.getElementById('videoDescription').value = '';
    document.getElementById('videoCategory').value = 'all';
}

async function handleUpload() {
    const fileInput = document.getElementById('videoFile');
    const title = document.getElementById('videoTitle').value;
    const description = document.getElementById('videoDescription').value;
    const category = document.getElementById('videoCategory').value;
    const visibility = document.getElementById('videoVisibility').value;
    const tagsInput = document.getElementById('videoTags').value;

    if (!fileInput.files[0] || !title) {
        showMessage('Please select a video file and enter a title');
        return;
    }

    // Parse tags
    const tags = tagsInput
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

    const formData = new FormData();
    formData.append('video', fileInput.files[0]);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('visibility', visibility);
    formData.append('tags', JSON.stringify(tags));

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/videos/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (response.ok) {
            closeUploadModal();
            showMessage('Video uploaded successfully!');
            loadVideos();
        } else {
            showMessage('Upload failed. Please try again.');
        }
    } catch (error) {
        console.error('Upload error:', error);
        showMessage('Upload failed. Please try again.');
    }
}

// Category Filter
function filterCategory(category) {
    currentCategory = category;

    // Update active tab
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');

    loadVideos(category);
}

function sortCreators(sortBy) {
    // Update active tab
    document.querySelectorAll('#discoverPage .tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');

    loadCreators(sortBy);
}

// Search
function handleSearch(event) {
    if (event.key === 'Enter') {
        const query = event.target.value;
        if (query.trim()) {
            searchContent(query);
            // Show filters when searching
            document.getElementById('searchFilters').classList.remove('hidden');
        }
    }
}

async function searchContent(query) {
    const videoGrid = document.getElementById('videoGrid');
    videoGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-secondary);">Searching...</div>';

    try {
        const sortBy = document.getElementById('sortByFilter')?.value || 'newest';
        let url = `${API_URL}/videos?search=${encodeURIComponent(query)}`;

        if (sortBy) {
            url += `&sortBy=${sortBy}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        videoGrid.innerHTML = '';

        if (data.videos && data.videos.length > 0) {
            data.videos.forEach(video => {
                videoGrid.appendChild(createVideoCard(video));
            });
        } else {
            videoGrid.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🔍</div><div>No results found for "${query}"</div></div>`;
        }
    } catch (error) {
        console.error('Search error:', error);
        videoGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><div>Search failed</div></div>';
    }
}

function searchByTag(tag) {
    const searchInput = document.getElementById('searchInput');
    searchInput.value = tag;
    searchContent(tag);
    document.getElementById('searchFilters').classList.remove('hidden');

    // Navigate to home if not already there
    if (currentPage !== 'home') {
        showHome();
    }
}

function applyFilters() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value;

    if (query) {
        searchContent(query);
    } else {
        loadVideos(currentCategory);
    }
}

// Load Video Player
async function loadVideoPlayer(videoId) {
    const videoPlayerPage = document.getElementById('videoPlayerPage');
    videoPlayerPage.innerHTML = '<div style="text-align: center; padding: 60px; color: var(--text-secondary);">Loading video...</div>';

    try {
        const token = localStorage.getItem('token');
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}/videos/${videoId}`, { headers });
        const video = await response.json();

        if (!response.ok) {
            // Handle private video error
            if (response.status === 403) {
                videoPlayerPage.innerHTML = `
                    <div class="empty-state" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 12px; padding: 60px;">
                        <div class="empty-state-icon">🔒</div>
                        <h2 style="color: var(--text-primary); margin: 20px 0 10px;">This video is private</h2>
                        <p style="color: var(--text-secondary); margin-bottom: 20px;">
                            ${video.message || 'This video is only available to approved followers'}
                        </p>
                        ${!currentUser
                            ? '<button class="btn btn-primary" onclick="openLoginModal()">Sign In to Request Access</button>'
                            : '<button class="btn btn-secondary" onclick="showHome()">Back to Home</button>'
                        }
                    </div>
                `;
                return;
            }
            throw new Error(video.error || 'Failed to load video');
        }

        const timeAgo = video.createdAt ? formatTimeAgo(new Date(video.createdAt)) : 'Recently';
        const creatorName = video.uploadedBy?.username || 'Unknown';
        const creatorId = video.uploadedBy?._id || '';
        const videoUrl = `http://localhost:5000${video.videoUrl}`;

        const isLiked = currentUser && video.likedBy && video.likedBy.includes(currentUser.id);

        videoPlayerPage.innerHTML = `
            <div class="video-player-container">
                <div class="video-player-wrapper">
                    <video class="video-player" controls autoplay>
                        <source src="${videoUrl}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>

                    <div class="video-details">
                        <div class="video-details-header">
                            <h1 class="video-details-title">${video.title}</h1>

                            <div class="video-details-meta">
                                <div class="video-details-stats">
                                    <span>👁️ ${formatNumber(video.views || 0)} views</span>
                                    <span>⏰ ${timeAgo}</span>
                                </div>

                                <div class="video-details-actions">
                                    <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="handleVideoLike('${videoId}')" id="likeBtn-${videoId}">
                                        <span>💖</span>
                                        <span id="likeCount-${videoId}">${formatNumber(video.likes || 0)}</span>
                                    </button>
                                    <button class="action-btn" onclick="handleShare('${videoId}', '${encodeURIComponent(video.title)}')">
                                        <span>📤</span>
                                        <span>Share</span>
                                    </button>
                                    ${currentUser ? `
                                        <button class="action-btn" onclick="openReportModal('${videoId}')" style="color: #ff4458;">
                                            <span>🚨</span>
                                            <span>Report</span>
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="video-details-creator-section">
                            <div class="video-details-creator" onclick="showProfile('${creatorId}')">
                                <div class="video-details-creator-avatar"></div>
                                <div class="video-details-creator-info">
                                    <div class="video-details-creator-name">${creatorName}</div>
                                    <div class="video-details-creator-subs">${formatNumber(video.uploadedBy?.followerCount || 0)} followers</div>
                                </div>
                            </div>
                            ${currentUser && currentUser.id !== creatorId
                                ? `<button class="btn btn-primary" onclick="handleFollow(event, '${creatorId}')">Follow</button>`
                                : ''
                            }
                        </div>

                        <div class="video-details-description">
                            ${video.description || 'No description'}
                        </div>

                        ${video.tags && video.tags.length > 0 ? `
                            <div class="video-tags" style="padding: 15px 0; border-top: 1px solid var(--border-color);">
                                ${video.tags.map(tag => `<span class="tag" onclick="searchByTag('${tag}')">#${tag}</span>`).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>

                <div class="comments-section">
                    <h3 class="comments-title">Comments</h3>

                    ${currentUser ? `
                        <div class="comment-form">
                            <textarea id="commentInput-${videoId}" placeholder="Add a comment..."></textarea>
                            <button class="btn btn-primary" onclick="handleAddComment('${videoId}')">Comment</button>
                        </div>
                    ` : `
                        <div style="text-align: center; padding: 20px; color: var(--text-secondary);">
                            <button class="btn btn-primary" onclick="openLoginModal()">Sign in to comment</button>
                        </div>
                    `}

                    <div class="comment-list" id="commentList-${videoId}">
                        <div style="text-align: center; padding: 20px; color: var(--text-secondary);">Loading comments...</div>
                    </div>
                </div>

                <div class="related-videos">
                    <h3 class="related-videos-title">Related Videos</h3>
                    <div id="relatedVideosList">
                        <div style="text-align: center; padding: 20px; color: var(--text-secondary);">Loading related videos...</div>
                    </div>
                </div>
            </div>
        `;

        // Load comments and related videos
        loadComments(videoId);
        loadRelatedVideos(video.category, video.uploadedBy?._id, videoId);

    } catch (error) {
        console.error('Error loading video:', error);
        videoPlayerPage.innerHTML = '<div class="empty-state"><div class="empty-state-icon">❌</div><div>Failed to load video</div></div>';
    }
}

// Load Comments
async function loadComments(videoId) {
    const commentList = document.getElementById(`commentList-${videoId}`);

    try {
        const response = await fetch(`${API_URL}/videos/${videoId}/comments`);
        const comments = await response.json();

        if (!Array.isArray(comments)) {
            throw new Error('Invalid comments response');
        }

        if (comments.length === 0) {
            commentList.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-secondary);">No comments yet. Be the first to comment!</div>';
            return;
        }

        commentList.innerHTML = '';
        comments.forEach(comment => {
            const commentDiv = document.createElement('div');
            commentDiv.className = 'comment-item';

            const timeAgo = comment.createdAt ? formatTimeAgo(new Date(comment.createdAt)) : 'Just now';
            const username = comment.userId?.username || 'Unknown';

            commentDiv.innerHTML = `
                <div class="comment-avatar"></div>
                <div class="comment-content">
                    <div class="comment-author">${username}</div>
                    <div class="comment-text">${comment.text}</div>
                    <div class="comment-time">${timeAgo}</div>
                </div>
            `;

            commentList.appendChild(commentDiv);
        });

    } catch (error) {
        console.error('Error loading comments:', error);
        commentList.innerHTML = '<div style="text-align: center; padding: 20px; color: #ff4458;">Failed to load comments</div>';
    }
}

// Handle Video Like
async function handleVideoLike(videoId) {
    if (!currentUser) {
        openLoginModal();
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/videos/${videoId}/like`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            const likeBtn = document.getElementById(`likeBtn-${videoId}`);
            const likeCount = document.getElementById(`likeCount-${videoId}`);

            if (data.isLiked) {
                likeBtn.classList.add('liked');
            } else {
                likeBtn.classList.remove('liked');
            }

            likeCount.textContent = formatNumber(data.likes);
        }
    } catch (error) {
        console.error('Error liking video:', error);
        showMessage('Failed to like video');
    }
}

// Handle Add Comment
async function handleAddComment(videoId) {
    const commentInput = document.getElementById(`commentInput-${videoId}`);
    const text = commentInput.value.trim();

    if (!text) {
        showMessage('Please enter a comment');
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/videos/${videoId}/comments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });

        if (response.ok) {
            commentInput.value = '';
            loadComments(videoId);
            showMessage('Comment added successfully');
        } else {
            showMessage('Failed to add comment');
        }
    } catch (error) {
        console.error('Error adding comment:', error);
        showMessage('Failed to add comment');
    }
}

// Load Follow Requests
async function loadFollowRequests() {
    const requestsGrid = document.getElementById('requestsGrid');
    requestsGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-secondary);">Loading follow requests...</div>';

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/follow-requests`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        requestsGrid.innerHTML = '';

        if (data.requests && data.requests.length > 0) {
            data.requests.forEach(requester => {
                requestsGrid.appendChild(createFollowRequestCard(requester));
            });
        } else {
            requestsGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📭</div><div>No pending follow requests</div></div>';
        }
    } catch (error) {
        console.error('Error loading follow requests:', error);
        requestsGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: #ff4458;">Failed to load follow requests</div>';
    }
}

function createFollowRequestCard(requester) {
    const card = document.createElement('div');
    card.className = 'creator-card';

    card.innerHTML = `
        <div class="creator-card-avatar"></div>
        <div class="creator-card-name">${requester.username}</div>
        <div class="creator-card-bio">${requester.bio || 'No bio yet'}</div>
        <div class="creator-card-stats">
            <div class="stat">
                <span class="stat-number">${formatNumber(requester.followerCount || 0)}</span>
                <span class="stat-label">Followers</span>
            </div>
            <div class="stat">
                <span class="stat-number">${formatNumber(requester.uploadsCount || 0)}</span>
                <span class="stat-label">Videos</span>
            </div>
        </div>
        <div style="display: flex; gap: 10px; margin-top: 10px;">
            <button class="btn btn-primary" style="flex: 1;" onclick="approveFollowRequest('${requester._id}')">Approve</button>
            <button class="btn btn-secondary" style="flex: 1;" onclick="rejectFollowRequest('${requester._id}')">Reject</button>
        </div>
    `;

    return card;
}

async function approveFollowRequest(userId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/follow-requests/${userId}/approve`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            showMessage('Follow request approved');
            loadFollowRequests();
            loadFollowRequestCount();
        } else {
            showMessage('Failed to approve request');
        }
    } catch (error) {
        console.error('Error approving request:', error);
        showMessage('Failed to approve request');
    }
}

async function rejectFollowRequest(userId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/follow-requests/${userId}/reject`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            showMessage('Follow request rejected');
            loadFollowRequests();
            loadFollowRequestCount();
        } else {
            showMessage('Failed to reject request');
        }
    } catch (error) {
        console.error('Error rejecting request:', error);
        showMessage('Failed to reject request');
    }
}

async function loadFollowRequestCount() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/follow-requests`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        const count = data.requests ? data.requests.length : 0;

        const badge = document.getElementById('requestsBadge');
        if (count > 0) {
            badge.textContent = count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error loading follow request count:', error);
    }
}

// Profile Tab Switching
function switchProfileTab(tab) {
    const analyticsSection = document.getElementById('analyticsSection');
    const videosSection = document.getElementById('videosSection');
    const monetizationSection = document.getElementById('monetizationSection');
    const earningsSection = document.getElementById('earningsSection');
    const tabs = document.querySelectorAll('#profilePage .tab');

    tabs.forEach(t => t.classList.remove('active'));

    // Hide all sections
    analyticsSection?.classList.add('hidden');
    videosSection?.classList.add('hidden');
    monetizationSection?.classList.add('hidden');
    earningsSection?.classList.add('hidden');

    if (tab === 'analytics') {
        analyticsSection.classList.remove('hidden');
        tabs[1].classList.add('active');
    } else if (tab === 'monetization') {
        monetizationSection.classList.remove('hidden');
        tabs[2].classList.add('active');
        loadMonetizationSettings();
    } else if (tab === 'earnings') {
        earningsSection.classList.remove('hidden');
        tabs[3].classList.add('active');
        loadEarnings();
    } else {
        videosSection.classList.remove('hidden');
        tabs[0].classList.add('active');
    }
}

function loadTopVideosChart(videos) {
    const chartContainer = document.getElementById('topVideosChart');

    // Sort videos by views
    const topVideos = videos
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 5);

    if (topVideos.length === 0) {
        chartContainer.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 20px;">No video data available</div>';
        return;
    }

    const maxViews = Math.max(...topVideos.map(v => v.views || 0));

    chartContainer.innerHTML = topVideos.map((video, index) => {
        const percentage = maxViews > 0 ? ((video.views || 0) / maxViews) * 100 : 0;

        return `
            <div style="margin-bottom: 20px; cursor: pointer;" onclick="showVideoPlayer('${video._id}')">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <div style="font-weight: 600; color: var(--text-primary); flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                        ${index + 1}. ${video.title}
                    </div>
                    <div style="font-weight: 600; color: var(--primary-color); margin-left: 10px;">
                        ${formatNumber(video.views || 0)} views
                    </div>
                </div>
                <div style="background: var(--bg-dark); height: 10px; border-radius: 5px; overflow: hidden;">
                    <div style="background: linear-gradient(90deg, var(--primary-color) 0%, #ff6b7a 100%); height: 100%; width: ${percentage}%; transition: width 0.3s;"></div>
                </div>
            </div>
        `;
    }).join('');
}

// Load Related Videos
async function loadRelatedVideos(category, creatorId, currentVideoId) {
    const relatedList = document.getElementById('relatedVideosList');

    try {
        // Fetch videos from same category
        const response = await fetch(`${API_URL}/videos?category=${category}&limit=6`);
        const data = await response.json();

        if (!data.videos || data.videos.length === 0) {
            relatedList.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-secondary);">No related videos found</div>';
            return;
        }

        // Filter out current video and limit to 5
        const relatedVideos = data.videos
            .filter(v => v._id !== currentVideoId)
            .slice(0, 5);

        if (relatedVideos.length === 0) {
            relatedList.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--text-secondary);">No related videos found</div>';
            return;
        }

        relatedList.innerHTML = relatedVideos.map(video => {
            const views = formatNumber(video.views || 0);
            const timeAgo = video.createdAt ? formatTimeAgo(new Date(video.createdAt)) : 'Recently';
            const creatorName = video.uploadedBy?.username || 'Unknown';

            return `
                <div class="related-video-card" onclick="showVideoPlayer('${video._id}')">
                    <div class="related-video-thumbnail">
                        <img src="https://placehold.co/120x68/667eea/ffffff/png?text=${encodeURIComponent(video.title.substring(0, 10))}" alt="${video.title}">
                    </div>
                    <div class="related-video-info">
                        <div class="related-video-title">${video.title}</div>
                        <div class="related-video-meta">
                            ${creatorName} • ${views} views • ${timeAgo}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Error loading related videos:', error);
        relatedList.innerHTML = '<div style="text-align: center; padding: 20px; color: #ff4458;">Failed to load related videos</div>';
    }
}

// Share Video
function handleShare(videoId, title) {
    const decodedTitle = decodeURIComponent(title);
    const shareUrl = `${window.location.origin}${window.location.pathname}?v=${videoId}`;

    // Check if Web Share API is supported
    if (navigator.share) {
        navigator.share({
            title: `Watch ${decodedTitle} on FlashrTV`,
            text: `Check out this video: ${decodedTitle}`,
            url: shareUrl
        }).catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(shareUrl).then(() => {
            showMessage('Link copied to clipboard!');
        }).catch(err => {
            console.error('Could not copy text:', err);
            // Manual fallback
            prompt('Copy this link:', shareUrl);
        });
    }
}

// Report Video
let currentReportVideoId = null;

function openReportModal(videoId) {
    if (!currentUser) {
        openLoginModal();
        return;
    }
    currentReportVideoId = videoId;
    document.getElementById('reportModal').classList.add('active');
    document.getElementById('reportReason').value = '';
    document.getElementById('reportDescription').value = '';
    document.getElementById('reportError').classList.add('hidden');
}

function closeReportModal() {
    document.getElementById('reportModal').classList.remove('active');
    currentReportVideoId = null;
    document.getElementById('reportReason').value = '';
    document.getElementById('reportDescription').value = '';
    document.getElementById('reportError').classList.add('hidden');
}

async function submitReport() {
    const reason = document.getElementById('reportReason').value;
    const description = document.getElementById('reportDescription').value;
    const errorDiv = document.getElementById('reportError');

    if (!reason) {
        errorDiv.textContent = 'Please select a reason for reporting';
        errorDiv.classList.remove('hidden');
        return;
    }

    if (description.length > 1000) {
        errorDiv.textContent = 'Description must be 1000 characters or less';
        errorDiv.classList.remove('hidden');
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/videos/${currentReportVideoId}/report`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                reason,
                description: description.trim()
            })
        });

        const data = await response.json();

        if (response.ok) {
            closeReportModal();
            showMessage('Thank you for your report. Our moderation team will review it shortly.');
        } else {
            errorDiv.textContent = data.error || 'Failed to submit report';
            errorDiv.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error submitting report:', error);
        errorDiv.textContent = 'Failed to submit report. Please try again.';
        errorDiv.classList.remove('hidden');
    }
}

// Utilities
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);

    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60
    };

    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return interval === 1 ? `1 ${unit} ago` : `${interval} ${unit}s ago`;
        }
    }

    return 'Just now';
}

function showMessage(message) {
    // Simple alert for now - could be improved with toast notifications
    alert(message);
}

// Create Footer
function createFooter() {
    // Check if footer already exists
    if (document.querySelector('footer')) {
        return;
    }

    const footer = document.createElement('footer');
    footer.style.cssText = `
        background: #1a1a24;
        border-top: 1px solid #2a2a3e;
        padding: 40px 20px 30px;
        margin-top: 60px;
        color: #b0b0b8;
    `;

    footer.innerHTML = `
        <div style="max-width: 1400px; margin: 0 auto;">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 40px; margin-bottom: 30px;">
                <div>
                    <h3 style="font-size: 16px; font-weight: 700; margin-bottom: 15px; color: #ff4458;">FlashrTV</h3>
                    <p style="font-size: 13px; line-height: 1.6; color: #b0b0b8;">
                        A free video sharing platform for content creators and viewers.
                        <span style="background: linear-gradient(135deg, #ff4458 0%, #ff6b7a 100%); color: white; padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; margin-left: 10px;">18+</span>
                    </p>
                </div>

                <div>
                    <h3 style="font-size: 16px; font-weight: 700; margin-bottom: 15px; color: #ff4458;">Platform</h3>
                    <ul style="list-style: none; padding: 0;">
                        <li style="margin-bottom: 10px;"><a href="#" onclick="showHome(); return false;" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">Home</a></li>
                        <li style="margin-bottom: 10px;"><a href="#" onclick="showDiscover(); return false;" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">Discover</a></li>
                        <li style="margin-bottom: 10px;"><a href="https://github.com/yourusername/FlashrTV" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">GitHub</a></li>
                    </ul>
                </div>

                <div>
                    <h3 style="font-size: 16px; font-weight: 700; margin-bottom: 15px; color: #ff4458;">Documentation</h3>
                    <ul style="list-style: none; padding: 0;">
                        <li style="margin-bottom: 10px;"><a href="README.md" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">README</a></li>
                        <li style="margin-bottom: 10px;"><a href="INSTALLATION.md" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">Installation Guide</a></li>
                        <li style="margin-bottom: 10px;"><a href="USER_GUIDE.md" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">User Guide</a></li>
                        <li style="margin-bottom: 10px;"><a href="FEATURES.md" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">Features</a></li>
                        <li style="margin-bottom: 10px;"><a href="API.md" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">API Docs</a></li>
                        <li style="margin-bottom: 10px;"><a href="DATABASE.md" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">Database Schema</a></li>
                        <li style="margin-bottom: 10px;"><a href="DEVELOPER_GUIDE.md" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">Developer Guide</a></li>
                    </ul>
                </div>

                <div>
                    <h3 style="font-size: 16px; font-weight: 700; margin-bottom: 15px; color: #ff4458;">Legal</h3>
                    <ul style="list-style: none; padding: 0;">
                        <li style="margin-bottom: 10px;"><a href="PRIVACY_POLICY.md" target="_blank" style="color: #b0b0b8; text-decoration: none; font-size: 14px; transition: color 0.2s;">Privacy Policy & Terms</a></li>
                        <li style="margin-bottom: 10px;"><span style="color: #b0b0b8; font-size: 13px;">Age Restriction: 18+ Only</span></li>
                        <li style="margin-bottom: 10px;"><span style="color: #b0b0b8; font-size: 13px;">User Content Disclaimer</span></li>
                    </ul>
                </div>
            </div>

            <div style="padding-top: 20px; border-top: 1px solid #2a2a3e; text-align: center; font-size: 13px;">
                <p>
                    &copy; 2025 FlashrTV. All rights reserved.
                    <span style="background: linear-gradient(135deg, #ff4458 0%, #ff6b7a 100%); color: white; padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 11px; margin-left: 10px;">18+</span>
                </p>
                <p style="margin-top: 10px; font-size: 12px;">
                    <strong>DISCLAIMER:</strong> All content is user-generated. Platform owner is not responsible for uploaded content.
                    Users must be 18+ and comply with all laws.
                </p>
            </div>
        </div>
    `;

    // Add hover effects via event listeners
    const links = footer.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('mouseenter', () => {
            link.style.color = '#ff4458';
        });
        link.addEventListener('mouseleave', () => {
            link.style.color = '#b0b0b8';
        });
    });

    // Append footer to body
    document.body.appendChild(footer);
}

// Age Verification
function checkAgeVerification() {
    const ageVerified = localStorage.getItem('ageVerified');
    return ageVerified === 'true';
}

function showAgeGate() {
    const ageGate = document.createElement('div');
    ageGate.id = 'ageGate';
    ageGate.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: #0f0f14;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    ageGate.innerHTML = `
        <div style="background: #1a1a24; border: 2px solid #ff4458; border-radius: 16px; padding: 50px; max-width: 600px; text-align: center;">
            <div style="font-size: 72px; margin-bottom: 20px;">🔞</div>
            <h1 style="font-size: 32px; font-weight: 800; color: #ff4458; margin-bottom: 20px;">Age Verification Required</h1>
            <p style="font-size: 18px; color: #b0b0b8; margin-bottom: 30px; line-height: 1.6;">
                This website contains adult content and is intended for adults 18 years of age or older.
            </p>
            <p style="font-size: 16px; color: #ffffff; margin-bottom: 30px; line-height: 1.6;">
                By entering this site, you confirm that:
            </p>
            <ul style="text-align: left; color: #b0b0b8; margin: 0 auto 30px; max-width: 400px; line-height: 1.8;">
                <li>You are at least 18 years old</li>
                <li>You agree to view adult content</li>
                <li>You accept our Terms of Service and Privacy Policy</li>
                <li>Viewing adult content is legal in your jurisdiction</li>
            </ul>

            <div style="margin-bottom: 30px;">
                <label style="display: flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer; color: #ffffff; font-size: 16px;">
                    <input type="checkbox" id="ageConfirm" style="width: 20px; height: 20px; cursor: pointer;">
                    <span>I am 18 years or older and accept all terms</span>
                </label>
            </div>

            <div style="display: flex; gap: 15px; justify-content: center;">
                <button onclick="confirmAge()" id="enterBtn" disabled style="padding: 15px 40px; background: #666; color: #fff; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: not-allowed;">
                    Enter Site
                </button>
                <button onclick="window.location.href='https://www.google.com'" style="padding: 15px 40px; background: transparent; color: #b0b0b8; border: 2px solid #b0b0b8; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer;">
                    Exit
                </button>
            </div>

            <p style="font-size: 12px; color: #666; margin-top: 30px;">
                By entering, you agree to our <a href="PRIVACY_POLICY.md" target="_blank" style="color: #ff4458;">Privacy Policy & Terms</a>
            </p>
        </div>
    `;

    document.body.appendChild(ageGate);

    // Enable enter button when checkbox is checked
    const checkbox = document.getElementById('ageConfirm');
    const enterBtn = document.getElementById('enterBtn');

    checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
            enterBtn.disabled = false;
            enterBtn.style.background = 'linear-gradient(135deg, #ff4458 0%, #ff6b7a 100%)';
            enterBtn.style.cursor = 'pointer';
        } else {
            enterBtn.disabled = true;
            enterBtn.style.background = '#666';
            enterBtn.style.cursor = 'not-allowed';
        }
    });
}

function confirmAge() {
    const checkbox = document.getElementById('ageConfirm');
    if (checkbox && checkbox.checked) {
        localStorage.setItem('ageVerified', 'true');
        localStorage.setItem('ageVerifiedDate', new Date().toISOString());
        document.getElementById('ageGate').remove();

        // Now initialize the app
        checkAuth();
        createFooter();
        loadVideos();
    }
}

// Admin Panel Functions
function showAdminPanel() {
    if (!currentUser || currentUser.username !== 'vintacletic') {
        showMessage('Access denied. Admin privileges required.');
        return;
    }

    currentPage = 'admin';
    hideAllPages();
    document.getElementById('adminPage').classList.remove('hidden');
    updateActiveNav('admin');
    loadAdminReports();
}

function switchAdminTab(tab) {
    const reportsSection = document.getElementById('adminReportsSection');
    const usersSection = document.getElementById('adminUsersSection');
    const statsSection = document.getElementById('adminStatsSection');
    const tabs = document.querySelectorAll('#adminPage .tab');

    tabs.forEach(t => t.classList.remove('active'));

    if (tab === 'reports' || tab === 'all-reports') {
        reportsSection.classList.remove('hidden');
        usersSection.classList.add('hidden');
        statsSection.classList.add('hidden');
        tabs[tab === 'reports' ? 0 : 1].classList.add('active');

        if (tab === 'all-reports') {
            document.getElementById('adminReportStatus').value = 'all';
        } else {
            document.getElementById('adminReportStatus').value = 'pending';
        }
        loadAdminReports();
    } else if (tab === 'users') {
        reportsSection.classList.add('hidden');
        usersSection.classList.remove('hidden');
        statsSection.classList.add('hidden');
        tabs[2].classList.add('active');
        loadAdminUsers();
    } else if (tab === 'stats') {
        reportsSection.classList.add('hidden');
        usersSection.classList.add('hidden');
        statsSection.classList.remove('hidden');
        tabs[3].classList.add('active');
        loadAdminStats();
    }
}

async function loadAdminReports() {
    const reportsGrid = document.getElementById('adminReportsGrid');
    const status = document.getElementById('adminReportStatus').value;

    reportsGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-secondary);">Loading reports...</div>';

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/admin/reports?status=${status}&limit=50`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to load reports');
        }

        reportsGrid.innerHTML = '';

        if (data.reports && data.reports.length > 0) {
            data.reports.forEach(report => {
                reportsGrid.appendChild(createReportCard(report));
            });
        } else {
            reportsGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">✅</div><div>No reports found</div></div>';
        }
    } catch (error) {
        console.error('Error loading reports:', error);
        reportsGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: #ff4458;">Failed to load reports. ' + error.message + '</div>';
    }
}

function createReportCard(report) {
    const card = document.createElement('div');
    card.style.cssText = `
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 15px;
    `;

    const statusColors = {
        pending: '#ff9800',
        reviewing: '#2196f3',
        resolved: '#4caf50',
        dismissed: '#9e9e9e'
    };

    const reasonLabels = {
        illegal_content: 'Illegal Content',
        underage_content: 'Underage Content 🚨',
        non_consensual: 'Non-Consensual',
        copyright: 'Copyright',
        spam: 'Spam',
        harassment: 'Harassment',
        violence: 'Violence',
        hate_speech: 'Hate Speech',
        other: 'Other'
    };

    const videoTitle = report.videoId?.title || 'Video Deleted';
    const reportedBy = report.reportedBy?.username || 'Unknown';
    const reportDate = report.createdAt ? formatTimeAgo(new Date(report.createdAt)) : 'Recently';
    const isUrgent = report.reason === 'underage_content' || report.reason === 'illegal_content';

    card.innerHTML = `
        <div style="display: flex; gap: 20px; ${isUrgent ? 'border: 2px solid #ff4458; border-radius: 8px; padding: 15px; margin: -15px; margin-bottom: 15px; background: rgba(255,68,88,0.1);' : ''}">
            <div style="flex: 1;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                    <span style="background: ${statusColors[report.status]}; color: white; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 700; text-transform: uppercase;">
                        ${report.status}
                    </span>
                    <span style="background: ${isUrgent ? '#ff4458' : 'var(--bg-dark)'}; color: ${isUrgent ? 'white' : 'var(--text-secondary)'}; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">
                        ${reasonLabels[report.reason] || report.reason}
                    </span>
                    ${isUrgent ? '<span style="color: #ff4458; font-size: 18px;">🚨</span>' : ''}
                </div>

                <h3 style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px;">
                    Video: ${videoTitle}
                </h3>

                <div style="color: var(--text-secondary); font-size: 13px; margin-bottom: 10px;">
                    <div>Reported by: <strong>${reportedBy}</strong> • ${reportDate}</div>
                    <div>Report ID: <span style="font-family: monospace; font-size: 11px;">${report._id}</span></div>
                </div>

                ${report.description ? `
                    <div style="background: var(--bg-dark); padding: 12px; border-radius: 8px; margin-bottom: 10px;">
                        <div style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 5px;">Description:</div>
                        <div style="font-size: 13px; color: var(--text-primary);">${report.description}</div>
                    </div>
                ` : ''}

                ${report.adminNotes ? `
                    <div style="background: rgba(33,150,243,0.1); border: 1px solid rgba(33,150,243,0.3); padding: 12px; border-radius: 8px; margin-bottom: 10px;">
                        <div style="font-size: 12px; font-weight: 600; color: #2196f3; margin-bottom: 5px;">Admin Notes:</div>
                        <div style="font-size: 13px; color: var(--text-primary);">${report.adminNotes}</div>
                    </div>
                ` : ''}

                <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 15px;">
                    ${report.videoId ? `
                        <button class="btn btn-secondary" onclick="showVideoPlayer('${report.videoId._id}')" style="font-size: 13px; padding: 8px 16px;">
                            👁️ View Video
                        </button>
                    ` : ''}

                    ${report.status === 'pending' || report.status === 'reviewing' ? `
                        <button class="btn btn-primary" onclick="reviewReport('${report._id}', 'reviewing')" style="font-size: 13px; padding: 8px 16px; background: #2196f3;">
                            🔍 Mark Reviewing
                        </button>
                        <button class="btn btn-primary" onclick="takeReportAction('${report._id}', 'video_removed')" style="font-size: 13px; padding: 8px 16px; background: #ff9800;">
                            🗑️ Remove Video
                        </button>
                        <button class="btn btn-primary" onclick="takeReportAction('${report._id}', 'user_banned')" style="font-size: 13px; padding: 8px 16px; background: #f44336;">
                            🚫 Ban User
                        </button>
                        <button class="btn btn-secondary" onclick="reviewReport('${report._id}', 'dismissed')" style="font-size: 13px; padding: 8px 16px;">
                            ❌ Dismiss
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;

    return card;
}

async function reviewReport(reportId, status) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/admin/reports/${reportId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(`Report ${status}`);
            loadAdminReports();
        } else {
            showMessage(data.error || 'Failed to update report');
        }
    } catch (error) {
        console.error('Error updating report:', error);
        showMessage('Failed to update report');
    }
}

async function takeReportAction(reportId, action) {
    const actionNames = {
        video_removed: 'remove this video',
        user_banned: 'ban this user'
    };

    if (!confirm(`Are you sure you want to ${actionNames[action]}? This action cannot be undone.`)) {
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/admin/reports/${reportId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                status: 'resolved',
                action: action
            })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(`Action taken: ${actionNames[action]}`);
            loadAdminReports();
        } else {
            showMessage(data.error || 'Failed to take action');
        }
    } catch (error) {
        console.error('Error taking action:', error);
        showMessage('Failed to take action');
    }
}

async function loadAdminUsers() {
    const usersGrid = document.getElementById('adminUsersGrid');
    usersGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: var(--text-secondary);">User management coming soon...</div>';
}

async function loadAdminStats() {
    // Stats will be loaded when implemented
    document.getElementById('statTotalReports').textContent = '0';
    document.getElementById('statPendingReports').textContent = '0';
    document.getElementById('statBannedUsers').textContent = '0';
    document.getElementById('statRemovedVideos').textContent = '0';
}

// Monetization Functions
async function loadMonetizationSettings() {
    const statusDiv = document.getElementById('monetizationStatus');
    const form = document.getElementById('subscriptionTiersForm');

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/${currentUser.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();

        if (data.user.isMonetized) {
            statusDiv.innerHTML = '<div style="color: #4caf50; font-size: 16px; font-weight: 600; margin-bottom: 15px;">✅ Monetization Enabled</div>';

            // Populate form with existing tiers
            const tiers = data.user.subscriptionTiers;

            document.getElementById('tierBasicEnabled').checked = tiers.basic?.enabled || false;
            document.getElementById('tierBasicPrice').value = tiers.basic?.price || 4.99;
            document.getElementById('tierBasicDesc').value = tiers.basic?.description || '';

            document.getElementById('tierPremiumEnabled').checked = tiers.premium?.enabled || false;
            document.getElementById('tierPremiumPrice').value = tiers.premium?.price || 9.99;
            document.getElementById('tierPremiumDesc').value = tiers.premium?.description || '';

            document.getElementById('tierVipEnabled').checked = tiers.vip?.enabled || false;
            document.getElementById('tierVipPrice').value = tiers.vip?.price || 19.99;
            document.getElementById('tierVipDesc').value = tiers.vip?.description || '';
        } else {
            statusDiv.innerHTML = '<div style="color: var(--text-secondary); font-size: 16px; margin-bottom: 15px;">Monetization not yet enabled</div>';
        }

        form.classList.remove('hidden');
    } catch (error) {
        console.error('Error loading monetization settings:', error);
        statusDiv.innerHTML = '<div style="color: #ff4458;">Failed to load settings</div>';
    }
}

async function saveMonetizationSettings() {
    const tiers = {
        basic: {
            enabled: document.getElementById('tierBasicEnabled').checked,
            price: parseFloat(document.getElementById('tierBasicPrice').value),
            description: document.getElementById('tierBasicDesc').value.trim()
        },
        premium: {
            enabled: document.getElementById('tierPremiumEnabled').checked,
            price: parseFloat(document.getElementById('tierPremiumPrice').value),
            description: document.getElementById('tierPremiumDesc').value.trim()
        },
        vip: {
            enabled: document.getElementById('tierVipEnabled').checked,
            price: parseFloat(document.getElementById('tierVipPrice').value),
            description: document.getElementById('tierVipDesc').value.trim()
        }
    };

    // Validate at least one tier is enabled
    if (!tiers.basic.enabled && !tiers.premium.enabled && !tiers.vip.enabled) {
        showMessage('Please enable at least one subscription tier');
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/monetization/enable`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ tiers })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Monetization enabled successfully!');
            loadMonetizationSettings();
        } else {
            showMessage(data.error || 'Failed to enable monetization');
        }
    } catch (error) {
        console.error('Error saving monetization settings:', error);
        showMessage('Failed to enable monetization');
    }
}

async function loadEarnings() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/monetization/earnings`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();

        if (response.ok) {
            // Update main stats
            document.getElementById('earningsTotal').textContent = '$' + data.totalEarnings.toFixed(2);
            document.getElementById('earningsMonthly').textContent = '$' + data.monthlyEarnings.toFixed(2);
            document.getElementById('earningsSubscribers').textContent = data.activeSubscribers;

            const avgPerSubscriber = data.activeSubscribers > 0
                ? (data.monthlyEarnings / data.activeSubscribers).toFixed(2)
                : '0.00';
            document.getElementById('earningsAverage').textContent = '$' + avgPerSubscriber;

            // Populate earnings by tier
            const earningsByTierDiv = document.getElementById('earningsByTier');
            const tierNames = { basic: 'Basic', premium: 'Premium', vip: 'VIP' };
            const tierColors = { basic: '#667eea', premium: '#ff6b7a', vip: '#ffd93d' };

            earningsByTierDiv.innerHTML = Object.entries(data.earningsByTier).map(([tier, earnings]) => `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; background: var(--bg-dark); border-radius: 8px; margin-bottom: 10px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="width: 12px; height: 12px; border-radius: 50%; background: ${tierColors[tier]};"></div>
                        <span style="font-weight: 600; color: var(--text-primary);">${tierNames[tier]} Tier</span>
                    </div>
                    <div style="display: flex; gap: 20px; align-items: center;">
                        <span style="color: var(--text-secondary);">${earnings.count} subscribers</span>
                        <span style="font-weight: 700; color: ${tierColors[tier]}; font-size: 18px;">$${earnings.total.toFixed(2)}/mo</span>
                    </div>
                </div>
            `).join('');

            // Populate recent subscribers
            const recentSubsDiv = document.getElementById('recentSubscribers');

            if (data.recentSubscribers && data.recentSubscribers.length > 0) {
                recentSubsDiv.innerHTML = data.recentSubscribers.map(sub => {
                    const timeAgo = sub.startDate ? formatTimeAgo(new Date(sub.startDate)) : 'Recently';
                    const tierColors = { basic: '#667eea', premium: '#ff6b7a', vip: '#ffd93d' };
                    const tierNames = { basic: 'Basic', premium: 'Premium', vip: 'VIP' };

                    return `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; border-bottom: 1px solid var(--border-color);">
                            <div style="display: flex; align-items: center; gap: 15px;">
                                <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, ${tierColors[sub.tier]} 0%, ${tierColors[sub.tier]}aa 100%); display: flex; align-items: center; justify-content: center; font-size: 20px;">👤</div>
                                <div>
                                    <div style="font-weight: 600; color: var(--text-primary);">${sub.subscriber?.username || 'Anonymous'}</div>
                                    <div style="font-size: 13px; color: var(--text-secondary);">Subscribed ${timeAgo}</div>
                                </div>
                            </div>
                            <div style="text-align: right;">
                                <div style="background: ${tierColors[sub.tier]}; color: white; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-bottom: 5px;">
                                    ${tierNames[sub.tier]}
                                </div>
                                <div style="font-weight: 600; color: var(--text-primary);">$${sub.price.toFixed(2)}/mo</div>
                            </div>
                        </div>
                    `;
                }).join('');
            } else {
                recentSubsDiv.innerHTML = '<div style="text-align: center; padding: 30px; color: var(--text-secondary);">No subscribers yet</div>';
            }
        } else {
            showMessage(data.error || 'Failed to load earnings');
        }
    } catch (error) {
        console.error('Error loading earnings:', error);
        showMessage('Failed to load earnings');
    }
}
