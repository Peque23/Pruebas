const publicApp = document.querySelector('#publicApp');
const dashboardApp = document.querySelector('#dashboardApp');
const loginDialog = document.querySelector('#loginDialog');
const loginForm = document.querySelector('#loginForm');
const loginStatus = document.querySelector('#loginStatus');
const toast = document.querySelector('#toast');

const roleConfig = {
  student: { icon: '⌂', links: ['Resumen', 'Calificaciones', 'Tareas', 'Mi horario'] },
  teacher: { icon: '⌂', links: ['Resumen', 'Mis cursos', 'Calificaciones', 'Asistencias', 'Asignar tarea', 'Horarios'] },
  parent: { icon: '⌂', links: ['Resumen', 'Mis hijos', 'Calificaciones', 'Asistencias', 'Tareas', 'Pagos', 'Comunicados'] },
  admin: { icon: '⌂', links: ['Resumen', 'Usuarios', 'Calificaciones', 'Asistencias', 'Pagos', 'Comunicados', 'Reportes'] }
};

const iconMap = { chart: '◒', check: '✓', book: '▤', users: '♧', card: '▱', inbox: '⌁' };
const escapeHTML = (value) => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 3200);
}

function openLogin() {
  if (typeof loginDialog.showModal === 'function') loginDialog.showModal();
  else loginDialog.setAttribute('open', '');
  window.setTimeout(() => document.querySelector('#username')?.focus(), 80);
}

function closeLogin() {
  if (loginDialog.open) loginDialog.close();
  loginStatus.textContent = '';
}

document.querySelectorAll('[data-open-login]').forEach((button) => button.addEventListener('click', openLogin));
document.querySelectorAll('[data-close-login]').forEach((button) => button.addEventListener('click', closeLogin));
loginDialog.addEventListener('click', (event) => { if (event.target === loginDialog) closeLogin(); });

document.querySelector('#togglePassword').addEventListener('click', () => {
  const password = document.querySelector('#password');
  const visible = password.type === 'text';
  password.type = visible ? 'password' : 'text';
  document.querySelector('#togglePassword').setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
});

document.querySelectorAll('[data-demo-user]').forEach((button) => button.addEventListener('click', () => {
  document.querySelector('#username').value = button.dataset.demoUser;
  document.querySelector('#password').value = 'Aula2026!';
  loginStatus.textContent = '';
  loginForm.requestSubmit();
}));

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = loginForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = 'Verificando…';
  loginStatus.textContent = '';
  try {
    const body = Object.fromEntries(new FormData(loginForm));
    const response = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'No pudimos iniciar sesión.');
    closeLogin();
    showDashboard(data.user);
  } catch (error) {
    loginStatus.textContent = error.message;
  } finally {
    submit.disabled = false;
    submit.innerHTML = 'Entrar al portal <span aria-hidden="true">↗</span>';
  }
});

async function getDashboard() {
  const response = await fetch('/api/dashboard');
  if (!response.ok) throw new Error('Sesión no disponible');
  return response.json();
}

async function showDashboard(user) {
  publicApp.classList.add('hidden');
  dashboardApp.classList.remove('hidden');
  document.title = `${user.roleLabel} · Portal escolar`;
  try {
    const data = await getDashboard();
    renderDashboard(data);
  } catch {
    showToast('No pudimos cargar tu espacio. Inténtalo de nuevo.');
    await logout();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderDashboard(data) {
  const { user } = data;
  document.querySelector('#profileAvatar').textContent = user.initials;
  document.querySelector('#profileName').textContent = user.name;
  document.querySelector('#profileRole').textContent = `${user.roleLabel} · ${user.grade}`;
  document.querySelector('#dashboardTitle').textContent = `Buenos días, ${user.name.split(' ')[0]}.`;
  document.querySelector('#dashboardGreeting').textContent = data.greeting;
  document.querySelector('#dashboardSubline').textContent = user.grade;
  const date = new Intl.DateTimeFormat('es-VE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  document.querySelector('#dashboardDate').textContent = date;

  const config = roleConfig[user.role] || roleConfig.student;
  document.querySelector('#sidebarNav').innerHTML = config.links.map((link, index) => `<button class="side-link ${index === 0 ? 'active' : ''}" data-side-link="${escapeHTML(link)}"><span>${index === 0 ? config.icon : ['◫', '✓', '▤', '◌', '◈', '♧', '▱'][index % 7]}</span><span>${escapeHTML(link)}</span></button>`).join('');
  document.querySelectorAll('[data-side-link]').forEach((link) => link.addEventListener('click', () => {
    document.querySelectorAll('.side-link').forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
    if (link.dataset.sideLink !== 'Resumen') showToast(`${link.dataset.sideLink}: sección preparada para tu próxima actualización.`);
  }));

  document.querySelector('#summaryGrid').innerHTML = data.summary.map((item) => `<article class="summary-card ${escapeHTML(item.tone)}"><span class="summary-icon">${iconMap[item.icon] || '✦'}</span><label>${escapeHTML(item.label)}</label><div class="summary-value">${escapeHTML(item.value)}</div><div class="summary-hint">${escapeHTML(item.hint)}</div></article>`).join('');
  document.querySelector('#activityList').innerHTML = data.activity.map((item, index) => `<div class="activity-item"><span class="activity-icon">${['✦', '▤', '◒'][index % 3]}</span><div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.meta)}</small></div><span class="status-pill ${escapeHTML(item.kind)}">${escapeHTML(item.status)}</span></div>`).join('');
}

async function logout() {
  await fetch('/api/logout', { method: 'POST' }).catch(() => {});
  dashboardApp.classList.add('hidden');
  publicApp.classList.remove('hidden');
  document.title = 'San Cristóbal de la Alta Gracia · Portal escolar';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelector('#logoutButton').addEventListener('click', async () => { await logout(); showToast('Sesión cerrada correctamente.'); });
document.querySelector('[data-dashboard-home]').addEventListener('click', (event) => { event.preventDefault(); document.querySelectorAll('.side-link').forEach((item, index) => item.classList.toggle('active', index === 0)); });
document.querySelector('#viewAllButton').addEventListener('click', () => showToast('Mostrando las actividades más recientes.'));
document.querySelector('[data-admission]').addEventListener('click', () => { showToast('Pronto podrás solicitar información de admisiones.'); window.location.href = 'mailto:admisiones@scag.edu?subject=Admisiones%202027'; });

async function restoreSession() {
  try {
    const response = await fetch('/api/session');
    const data = await response.json();
    if (data.authenticated) showDashboard(data.user);
  } catch {
    // The page remains useful as a public site if the API is not running.
  }
}

restoreSession();

