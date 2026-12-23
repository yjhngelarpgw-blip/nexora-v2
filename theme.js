// Dimuat di <head> agar tema terpasang sebelum halaman tampil (tidak berkedip).
(function () {
  const KEY = 'nexora_theme';
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* penyimpanan diblokir */ }
  if (saved !== 'light' && saved !== 'dark') {
    saved = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = saved;

  // Satu listener untuk semua tombol ganti tema.
  document.addEventListener('click', function (event) {
    if (!event.target.closest('[data-theme-toggle]')) return;
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch (e) { /* tema tetap berubah */ }
  });
})();
