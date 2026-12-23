// Milestone 1: hanya validasi isian. Tidak ada data akun yang disimpan.
const form = document.getElementById('auth-form');
const statusBox = document.getElementById('form-status');

function errorFor(input) {
  const value = input.type === 'password' ? input.value : input.value.trim();
  if (!value) return 'Wajib diisi.';
  if (input.type === 'email' && !input.validity.valid) return 'Format email belum benar.';
  if (input.minLength > 0 && value.length < input.minLength) return 'Minimal ' + input.minLength + ' karakter.';
  if (input.id === 'confirm' && value !== form.elements.password.value) return 'Password tidak sama.';
  return '';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  let firstInvalid = null;
  form.querySelectorAll('input').forEach((input) => {
    const message = errorFor(input);
    document.getElementById(input.id + '-error').textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
    if (message && !firstInvalid) firstInvalid = input;
  });
  if (firstInvalid) firstInvalid.focus();
  statusBox.textContent = firstInvalid ? '' : 'Isian valid. Pembuatan akun dan login dikerjakan di Milestone 2.';
});
form.addEventListener('input', () => { statusBox.textContent = ''; });
if (window.lucide) lucide.createIcons();
