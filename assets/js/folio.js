(function () {
  const STORAGE_KEY = 'folio_social_state_v1';
  const TOKEN_KEY = 'folio_auth_token_v1';
  const USE_API = window.location.protocol.startsWith('http');

  const DEFAULT_USERS = {
    '@claravance': {
      name: 'Clara Vance',
      handle: '@claravance',
      email: 'clara@folio.social',
      avatar: '../assets/images/avatar-clara.jpg',
      cover: '../assets/images/cover-plaster.svg',
      bio: 'Bookbinder, essay reader, and weekend filmgoer in Portland. Collecting quiet corners and good sentences.',
      location: 'Portland, OR',
      joined: 'Joined March 2024',
      followers: 1284,
      followingCount: 418
    },
    '@sanapatel': {
      name: 'Sana Patel',
      handle: '@sanapatel',
      email: 'sana@folio.social',
      avatar: '../assets/images/avatar-sana.svg',
      bio: 'Editorial designer & weekend book club host.',
      location: 'Seattle, WA',
      joined: 'Joined January 2024',
      followers: 942,
      followingCount: 215
    },
    '@marcusk': {
      name: 'Marcus Klein',
      handle: '@marcusk',
      email: 'marcus@folio.social',
      avatar: '../assets/images/avatar-marcus.svg',
      bio: '35mm projectionist & analog cinema archivist.',
      location: 'Portland, OR',
      joined: 'Joined February 2024',
      followers: 1120,
      followingCount: 304
    },
    '@julianmercer': {
      name: 'Julian Mercer',
      handle: '@julianmercer',
      email: 'julian@folio.social',
      avatar: '../assets/images/avatar-julian.jpg',
      bio: 'Neighborhood bookseller. Translated fiction & essays.',
      location: 'Brooklyn, NY',
      joined: 'Joined November 2023',
      followers: 1840,
      followingCount: 192
    }
  };

  const DEFAULT_POSTS = [
    {
      id: 'post-1',
      authorHandle: '@sanapatel',
      timeLabel: '2h',
      body: 'Morning light on the reading table before the city wakes up. Halfway through Calvino’s #WeekendReading pick and making notes in the margins.',
      image: '../assets/images/post-reading.svg',
      imageAlt: 'Open paperback book, ceramic espresso cup, and brass pen on a sunlit wooden desk',
      imageClass: 'h-72',
      likes: 142,
      liked: false,
      reposts: 9,
      reposted: false,
      bookmarked: false,
      comments: [
        { id: 'c-1', authorHandle: '@julianmercer', timeLabel: '1h', text: 'If on a winter’s night a traveler? Such a great edition for margin notes.' }
      ]
    },
    {
      id: 'post-2',
      authorHandle: '@marcusk',
      timeLabel: '4h',
      body: 'Caught a late 35mm screening at the Hollywood Theatre tonight. Robby Müller’s neon and dusk framing in Paris, Texas is still unmatched. #AnalogFilm',
      image: '../assets/images/post-cinema.svg',
      imageAlt: 'Independent cinema marquee glowing at dusk',
      imageClass: 'h-64',
      likes: 85,
      liked: true,
      reposts: 6,
      reposted: false,
      bookmarked: false,
      comments: [
        { id: 'c-2', authorHandle: '@claravance', timeLabel: '3h', text: 'The opening desert sequence on 35mm is unforgettable.' }
      ]
    },
    {
      id: 'post-3',
      authorHandle: '@julianmercer',
      timeLabel: '6h',
      body: 'Best part of running a neighborhood bookshop is watching two strangers strike up a twenty-minute conversation over the translated fiction table.',
      image: '',
      imageAlt: '',
      imageClass: '',
      likes: 214,
      liked: false,
      reposts: 19,
      reposted: false,
      bookmarked: false,
      comments: []
    },
    {
      id: 'post-4',
      authorHandle: '@sanapatel',
      timeLabel: '1d',
      body: 'Unloaded the Saturday glaze firing—warm speckled stoneware and raw terracotta bowls ready for the shelf. #Ceramics',
      image: '../assets/images/post-ceramics.svg',
      imageAlt: 'Handmade terracotta and stoneware ceramic bowls on a wooden shelf',
      imageClass: 'h-64',
      likes: 96,
      liked: false,
      reposts: 4,
      reposted: false,
      bookmarked: false,
      comments: [],
      searchOnly: true
    },
    {
      id: 'post-5',
      authorHandle: '@claravance',
      timeLabel: '1d',
      body: 'Finished stitching a linen-bound travel journal for next week’s train trip up the coast. Nothing beats fresh thread and heavy cotton paper.',
      image: '',
      imageAlt: '',
      imageClass: '',
      likes: 64,
      liked: false,
      reposts: 3,
      reposted: false,
      bookmarked: false,
      comments: [],
      profileSeed: true
    }
  ];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.users && parsed.posts) return parsed;
      }
    } catch (_) {
      // Ignore storage errors
    }
    return {
      currentHandle: '@claravance',
      users: JSON.parse(JSON.stringify(DEFAULT_USERS)),
      following: {
        '@sanapatel': false,
        '@marcusk': true,
        '@julianmercer': false
      },
      posts: JSON.parse(JSON.stringify(DEFAULT_POSTS))
    };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore quota errors
    }
  }

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch (_) {
      return '';
    }
  }

  function setToken(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (_) {
      // Ignore storage errors
    }
  }

  function isAuthenticated() {
    return !!getToken();
  }

  function requireAuth() {
    if (!isAuthenticated()) {
      window.location.replace('../login/Login.html');
      return false;
    }
    return true;
  }

  function logout() {
    setToken('');
  }

  async function apiRequest(path, options = {}) {
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(path, Object.assign({}, options, { headers }));
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  async function init() {
    if (!USE_API) return state;
    try {
      const [meRes, usersRes, postsRes] = await Promise.all([
        apiRequest('/api/auth/me'),
        apiRequest('/api/users'),
        apiRequest('/api/posts?includeAll=true')
      ]);

      if (meRes && meRes.user) {
        state.currentHandle = meRes.user.handle;
        state.users[meRes.user.handle] = meRes.user;
        const nextFollowing = {};
        (meRes.user.following || []).forEach((h) => {
          nextFollowing[h] = true;
        });
        state.following = nextFollowing;
      }

      if (usersRes && Array.isArray(usersRes.users)) {
        usersRes.users.forEach((u) => {
          state.users[u.handle] = u;
        });
      }

      if (postsRes && Array.isArray(postsRes.posts)) {
        state.posts = postsRes.posts;
      }

      saveState();
    } catch (_) {
      // Fallback gracefully to cached/default state if server is unreachable
    }
    return state;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPostBody(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(/(#[A-Za-z0-9_]+)/g, (tag) => {
      const q = encodeURIComponent(tag);
      return `<a href="../search-page/SearchPage.html?q=${q}" class="text-light-secondary font-medium hover:underline">${tag}</a>`;
    });
  }

  function getCurrentUser() {
    return state.users[state.currentHandle] || state.users['@claravance'];
  }

  function getUser(handle, fallbackPost) {
    if (state.users[handle]) return state.users[handle];
    if (fallbackPost && (fallbackPost.authorName || fallbackPost.authorAvatar)) {
      return {
        name: fallbackPost.authorName || handle.replace(/^@/, ''),
        handle,
        avatar: fallbackPost.authorAvatar || '../assets/images/avatar-clara.jpg',
        bio: ''
      };
    }
    return {
      name: handle.replace(/^@/, ''),
      handle,
      avatar: '../assets/images/avatar-clara.jpg',
      bio: ''
    };
  }

  function isFollowing(handle) {
    return !!state.following[handle];
  }

  function syncRailUser() {
    const user = getCurrentUser();
    document.querySelectorAll('[data-rail-user-name]').forEach((el) => {
      el.textContent = user.name;
    });
    document.querySelectorAll('[data-rail-user-handle]').forEach((el) => {
      el.textContent = user.handle;
    });
    document.querySelectorAll('[data-rail-user-avatar]').forEach((img) => {
      img.src = user.avatar;
      img.alt = user.name;
    });
  }

  function syncFollowButtons(handle) {
    const following = isFollowing(handle);
    document.querySelectorAll(`[data-follow-handle="${handle}"]`).forEach((btn) => {
      const label = btn.querySelector('span');
      if (label) label.textContent = following ? 'Following' : 'Follow';
      else btn.textContent = following ? 'Following' : 'Follow';

      if (following) {
        btn.className = btn.className
          .replace(/bg-light-primary\b/g, 'bg-light-surface-container-lowest')
          .replace(/text-light-on-primary\b/g, 'text-light-on-surface')
          .replace(/hover:bg-light-primary-container\b/g, 'hover:bg-light-surface-container-low');
        btn.classList.add('border', 'border-light-outline-variant');
      } else {
        btn.className = btn.className
          .replace(/bg-light-surface-container-lowest\b/g, 'bg-light-primary')
          .replace(/text-light-on-surface\b/g, 'text-light-on-primary')
          .replace(/hover:bg-light-surface-container-low\b/g, 'hover:bg-light-primary-container');
        btn.classList.remove('border', 'border-light-outline-variant');
      }
    });

    document.querySelectorAll(`.post-card[data-author-handle="${handle}"]`).forEach((card) => {
      card.dataset.following = following ? 'true' : 'false';
    });
  }

  function renderPostCard(post) {
    const author = getUser(post.authorHandle, post);
    const current = getCurrentUser();
    const isOwn = post.authorHandle === current.handle;
    const following = isFollowing(post.authorHandle);
    const comments = post.comments || [];

    const article = document.createElement('article');
    article.dataset.componentId = 'card-action';
    article.dataset.componentType = 'card';
    article.dataset.componentVariant = 'action';
    article.dataset.postId = post.id;
    article.dataset.authorHandle = post.authorHandle;
    article.dataset.following = following ? 'true' : 'false';
    article.dataset.searchText = `${author.name} ${author.handle} ${post.body}`.toLowerCase();
    article.className = 'post-card searchable-item bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md';

    const followButtonHtml = isOwn
      ? ''
      : following
        ? `<button type="button" data-follow-handle="${escapeHtml(post.authorHandle)}" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" class="follow-btn inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change">
            <span class="font-label text-label-lg" data-design-text-token="label-lg">Following</span>
          </button>`
        : `<button type="button" data-follow-handle="${escapeHtml(post.authorHandle)}" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" class="follow-btn inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change">
            <span class="font-label text-label-lg" data-design-text-token="label-lg">Follow</span>
          </button>`;

    const imageHtml = post.image
      ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.imageAlt || 'Post attachment')}" class="w-full ${post.imageClass || 'h-64'} object-cover rounded border border-light-outline-variant">`
      : '';

    const likeBtnClasses = post.liked
      ? 'bg-like-container text-on-like-container'
      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-like';
    const likeIconClasses = post.liked ? 'text-like' : '';
    const likeFill = post.liked ? "font-variation-settings: 'FILL' 1;" : '';

    const repostBtnClasses = post.reposted
      ? 'bg-light-surface-container text-light-primary'
      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface';

    const bookmarkClasses = post.bookmarked
      ? 'text-light-primary bg-light-surface-container-low'
      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface';
    const bookmarkFill = post.bookmarked ? "font-variation-settings: 'FILL' 1;" : '';

    const commentsHtml = comments.map((c) => {
      const cAuthor = getUser(c.authorHandle, c);
      return `
        <div class="flex items-start gap-gutter-sm py-gutter-xs">
          <img src="${escapeHtml(cAuthor.avatar)}" alt="${escapeHtml(cAuthor.name)}" class="w-7 h-7 rounded-full object-cover border border-light-outline-variant shrink-0">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-gutter-xs">
              <span class="font-title text-body-md font-semibold text-light-on-surface">${escapeHtml(cAuthor.name)}</span>
              <span class="font-mono text-mono-sm text-light-on-surface-variant">${escapeHtml(cAuthor.handle)} · ${escapeHtml(c.timeLabel)}</span>
            </div>
            <p class="font-body text-body-md text-light-on-surface">${escapeHtml(c.text)}</p>
          </div>
        </div>
      `;
    }).join('');

    article.innerHTML = `
      <header class="flex items-center justify-between gap-gutter-md">
        <div class="flex items-center gap-gutter-sm min-w-0">
          <div data-component-id="avatar-image" data-component-type="avatar" data-component-variant="image" role="img" aria-label="${escapeHtml(author.name)}" class="w-10 h-10 rounded-full overflow-hidden border border-light-outline-variant bg-light-surface-container shrink-0">
            <img src="${escapeHtml(author.avatar)}" alt="${escapeHtml(author.name)}" class="w-full h-full object-cover">
          </div>
          <div class="min-w-0">
            <h2 class="font-title text-title-md text-light-on-surface truncate" data-design-text-token="title-md">${escapeHtml(author.name)}</h2>
            <p class="font-mono text-mono-sm text-light-on-surface-variant truncate" data-design-text-token="mono-sm">${escapeHtml(author.handle)} · ${escapeHtml(post.timeLabel)}</p>
          </div>
        </div>
        ${followButtonHtml}
      </header>

      <div class="flex flex-col gap-gutter-md">
        <p class="font-body text-body-lg text-light-on-surface text-pretty max-w-prose" data-design-text-token="body-lg">${formatPostBody(post.body)}</p>
        ${imageHtml}
      </div>

      <footer class="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
        <div class="flex items-center gap-gutter-md">
          <button type="button" aria-pressed="${post.liked ? 'true' : 'false'}" data-post-id="${escapeHtml(post.id)}" class="like-btn inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full ${likeBtnClasses} transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[18px] ${likeIconClasses}" style="${likeFill}" aria-hidden="true">favorite</span>
            <span class="like-count font-mono text-mono-sm tabular-nums" data-design-text-token="mono-sm">${post.likes}</span>
          </button>
          <button type="button" data-post-id="${escapeHtml(post.id)}" aria-expanded="false" class="comment-toggle-btn inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">chat_bubble</span>
            <span class="comment-count font-mono text-mono-sm tabular-nums" data-design-text-token="mono-sm">${comments.length}</span>
          </button>
          <button type="button" aria-pressed="${post.reposted ? 'true' : 'false'}" data-post-id="${escapeHtml(post.id)}" class="repost-btn inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full ${repostBtnClasses} transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">repeat</span>
            <span class="repost-count font-mono text-mono-sm tabular-nums" data-design-text-token="mono-sm">${post.reposts}</span>
          </button>
        </div>
        <button type="button" aria-label="Bookmark post" aria-pressed="${post.bookmarked ? 'true' : 'false'}" data-post-id="${escapeHtml(post.id)}" class="bookmark-btn inline-flex items-center justify-center w-8 h-8 rounded-full ${bookmarkClasses} transition-colors duration-state-change">
          <span class="material-symbols-outlined text-[18px]" style="${bookmarkFill}" aria-hidden="true">bookmark</span>
        </button>
      </footer>

      <div class="comments-drawer pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm" hidden>
        <div class="comments-list flex flex-col gap-gutter-xs">${commentsHtml}</div>
        <form class="comment-form flex items-center gap-gutter-sm" data-post-id="${escapeHtml(post.id)}">
          <input type="text" required placeholder="Write a reply..." aria-label="Write a reply" class="flex-1 rounded-full bg-light-surface border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0">
          <button type="submit" class="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change">Reply</button>
        </form>
      </div>
    `;
    return article;
  }

  function bindGlobalPostActions(onStateChange) {
    document.addEventListener('click', async (e) => {
      const followBtn = e.target.closest('.follow-btn');
      if (followBtn) {
        const handle = followBtn.dataset.followHandle;
        const wasFollowing = !!state.following[handle];
        state.following[handle] = !wasFollowing;
        const current = getCurrentUser();
        current.followingCount = Math.max(0, (current.followingCount || 418) + (state.following[handle] ? 1 : -1));
        saveState();
        syncFollowButtons(handle);
        if (onStateChange) onStateChange('follow', { handle, following: state.following[handle] });

        if (USE_API) {
          try {
            const data = await apiRequest(`/api/users/${encodeURIComponent(handle)}/follow`, { method: 'POST' });
            state.following[handle] = data.following;
            current.followingCount = data.followingCount;
            saveState();
            syncFollowButtons(handle);
            if (onStateChange) onStateChange('follow', { handle, following: data.following });
          } catch (_) {
            // Keep optimistic UI if offline
          }
        }
        return;
      }

      const likeBtn = e.target.closest('.like-btn');
      if (likeBtn) {
        const postId = likeBtn.dataset.postId;
        const post = state.posts.find((p) => p.id === postId);
        if (!post) return;
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        saveState();

        const countEl = likeBtn.querySelector('.like-count');
        const iconEl = likeBtn.querySelector('.material-symbols-outlined');
        likeBtn.setAttribute('aria-pressed', post.liked ? 'true' : 'false');
        if (post.liked) {
          likeBtn.classList.add('bg-like-container', 'text-on-like-container');
          likeBtn.classList.remove('text-light-on-surface-variant', 'hover:bg-light-surface-container-low', 'hover:text-like');
          iconEl.classList.add('text-like');
          iconEl.style.fontVariationSettings = "'FILL' 1";
        } else {
          likeBtn.classList.remove('bg-like-container', 'text-on-like-container');
          likeBtn.classList.add('text-light-on-surface-variant', 'hover:bg-light-surface-container-low', 'hover:text-like');
          iconEl.classList.remove('text-like');
          iconEl.style.fontVariationSettings = "'FILL' 0";
        }
        countEl.textContent = String(post.likes);
        if (onStateChange) onStateChange('like', { post });

        if (USE_API) {
          try {
            const data = await apiRequest(`/api/posts/${encodeURIComponent(postId)}/like`, { method: 'POST' });
            if (data && data.post) {
              Object.assign(post, data.post);
              saveState();
            }
          } catch (_) {}
        }
        return;
      }

      const repostBtn = e.target.closest('.repost-btn');
      if (repostBtn) {
        const postId = repostBtn.dataset.postId;
        const post = state.posts.find((p) => p.id === postId);
        if (!post) return;
        post.reposted = !post.reposted;
        post.reposts += post.reposted ? 1 : -1;
        saveState();
        repostBtn.setAttribute('aria-pressed', post.reposted ? 'true' : 'false');
        repostBtn.querySelector('.repost-count').textContent = String(post.reposts);
        if (post.reposted) {
          repostBtn.classList.add('bg-light-surface-container', 'text-light-primary');
          repostBtn.classList.remove('text-light-on-surface-variant');
        } else {
          repostBtn.classList.remove('bg-light-surface-container', 'text-light-primary');
          repostBtn.classList.add('text-light-on-surface-variant');
        }

        if (USE_API) {
          try {
            await apiRequest(`/api/posts/${encodeURIComponent(postId)}/repost`, { method: 'POST' });
          } catch (_) {}
        }
        return;
      }

      const bookmarkBtn = e.target.closest('.bookmark-btn');
      if (bookmarkBtn) {
        const postId = bookmarkBtn.dataset.postId;
        const post = state.posts.find((p) => p.id === postId);
        if (!post) return;
        post.bookmarked = !post.bookmarked;
        saveState();
        bookmarkBtn.setAttribute('aria-pressed', post.bookmarked ? 'true' : 'false');
        const iconEl = bookmarkBtn.querySelector('.material-symbols-outlined');
        if (post.bookmarked) {
          bookmarkBtn.classList.add('text-light-primary', 'bg-light-surface-container-low');
          bookmarkBtn.classList.remove('text-light-on-surface-variant');
          iconEl.style.fontVariationSettings = "'FILL' 1";
        } else {
          bookmarkBtn.classList.remove('text-light-primary', 'bg-light-surface-container-low');
          bookmarkBtn.classList.add('text-light-on-surface-variant');
          iconEl.style.fontVariationSettings = "'FILL' 0";
        }

        if (USE_API) {
          try {
            await apiRequest(`/api/posts/${encodeURIComponent(postId)}/bookmark`, { method: 'POST' });
          } catch (_) {}
        }
        return;
      }

      const commentToggleBtn = e.target.closest('.comment-toggle-btn');
      if (commentToggleBtn) {
        const card = commentToggleBtn.closest('.post-card');
        const drawer = card && card.querySelector('.comments-drawer');
        if (!drawer) return;
        const willShow = drawer.hidden;
        drawer.hidden = !willShow;
        commentToggleBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
        if (willShow) {
          const input = drawer.querySelector('input[type="text"]');
          if (input) input.focus();
        }
      }
    });

    document.addEventListener('submit', async (e) => {
      const commentForm = e.target.closest('.comment-form');
      if (!commentForm) return;
      e.preventDefault();
      const postId = commentForm.dataset.postId;
      const post = state.posts.find((p) => p.id === postId);
      const input = commentForm.querySelector('input[type="text"]');
      const text = input ? input.value.trim() : '';
      if (!post || !text) return;

      const user = getCurrentUser();
      const newComment = {
        id: 'c-' + Date.now(),
        authorHandle: user.handle,
        authorName: user.name,
        authorAvatar: user.avatar,
        timeLabel: 'Just now',
        text
      };
      post.comments = post.comments || [];
      post.comments.push(newComment);
      saveState();

      const card = commentForm.closest('.post-card');
      const list = card.querySelector('.comments-list');
      const countEl = card.querySelector('.comment-count');
      if (list) {
        const item = document.createElement('div');
        item.className = 'flex items-start gap-gutter-sm py-gutter-xs';
        item.innerHTML = `
          <img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}" class="w-7 h-7 rounded-full object-cover border border-light-outline-variant shrink-0">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-gutter-xs">
              <span class="font-title text-body-md font-semibold text-light-on-surface">${escapeHtml(user.name)}</span>
              <span class="font-mono text-mono-sm text-light-on-surface-variant">${escapeHtml(user.handle)} · Just now</span>
            </div>
            <p class="font-body text-body-md text-light-on-surface">${escapeHtml(text)}</p>
          </div>
        `;
        list.appendChild(item);
      }
      if (countEl) countEl.textContent = String(post.comments.length);
      input.value = '';

      if (USE_API) {
        try {
          const data = await apiRequest(`/api/posts/${encodeURIComponent(postId)}/comments`, {
            method: 'POST',
            body: JSON.stringify({ text })
          });
          if (data && data.post) {
            Object.assign(post, data.post);
            saveState();
          }
        } catch (_) {}
      }
    });
  }

  async function createPost({ body, image }) {
    if (USE_API) {
      try {
        const data = await apiRequest('/api/posts', {
          method: 'POST',
          body: JSON.stringify({ body, image })
        });
        if (data && data.post) {
          state.posts.unshift(data.post);
          saveState();
          return data.post;
        }
      } catch (_) {}
    }

    const user = getCurrentUser();
    const post = {
      id: 'post-' + Date.now(),
      authorHandle: user.handle,
      authorName: user.name,
      authorAvatar: user.avatar,
      timeLabel: 'Just now',
      body,
      image: image || '',
      imageAlt: image ? 'Attached photo' : '',
      imageClass: 'h-64',
      likes: 0,
      liked: false,
      reposts: 0,
      reposted: false,
      bookmarked: false,
      comments: []
    };
    state.posts.unshift(post);
    saveState();
    return post;
  }

  async function loginUser(identifier, password, passkey) {
    if (USE_API) {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password, passkey })
      });
      if (data.token) setToken(data.token);
      if (data.user) {
        state.currentHandle = data.user.handle;
        state.users[data.user.handle] = data.user;
        saveState();
        return data.user;
      }
    }

    const clean = String(identifier || '').trim().toLowerCase();
    const matched = Object.values(state.users).find(
      (u) => u.email.toLowerCase() === clean || u.handle.toLowerCase() === clean || u.handle.toLowerCase() === '@' + clean
    );
    if (matched) {
      state.currentHandle = matched.handle;
    } else {
      const handle = clean.startsWith('@') ? clean : '@' + clean.split('@')[0].replace(/[^a-z0-9_]/g, '') || '@guest';
      const name = handle.slice(1).replace(/\b\w/g, (c) => c.toUpperCase());
      state.users[handle] = {
        name,
        handle,
        email: clean.includes('@') ? clean : `${handle.slice(1)}@folio.social`,
        avatar: '../assets/images/avatar-clara.jpg',
        cover: '../assets/images/cover-plaster.svg',
        bio: 'Reader and creator on Folio.',
        location: 'Portland, OR',
        joined: 'Joined December 2026',
        followers: 1,
        followingCount: 1
      };
      state.currentHandle = handle;
    }
    setToken('local_session_' + Date.now());
    saveState();
    return getCurrentUser();
  }

  async function registerUser({ name, handle, email, password }) {
    if (USE_API) {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, handle, email, password })
      });
      if (data.token) setToken(data.token);
      if (data.user) {
        state.currentHandle = data.user.handle;
        state.users[data.user.handle] = data.user;
        saveState();
        return data.user;
      }
    }

    let normalizedHandle = handle.trim();
    if (!normalizedHandle.startsWith('@')) normalizedHandle = '@' + normalizedHandle;
    normalizedHandle = normalizedHandle.toLowerCase().replace(/\s+/g, '');

    state.users[normalizedHandle] = {
      name: name.trim() || 'Folio Member',
      handle: normalizedHandle,
      email: email.trim(),
      avatar: '../assets/images/avatar-clara.jpg',
      cover: '../assets/images/cover-plaster.svg',
      bio: 'New to Folio. Sharing notes, reading picks, and daily observations.',
      location: 'Portland, OR',
      joined: 'Joined December 2026',
      followers: 0,
      followingCount: 1
    };
    state.currentHandle = normalizedHandle;
    setToken('local_session_' + Date.now());
    saveState();
    return getCurrentUser();
  }

  async function updateCurrentProfile({ name, bio, avatar }) {
    const user = getCurrentUser();
    if (typeof name === 'string' && name.trim()) user.name = name.trim();
    if (typeof bio === 'string') user.bio = bio.trim();
    if (typeof avatar === 'string' && avatar) user.avatar = avatar;
    saveState();
    syncRailUser();

    if (USE_API) {
      try {
        const data = await apiRequest('/api/users/me', {
          method: 'PATCH',
          body: JSON.stringify({ name, bio, avatar })
        });
        if (data && data.user) {
          state.users[data.user.handle] = data.user;
          saveState();
          syncRailUser();
          return data.user;
        }
      } catch (_) {}
    }

    return user;
  }

  document.addEventListener('click', (e) => {
    const logoutLink = e.target.closest('[data-logout-link]');
    if (logoutLink) {
      logout();
    }
  });

  globalThis.FolioApp = {
    init,
    isAuthenticated,
    requireAuth,
    logout,
    getState: () => state,
    saveState,
    getCurrentUser,
    getUser,
    isFollowing,
    syncRailUser,
    syncFollowButtons,
    renderPostCard,
    bindGlobalPostActions,
    createPost,
    loginUser,
    registerUser,
    updateCurrentProfile,
    escapeHtml
  };
})();
