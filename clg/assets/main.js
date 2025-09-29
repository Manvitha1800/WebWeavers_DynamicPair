// Navigation toggle
const navToggle = document.getElementById('navToggle');
const navList = document.getElementById('navList');
if (navToggle && navList) {
  navToggle.addEventListener('click', () => {
    navList.classList.toggle('open');
  });
}

// Year footer
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Reveal on scroll
const revealEls = Array.from(document.querySelectorAll('.reveal'));
const io = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      // Stagger via CSS var based on element index
      const idx = revealEls.indexOf(entry.target);
      entry.target.style.transitionDelay = `${Math.min(idx * 80, 400)}ms`;
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  }
}, { threshold: 0.12 });
revealEls.forEach(el => io.observe(el));

// Add subtle float to cards on homepage
document.querySelectorAll('.grid .card').forEach((card, i) => {
  if (i < 3) {
    card.classList.add('float');
    card.style.animationDelay = `${i * 0.6}s`;
  }
});

// Hero parallax effect
const heroBg = document.querySelector('.hero-bg');
if (heroBg) {
  window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 10; // -5..5
    const y = (e.clientY / window.innerHeight - 0.5) * 10; // -5..5
    heroBg.style.transform = `translate(${x}px, ${y}px)`;
  });
}

// Simple auth state in localStorage
const AUTH_KEY = 'ieee_member';
function getSession() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch { return null; }
}
function setSession(session) {
  if (session) localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  else localStorage.removeItem(AUTH_KEY);
}

// Mock members list (replace with real backend later)
const MOCK_MEMBERS = [
  { id: 'IEEE123', email: 'alice@example.com', name: 'Alice' },
  { id: 'IEEE456', email: 'bob@example.com', name: 'Bob' },
  { id: 'IEEE789', email: 'carol@example.com', name: 'Carol' },
];

function handleAuthLinks() {
  const loginLink = document.getElementById('loginLink');
  const membersLink = document.getElementById('membersLink');
  const logoutLink = document.getElementById('logoutLink');
  const officerLink = document.getElementById('officerLink');
  const session = getSession();
  if (loginLink && membersLink) {
    if (session) {
      loginLink.classList.add('hidden');
      membersLink.classList.remove('hidden');
      if (logoutLink) logoutLink.classList.remove('hidden');
      if (officerLink) {
        if (session.role === 'officer') officerLink.classList.remove('hidden');
        else officerLink.classList.add('hidden');
      }
    } else {
      loginLink.classList.remove('hidden');
      membersLink.classList.add('hidden');
      if (logoutLink) logoutLink.classList.add('hidden');
      if (officerLink) officerLink.classList.add('hidden');
    }
  }
}
handleAuthLinks();

// Login page behavior
function attemptLogin() {
  const id = /** @type {HTMLInputElement} */(document.getElementById('memberId'))?.value.trim();
  const emailRaw = /** @type {HTMLInputElement} */(document.getElementById('memberEmail'))?.value.trim();
  const email = (emailRaw || '').toLowerCase();
  const isOfficer = /** @type {HTMLInputElement} */(document.getElementById('isOfficer'))?.checked || false;
  const status = document.getElementById('loginStatus');
  if (!id || !email) {
    if (status) { status.textContent = 'Please enter both ID and email.'; status.className = 'status err'; }
    return false;
  }
  const found = MOCK_MEMBERS.find(m => m.id.toLowerCase() === id.toLowerCase() && m.email === email);
  if (found) {
    setSession({ id: found.id, email: found.email, name: found.name, ts: Date.now(), role: isOfficer ? 'officer' : 'member' });
    if (status) { status.textContent = 'Login successful. Redirecting…'; status.className = 'status ok'; }
    const target = isOfficer ? 'officer.html' : 'members.html';
    setTimeout(() => { window.location.href = target; }, 600);
    return true;
  }
  // Demo mode fallback
  const nameGuess = email.includes('@') ? email.split('@')[0] : 'Member';
  const name = nameGuess.charAt(0).toUpperCase() + nameGuess.slice(1);
  setSession({ id, email, name, ts: Date.now(), demo: true, role: isOfficer ? 'officer' : 'member' });
  if (status) { status.textContent = 'Demo login successful. Redirecting…'; status.className = 'status ok'; }
  const target = isOfficer ? 'officer.html' : 'members.html';
  setTimeout(() => { window.location.href = target; }, 600);
  return true;
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => { e.preventDefault(); attemptLogin(); });
}
const loginBtn = document.getElementById('loginBtn');
if (loginBtn) {
  loginBtn.addEventListener('click', (e) => { e.preventDefault(); attemptLogin(); });
}

// Members page behavior
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  const session = getSession();
  const greet = document.getElementById('memberGreet');
  if (!session) {
    window.location.href = 'login.html';
  } else {
    if (greet) greet.textContent = `Welcome, ${session.name}!`;
  }
  logoutBtn.addEventListener('click', () => {
    setSession(null);
    window.location.href = 'index.html';
  });
}

// Global navbar logout link
const logoutLink = document.getElementById('logoutLink');
if (logoutLink) {
  logoutLink.addEventListener('click', (e) => {
    e.preventDefault();
    setSession(null);
    window.location.href = 'index.html';
  });
}

// Officer page behavior
const officerGuard = document.getElementById('officerGuard');
if (officerGuard) {
  const session = getSession();
  if (!session || session.role !== 'officer') {
    window.location.href = 'login.html';
  }
}

// Event storage helpers
const EVENTS_KEY = 'ieee_events';
function loadEvents() {
  try { return JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]'); } catch { return []; }
}
function saveEvents(events) {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}

// Officer form logic
const eventForm = document.getElementById('eventForm');
if (eventForm) {
  const thumbs = document.getElementById('photoThumbs');
  const fileInput = document.getElementById('evPhotos');
  const status = document.getElementById('eventStatus');
  const list = document.getElementById('eventsList');

  function renderEvents() {
    if (!list) return;
    const events = loadEvents();
    list.innerHTML = '';
    events.forEach((ev, idx) => {
      const item = document.createElement('article');
      item.className = 'card';
      const date = new Date(ev.date).toLocaleDateString();
      item.innerHTML = `<h3>${ev.title}</h3>
        <p class="muted">${date} • ${ev.venue}</p>
        <div class="thumbs">${(ev.photos||[]).map(src => `<img src="${src}" alt="Event photo">`).join('')}</div>
        <div style="margin-top:8px; display:flex; gap:8px;">
          <button class="btn danger" data-del="${idx}">Delete</button>
        </div>`;
      list.appendChild(item);
    });
    // bind delete
    list.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const i = Number(btn.getAttribute('data-del'));
        const events = loadEvents();
        events.splice(i, 1);
        saveEvents(events);
        renderEvents();
      });
    });
  }

  renderEvents();

  if (fileInput && thumbs) {
    fileInput.addEventListener('change', () => {
      thumbs.innerHTML = '';
      const files = Array.from(fileInput.files || []);
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = document.createElement('img');
          img.src = String(reader.result);
          thumbs.appendChild(img);
        };
        reader.readAsDataURL(file);
      });
    });
  }

  eventForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = /** @type {HTMLInputElement} */(document.getElementById('evTitle')).value.trim();
    const date = /** @type {HTMLInputElement} */(document.getElementById('evDate')).value;
    const venue = /** @type {HTMLInputElement} */(document.getElementById('evVenue')).value.trim();
    const files = Array.from((/** @type {HTMLInputElement} */(document.getElementById('evPhotos')).files) || []);
    if (!title || !date || !venue) {
      if (status) { status.textContent = 'Please fill all required fields.'; status.className = 'status err'; }
      return;
    }
    // Convert images to base64 for storage (demo-only)
    const readers = files.map(file => new Promise(resolve => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.readAsDataURL(file);
    }));
    Promise.all(readers).then((photos) => {
      const events = loadEvents();
      events.unshift({ title, date, venue, photos });
      saveEvents(events);
      if (status) { status.textContent = 'Event saved.'; status.className = 'status ok'; }
      eventForm.reset();
      if (thumbs) thumbs.innerHTML = '';
      renderEvents();
    });
  });
}

// Public events render (for Events page and Home section)
function renderPublicEvents(targetId, limit) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const events = loadEvents();
  const slice = typeof limit === 'number' ? events.slice(0, limit) : events;
  target.innerHTML = '';
  slice.forEach((ev) => {
    const item = document.createElement('article');
    item.className = 'card reveal';
    const date = new Date(ev.date).toLocaleDateString();
    item.innerHTML = `<h3>${ev.title}</h3>
      <p class="muted">${date} • ${ev.venue}</p>
      <div class="thumbs">${(ev.photos||[]).slice(0,3).map(src => `<img src="${src}" alt="Event photo">`).join('')}</div>`;
    target.appendChild(item);
  });
}

// Auto-render on pages that have the target container
renderPublicEvents('publicEvents');
renderPublicEvents('latestEvents', 3);
renderPublicEvents('memberEvents', 6);

// Re-render events across tabs/windows when storage changes
window.addEventListener('storage', (e) => {
  if (e.key === 'ieee_events') {
    renderPublicEvents('publicEvents');
    renderPublicEvents('latestEvents', 3);
    renderPublicEvents('memberEvents', 6);
  }
});

// Also refresh on focus in case storage event didn’t fire (same-tab flow)
window.addEventListener('focus', () => {
  renderPublicEvents('publicEvents');
  renderPublicEvents('latestEvents', 3);
  renderPublicEvents('memberEvents', 6);
});

// Periodic refresh for Members page (helps when opened via file://)
if (document.getElementById('memberEvents')) {
  setInterval(() => renderPublicEvents('memberEvents', 6), 3000);
}

// Warn when using file:// since browsers isolate storage per file
function showFileWarningIfNeeded(context) {
  if (location.protocol === 'file:') {
    const container = document.querySelector('main .container') || document.querySelector('main');
    if (!container) return;
    const note = document.createElement('div');
    note.className = 'card reveal';
    note.style.margin = '14px 0';
    note.innerHTML = `<strong>Note:</strong> Your browser opened this page using <code>file://</code>. Saved events may not appear on other pages because storage is isolated per file. Use a local server (e.g., VS Code Live Server) so officer uploads show for members.`;
    container.prepend(note);
  }
}

if (document.getElementById('officerGuard')) showFileWarningIfNeeded('officer');
if (document.getElementById('memberEvents')) showFileWarningIfNeeded('members');

