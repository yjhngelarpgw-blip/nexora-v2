// Autentikasi lokal untuk prototipe. BUKAN sistem keamanan produksi.
const ITERATIONS = 600000; // makin besar, makin lambat menebak password
const LOGIN_ERROR = 'Email atau password salah.';

const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex) => Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16));
const normalizeEmail = (email) => email.trim().toLowerCase();
const getUsers = () => readJSON(KEYS.users, []);

async function hashPassword(password, salt = toHex(crypto.getRandomValues(new Uint8Array(16)))) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(salt), iterations: ITERATIONS }, material, 256);
  return { salt, hash: toHex(new Uint8Array(bits)) };
}

async function verifyPassword(password, salt, hash) {
  return (await hashPassword(password, salt)).hash === hash;
}

async function registerUser({ name, email, password }) {
  const cleanEmail = normalizeEmail(email);
  const exists = () => getUsers().some((user) => user.email === cleanEmail);
  if (exists()) throw new Error('Email sudah terdaftar.');
  const { salt, hash } = await hashPassword(password);
  if (exists()) throw new Error('Email sudah terdaftar.'); // cek lagi: mungkin didaftarkan di tab lain
  const user = { id: crypto.randomUUID(), name: name.trim(), email: cleanEmail, salt, hash, createdAt: new Date().toISOString() };
  writeJSON(KEYS.users, [...getUsers(), user]);
}

async function loginUser(email, password) {
  const user = getUsers().find((item) => item.email === normalizeEmail(email));
  if (!user) {
    await hashPassword(password); // lama proses dibuat mirip dengan password salah
    throw new Error(LOGIN_ERROR);
  }
  if (!(await verifyPassword(password, user.salt, user.hash))) throw new Error(LOGIN_ERROR);
  writeJSON(KEYS.session, { userId: user.id });
}

function getCurrentUser() {
  const { userId } = readJSON(KEYS.session, {});
  const user = getUsers().find((item) => item.id === userId);
  return user ? { id: user.id, name: user.name, email: user.email } : null;
}

const isAuthenticated = () => getCurrentUser() !== null;

function logoutUser() {
  removeKey(KEYS.session); // akun dan data pengguna tetap ada
  location.replace('login.html');
}

// Penjaga halaman: <html data-page="private"> wajib login, "guest" hanya untuk yang belum.
function guardPage() {
  const page = document.documentElement.dataset.page;
  if (page === 'private' && !isAuthenticated()) location.replace('login.html');
  if (page === 'guest' && isAuthenticated()) location.replace('index.html');
}
guardPage();
window.addEventListener('pageshow', guardPage); // tombol Back
window.addEventListener('storage', (event) => {
  if (event.key === KEYS.session || event.key === null) location.reload(); // login/logout di tab lain
});

function errorFor(input, form) {
  const value = input.value;
  if (!value.trim()) return 'Wajib diisi.';
  if (input.type === 'email' && !/^\S+@\S+\.\S+$/.test(value.trim())) return 'Format email belum benar.';
  if (input.minLength > 0 && value.length < input.minLength) return 'Minimal ' + input.minLength + ' karakter.';
  if (input.id === 'confirm' && value !== form.elements.password.value) return 'Password tidak sama.';
  return '';
}

function setupForm() {
  const form = document.getElementById('auth-form');
  if (!form) return;
  const statusBox = document.getElementById('form-status');
  const button = form.querySelector('[type="submit"]');
  const label = button.textContent;
  if (location.hash === '#terdaftar') statusBox.textContent = 'Akun berhasil dibuat. Silakan masuk.';

  form.addEventListener('input', () => { statusBox.textContent = ''; });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let firstInvalid = null;
    form.querySelectorAll('input').forEach((input) => {
      const message = errorFor(input, form);
      document.getElementById(input.id + '-error').textContent = message;
      input.setAttribute('aria-invalid', String(Boolean(message)));
      if (message && !firstInvalid) firstInvalid = input;
    });
    statusBox.textContent = '';
    if (firstInvalid) return firstInvalid.focus();

    if (!window.crypto?.subtle) {
      statusBox.textContent = 'Browser tidak mendukung enkripsi di alamat ini. Gunakan HTTPS atau buka file secara lokal.';
      return;
    }
    button.disabled = true;
    button.textContent = 'Memproses…';
    const data = Object.fromEntries(new FormData(form));
    try {
      if (data.confirm !== undefined) {
        await registerUser(data);
        location.href = 'login.html#terdaftar';
      } else {
        await loginUser(data.email, data.password);
        location.replace('index.html');
      }
    } catch (error) {
      statusBox.textContent = error.name === 'Error' ? error.message : 'Data gagal disimpan. Periksa izin atau ruang penyimpanan browser.';
      button.disabled = false;
      button.textContent = label;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupForm();
  const user = getCurrentUser();
  const account = document.getElementById('account-info');
  if (user && account) account.textContent = user.name + ' (' + user.email + ')';
  document.getElementById('logout-button')?.addEventListener('click', logoutUser);
  if (window.lucide) lucide.createIcons();
});
