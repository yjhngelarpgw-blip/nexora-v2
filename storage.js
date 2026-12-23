// Semua baca/tulis LocalStorage lewat file ini.
const KEYS = { users: 'nexora_users', session: 'nexora_session' };

function readJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (raw === null) return fallback;
  try {
    const data = JSON.parse(raw);
    // Bentuk data harus sama dengan bentuk cadangannya (array atau objek).
    if (data !== null && Array.isArray(data) === Array.isArray(fallback)) return data;
  } catch (e) { /* JSON rusak, ditangani di bawah */ }
  localStorage.setItem(key + '_rusak', raw); // simpan salinan agar tidak hilang tertimpa
  return fallback;
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function removeKey(key) {
  localStorage.removeItem(key);
}

// Data per pengguna, dipakai Tasks, Notes, Calendar, dan Finance nanti.
function userDataKey(collection) {
  const user = getCurrentUser();
  if (!user) throw new Error('Belum login.');
  return 'nexora_data_' + user.id + '_' + collection;
}
function getUserData(collection) {
  return readJSON(userDataKey(collection), []);
}
function saveUserData(collection, items) {
  writeJSON(userDataKey(collection), items);
}
function deleteUserData(collection) {
  removeKey(userDataKey(collection));
}
