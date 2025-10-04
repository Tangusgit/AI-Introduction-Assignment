/* Tangus Academy - client-only prototype
   Stores minimal data in localStorage:
     - ta_username
     - ta_completedCourses (array of course ids)
     - ta_theme ('dark'|'light')
*/

/* ---------- Data (courses) ---------- */
const courses = [
  {
    id: 1,
    title: "Bug Bounty Fundamentals",
    description: "Learn ethical vulnerability discovery, reporting, and responsible disclosure workflows.",
    image: "images/bugbounty.jpg"
  },
  {
    id: 2,
    title: "AI for Hackers",
    description: "Explore how AI models and data can be used in red-team workflows and automation.",
    image: "images/aihacking.jpg"
  },
  {
    id: 3,
    title: "Python for Hackers",
    description: "Build scripts, scanners, and exploit helpers using Python — practical hands-on labs.",
    image: "images/pythonhack.jpg"
  }
];

/* ---------- Utilities ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* ---------- Theme handling ---------- */
function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.classList.add('light');
    document.body.classList.add('light');
    document.documentElement.style.setProperty('--primary', '#0ea5e9');
    if ($('#theme-toggle')) $('#theme-toggle').textContent = '☀️';
  } else {
    document.documentElement.classList.remove('light');
    document.body.classList.remove('light');
    if ($('#theme-toggle')) $('#theme-toggle').textContent = '🌙';
  }
  localStorage.setItem('ta_theme', theme);
}

/* ---------- On index.html load ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.classList.contains('centered')) return; // skip on signup page

  // init theme
  const savedTheme = localStorage.getItem('ta_theme') || 'dark';
  applyTheme(savedTheme);

  // theme toggle
  const tbtn = document.getElementById('theme-toggle');
  if (tbtn) {
    tbtn.addEventListener('click', () => {
      const next = (localStorage.getItem('ta_theme') === 'light') ? 'dark' : 'light';
      applyTheme(next);
    });
  }

  // Load username
  const username = localStorage.getItem('ta_username');
  const greetingEl = document.getElementById('greeting');
  if (!username) {
    // redirect to signup if no username
    greetingEl.innerHTML = `<a href="signup.html" class="muted">Sign up</a>`;
  } else {
    greetingEl.textContent = `Welcome back, ${username} 👋`;
    document.getElementById('profile-username').textContent = username;
  }

  // Sign out button
  const signout = document.getElementById('signout-btn');
  signout && signout.addEventListener('click', () => {
    localStorage.removeItem('ta_username');
    window.location.href = 'signup.html';
  });

  // Load completed courses array
  window.completedCourses = JSON.parse(localStorage.getItem('ta_completedCourses') || '[]');

  renderCourses();
  updateProgress();

  // Modal wiring
  setupModal();

  // Motivational quotes
  setupQuotes();
});

/* ---------- Render courses ---------- */
function renderCourses() {
  const list = document.getElementById('course-list');
  if (!list) return;
  list.innerHTML = '';

  courses.forEach(c => {
    const card = document.createElement('div');
    card.className = 'course-card';
    if (window.completedCourses.includes(c.id)) card.classList.add('completed');

    card.innerHTML = `
      <img class="course-thumb" src="${c.image}" alt="${c.title} thumbnail" />
      <div style="flex:1" class="course-meta">
        <h4>${c.title}</h4>
        <p>${c.description}</p>
        <div class="course-actions">
          <button data-id="${c.id}" class="btn-details">View</button>
          <button data-id="${c.id}" class="btn-complete muted">${window.completedCourses.includes(c.id) ? 'Completed' : 'Complete'}</button>
        </div>
      </div>
    `;

    list.appendChild(card);
  });

  // attach handlers
  $$('.btn-details').forEach(btn => btn.addEventListener('click', (e) => openCourseModal(+e.target.dataset.id)));
  $$('.btn-complete').forEach(btn => btn.addEventListener('click', (e) => {
    const id = +e.target.dataset.id;
    markCompleted(id);
  }));
}

/* ---------- Progress ---------- */
function updateProgress() {
  const total = courses.length;
  const done = window.completedCourses.length;
  const percent = Math.round((done / total) * 100);

  const t = document.getElementById('progress-text');
  const p = document.getElementById('progress-percent');
  const fill = document.getElementById('progress-fill');

  if (t) t.textContent = `${done} / ${total} courses completed`;
  if (p) p.textContent = `${percent}%`;
  if (fill) fill.style.width = `${percent}%`;
}

/* ---------- Modal ---------- */
function setupModal() {
  const modal = document.getElementById('course-modal');
  const close = document.getElementById('modal-close');
  close && close.addEventListener('click', () => closeModal());
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') closeModal();
  });
  modal && modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const completeBtn = document.getElementById('complete-btn');
  completeBtn && completeBtn.addEventListener('click', () => {
    const id = +completeBtn.dataset.id;
    if (id) {
      markCompleted(id);
      closeModal();
    }
  });
}

function openCourseModal(id) {
  const c = courses.find(x => x.id === id);
  if (!c) return;
  const modal = document.getElementById('course-modal');
  document.getElementById('modal-title').textContent = c.title;
  document.getElementById('modal-description').textContent = c.description;
  document.getElementById('modal-image').src = c.image;
  document.getElementById('complete-btn').dataset.id = c.id;
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  const modal = document.getElementById('course-modal');
  modal.setAttribute('aria-hidden', 'true');
}

/* ---------- Mark completed ---------- */
function markCompleted(id) {
  if (!window.completedCourses.includes(id)) {
    window.completedCourses.push(id);
    localStorage.setItem('ta_completedCourses', JSON.stringify(window.completedCourses));
    renderCourses();
    updateProgress();
    // show lightweight recommendation (subtle)
    setTimeout(() => {
      const suggestions = courses.filter(c => !window.completedCourses.includes(c.id));
      if (suggestions.length) {
        const pick = suggestions[Math.floor(Math.random() * suggestions.length)];
        const msg = `Nice! Up next: ${pick.title}`;
        // small non-blocking toast using alert fallback
        try {
          showToast(msg);
        } catch {
          alert(msg);
        }
      }
    }, 350);
  } else {
    // already completed
    showToast('Already marked as completed.');
  }
}

/* ---------- Simple toast (DOM) ---------- */
function showToast(text) {
  let t = document.getElementById('_ta_toast');
  if (!t) {
    t = document.createElement('div');
    t.id = '_ta_toast';
    Object.assign(t.style, {
      position: 'fixed', right: '20px', bottom: '20px', padding: '10px 14px',
      background: 'linear-gradient(90deg,var(--primary),var(--accent))',
      color: '#fff', borderRadius: '10px', boxShadow: '0 8px 20px rgba(0,0,0,0.4)', zIndex: 9999
    });
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.style.opacity = '1';
  setTimeout(() => { if (t) t.style.opacity = '0'; }, 2500);
}

/* ---------- Motivational quotes ---------- */
const QUOTES = [
  "Keep hacking your limits.",
  "Small exploits lead to big learnings.",
  "Curiosity-oriented, impact-driven.",
  "Code confidently. Fail quickly. Learn faster.",
  "Bugs are just lessons waiting to be found.",
  "Automate the boring, attack the interesting."
];

function setupQuotes() {
  const quoteEl = document.getElementById('motivation');
  const btn = document.getElementById('new-quote');
  function setQuote(q) {
    if (quoteEl) quoteEl.textContent = `“${q}”`;
  }
  // pick initial
  const idx = Math.floor(Math.random() * QUOTES.length);
  setQuote(QUOTES[idx]);

  btn && btn.addEventListener('click', () => {
    let i = Math.floor(Math.random() * QUOTES.length);
    setQuote(QUOTES[i]);
  });
}
