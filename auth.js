// Educational browser-only authentication. Local storage and the session can be edited by the user.
const USERS_KEY = 'accessStudio.users.v1';
const SESSION_KEY = 'accessStudio.session.v1';
const ITERATIONS = 210000;
const page = document.body.dataset.page;

function readUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  if (!raw) return [];
  const users = JSON.parse(raw);
  if (!Array.isArray(users)) throw new Error('Account storage is invalid.');
  return users;
}
function toHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}
function fromHex(hex) {
  return Uint8Array.from(hex.match(/.{2}/g) || [], pair => parseInt(pair, 16));
}
async function derivePassword(password, salt) {
  if (!globalThis.crypto?.subtle) throw new Error('Open this app on localhost or HTTPS to use secure password hashing.');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: fromHex(salt), iterations: ITERATIONS, hash: 'SHA-256'
  }, key, 256);
  return toHex(new Uint8Array(bits));
}
function normalize(value) { return value.trim().toLowerCase(); }
function showMessage(text, success = false) {
  const message = document.querySelector('#message');
  message.textContent = text;
  message.classList.toggle('success', success);
}
function getSessionUser() {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    if (!session || typeof session.id !== 'string') return null;
    return readUsers().find(user => user.id === session.id) || null;
  } catch { return null; }
}
if (page === 'dashboard') {
  function checkDashboard() {
    const user = getSessionUser();
    if (!user) { location.replace('index.html'); return; }
    document.querySelector('#welcome').textContent = 'Welcome, ' + user.username;
    document.querySelector('#account-email').textContent = user.email;
    document.querySelector('#dashboard').hidden = false;
  }
  checkDashboard();
  window.addEventListener('pageshow', checkDashboard);
  document.querySelector('#logout').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
    location.replace('index.html');
  });
} else {
  const form = document.querySelector('#auth-form');
  if (page === 'login' && new URLSearchParams(location.search).has('registered')) {
    showMessage('Account created. You can now log in.', true);
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    showMessage('');
    const submit = form.querySelector('button[type="submit"]');
    const password = form.elements.password.value;
    submit.disabled = true;
    try {
      if (page === 'register') {
        const username = form.elements.username.value.trim();
        const email = normalize(form.elements.email.value);
        if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) throw new Error('Use 3–32 letters, numbers or underscores for your username.');
        if (!email || !form.elements.email.validity.valid) throw new Error('Enter a valid email address.');
        if (password.length < 8 || !/[0-9]/.test(password)) throw new Error('Use at least 8 characters and one number.');
        const duplicate = users => users.some(user => normalize(user.username) === normalize(username) || normalize(user.email) === email);
        if (duplicate(readUsers())) throw new Error('That username or email is already registered.');
        const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
        const hash = await derivePassword(password, salt);
        const users = readUsers();
        if (duplicate(users)) throw new Error('That username or email is already registered.');
        users.push({ id: toHex(crypto.getRandomValues(new Uint8Array(16))), username, email, salt, hash });
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        location.assign('index.html?registered=1');
      } else {
        const identity = normalize(form.elements.identity.value);
        if (!identity || !password) throw new Error('Enter your username or email and password.');
        const user = readUsers().find(item => normalize(item.username) === identity || normalize(item.email) === identity);
        const hash = user ? await derivePassword(password, user.salt) : null;
        if (!user || hash !== user.hash) throw new Error('Invalid username/email or password.');
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id }));
        location.assign('dashboard.html');
      }
    } catch (error) {
      showMessage(error.message || 'Unable to access browser storage.');
    } finally {
      submit.disabled = false;
    }
  });
}
