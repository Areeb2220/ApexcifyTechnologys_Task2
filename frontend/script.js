// ===== Token & user info =====
const API = "http://localhost:3000/api";
const token = localStorage.getItem('token');
const userId = localStorage.getItem('userId');
const currentPage = window.location.pathname.split('/').pop();

// ===== Redirect if not logged in =====
if (!token && !['login.html', 'register.html'].includes(currentPage)) {
  window.location.href = 'login.html';
}

// ===== LOGIN =====
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.user._id);
      window.location.href = 'index.html';
    } else {
      alert(data.message);
    }
  });
}

// ===== REGISTER =====
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async e => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await res.json();
    if (res.ok) {
      alert('Registration successful! Please login.');
      window.location.href = 'login.html';
    } else {
      alert(data.message);
    }
  });
}

// ===== LOGOUT =====
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    window.location.href = 'login.html';
  });
}

// ===== FEED =====
const feed = document.getElementById('feed');
const postForm = document.getElementById('postForm');

async function loadFeed() {
  if (!feed) return;

  const res = await fetch(`${API}/posts`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const posts = await res.json();

  feed.innerHTML = posts.map(post => `
    <div class="post">
      <p><b>${post.user.username}</b>: ${post.content}</p>

      <span class="like-btn ${post.likes.includes(userId) ? 'liked' : ''}" 
            onclick="likePost('${post._id}', this)">
            ❤️ ${post.likes.length}
      </span>

      <div id="comments-${post._id}">
        ${post.comments.map(c => `<p><b>${c.user.username}</b>: ${c.content}</p>`).join('')}
      </div>

      <form onsubmit="addComment(event,'${post._id}')">
        <input type="text" placeholder="Comment" required>
        <button type="submit">Comment</button>
      </form>
    </div>
  `).join('');
}

if (postForm) {
  postForm.addEventListener('submit', async e => {
    e.preventDefault();
    const content = document.getElementById('postContent').value;

    await fetch(`${API}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ content }),
    });

    document.getElementById('postContent').value = '';
    loadFeed();
  });
}

async function likePost(postId, el) {
  await fetch(`${API}/posts/${postId}/like`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  });

  el.classList.toggle('liked');
  loadFeed();
}

async function addComment(e, postId) {
  e.preventDefault();
  const content = e.target[0].value;

  await fetch(`${API}/posts/${postId}/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ content }),
  });

  e.target.reset();
  loadFeed();
}

loadFeed();

// ===== PROFILE PAGE =====
const usernameEl = document.getElementById('username');
const followBtn = document.getElementById('followBtn');
const userPostsEl = document.getElementById('userPosts');

async function loadProfile() {
  if (!usernameEl) return;

  const urlParams = new URLSearchParams(window.location.search);
  const profileId = urlParams.get('id') || userId;

  const res = await fetch(`${API}/users/${profileId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const user = await res.json();
  usernameEl.textContent = user.username;

  if (followBtn && profileId !== userId) {
    followBtn.textContent = user.followers.includes(userId) ? 'Unfollow' : 'Follow';

    followBtn.onclick = async () => {
      await fetch(`${API}/users/${profileId}/follow`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      loadProfile();
    };
  }

  if (userPostsEl) {
    const postsRes = await fetch(`${API}/posts`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const posts = await postsRes.json();
    const userPosts = posts.filter(p => p.user._id === profileId);

    userPostsEl.innerHTML = userPosts.map(p => `<p>${p.content}</p>`).join('');
  }
}

loadProfile();
