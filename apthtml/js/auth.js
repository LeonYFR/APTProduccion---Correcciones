// ──────────────────────────────────────────────────────────
// AUTH.JS
// Persistencia de usuarios y control de sesión.
// ──────────────────────────────────────────────────────────

const AUTH_USERS_KEY = 'apt_users';
const AUTH_SESSION_KEY = 'apt_session';

// ── ALMACENAMIENTO DE USUARIOS ───────────────────────────
function getStoredUsers() {
  const raw = localStorage.getItem(AUTH_USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveStoredUsers(users) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

// ── SESIÓN ACTIVA ────────────────────────────────────────
function getCurrentSession() {
  return localStorage.getItem(AUTH_SESSION_KEY);
}

function setCurrentSession(email) {
  localStorage.setItem(AUTH_SESSION_KEY, email);
}

function clearSession() {
  localStorage.removeItem(AUTH_SESSION_KEY);
}

function isAuthenticated() {
  return Boolean(getCurrentSession());
}

function getCurrentUser() {
  const userEmail = getCurrentSession();
  if (!userEmail) return null;
  return getStoredUsers().find(u => u.email === userEmail) || null;
}

// ── AUTENTICACIÓN ────────────────────────────────────────
function hashPassword(password) {
  return btoa(unescape(encodeURIComponent(password)));
}

function ensureDefaultUser() {
  const users = getStoredUsers();
  if (users.length === 0) {
    users.push({
      name: 'Administrador APT',
      email: 'admin@apt.com',
      password: hashPassword('apt1234')
    });
    saveStoredUsers(users);
  }
}

function loginUser(email, password) {
  const users = getStoredUsers();
  const hashed = hashPassword(password);
  const user = users.find(u => u.email === email && u.password === hashed);
  if (!user) return false;
  setCurrentSession(email);
  return true;
}

function registerUser(data) {
  const users = getStoredUsers();
  if (users.some(u => u.email === data.email)) {
    return { success: false, message: 'Ya existe un usuario con ese correo.' };
  }
  const newUser = {
    name: data.name,
    email: data.email,
    password: hashPassword(data.password)
  };
  users.push(newUser);
  saveStoredUsers(users);
  setCurrentSession(data.email);
  return { success: true };
}

// ── GUARDAS DE NAVEGACIÓN ────────────────────────────────
function requireAuth() {
  const href = window.location.href;
  const openPages = ['login.html', 'register.html', 'forgot.html'];
  const isOpenPage = openPages.some(page => href.includes(page));
  if (!isAuthenticated() && !isOpenPage) {
    window.location.href = 'login.html';
  }
}

function redirectIfAuthenticated() {
  const href = window.location.href;
  if (isAuthenticated() && (href.includes('login.html') || href.includes('register.html') || href.includes('forgot.html'))) {
    window.location.href = 'index.html';
  }
}

function logout() {
  clearSession();
  window.location.href = 'login.html';
}

window.addEventListener('DOMContentLoaded', () => {
  ensureDefaultUser();
  if (window.location.href.includes('login.html') || window.location.href.includes('register.html')) {
    redirectIfAuthenticated();
  } else {
    requireAuth();
  }
});
