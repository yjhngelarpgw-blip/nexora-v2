// Navigasi dashboard: bagian yang tampil mengikuti alamat, misalnya index.html#tasks
const views = document.querySelectorAll('[data-view]');
const sidebar = document.getElementById('sidebar');
const menuButton = document.getElementById('menu-button');
const backdrop = document.getElementById('backdrop');

function setMenu(open) {
  sidebar.classList.toggle('is-open', open);
  backdrop.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
}

function showView() {
  const wanted = location.hash.slice(1);
  if (wanted === 'main') return; // tautan "Lewati ke konten"
  const names = Array.from(views, (view) => view.dataset.view);
  const name = names.includes(wanted) ? wanted : 'dashboard';

  views.forEach((view) => { view.hidden = view.dataset.view !== name; });
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === name) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const title = name[0].toUpperCase() + name.slice(1);
  document.getElementById('page-title').textContent = title;
  document.title = title + ' · NEXORA';
  setMenu(false);
}

const hour = new Date().getHours();
document.getElementById('greeting').textContent =
  hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';

menuButton.addEventListener('click', () => setMenu(!sidebar.classList.contains('is-open')));
backdrop.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
    setMenu(false);
    menuButton.focus();
  }
});
window.addEventListener('hashchange', showView);
showView();
if (window.lucide) lucide.createIcons();
