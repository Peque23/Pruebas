const publicApp = document.querySelector('#publicApp');
const dashboardApp = document.querySelector('#dashboardApp');
const loginDialog = document.querySelector('#loginDialog');
const loginForm = document.querySelector('#loginForm');
const loginStatus = document.querySelector('#loginStatus');
const toast = document.querySelector('#toast');

// Modo demo: solo en GitHub Pages (sin servidor/API). En localhost se usa la API real de server.js.
const isDemoMode = window.location.hostname.endsWith('.github.io');
const DEMO_SESSION_KEY = 'demoSessionUser';
const demoUsers = [
  { id: 'stu-001', username: 'estudiante', password: 'Aula2026!', name: 'María Fernanda López', email: 'maria.lopez@scag.edu', role: 'student', roleLabel: 'Estudiante', initials: 'ML', grade: '5.º año · Sección A' },
  { id: 'tea-001', username: 'profesor', password: 'Aula2026!', name: 'Carlos Eduardo Ramírez', email: 'carlos.ramirez@scag.edu', role: 'teacher', roleLabel: 'Profesor', initials: 'CR', grade: 'Ciencias · 4.º y 5.º año' },
  { id: 'par-001', username: 'padre', password: 'Aula2026!', name: 'Alejandro González', email: 'alejandro.gonzalez@scag.edu', role: 'parent', roleLabel: 'Representante', initials: 'AG', grade: 'Representante de Sofía González' },
  { id: 'adm-001', username: 'admin', password: 'Aula2026!', name: 'Daniela Torres', email: 'daniela.torres@scag.edu', role: 'admin', roleLabel: 'Administradora', initials: 'DT', grade: 'Gestión académica y administrativa' }
];
const demoDashboardData = {
  student: { greeting: 'Tu espacio para aprender con propósito.', summary: [ { label: 'Promedio general', value: '18,4', hint: '+0,8 este período', tone: 'mint', icon: 'chart' }, { label: 'Asistencia', value: '96%', hint: 'Excelente constancia', tone: 'blue', icon: 'check' }, { label: 'Tareas pendientes', value: '3', hint: '2 vencen esta semana', tone: 'peach', icon: 'book' } ], quick: ['Mis calificaciones', 'Tareas', 'Mi horario'], activity: [ { title: 'Ensayo sobre ecosistemas', meta: 'Biología · Entrega mañana', status: 'Pendiente', kind: 'warning' }, { title: 'Proyecto de funciones', meta: 'Matemática · Entregado hoy', status: 'En revisión', kind: 'info' }, { title: 'Lectura: El principito', meta: 'Lengua · Entrega 22 dic.', status: 'Pendiente', kind: 'warning' } ] },
  teacher: { greeting: 'Todo lo que necesitas para acompañar a tu grupo.', summary: [ { label: 'Estudiantes activos', value: '84', hint: 'En 4 secciones', tone: 'mint', icon: 'users' }, { label: 'Asistencia de hoy', value: '94%', hint: '3 ausencias por justificar', tone: 'blue', icon: 'check' }, { label: 'Tareas por revisar', value: '18', hint: 'De tus últimas asignaciones', tone: 'peach', icon: 'book' } ], quick: ['Calificaciones', 'Asistencias', 'Asignar tarea', 'Horarios'], activity: [ { title: 'Evaluación de Ciencias', meta: '5.º A · 24 entregas recibidas', status: 'Revisar', kind: 'info' }, { title: 'Asistencia 5.º B', meta: 'Hoy · 1 estudiante ausente', status: 'Completa', kind: 'success' }, { title: 'Guía de laboratorio', meta: 'Publicada hace 2 horas', status: 'Activa', kind: 'success' } ] },
  parent: { greeting: 'Acompaña cada paso del crecimiento de Sofía.', summary: [ { label: 'Promedio de Sofía', value: '18,9', hint: 'Muy buen avance', tone: 'mint', icon: 'chart' }, { label: 'Asistencia', value: '98%', hint: 'Sin faltas pendientes', tone: 'blue', icon: 'check' }, { label: 'Pagos del período', value: 'Al día', hint: 'Próximo vencimiento: 10 ene.', tone: 'peach', icon: 'card' } ], quick: ['Calificaciones', 'Asistencias', 'Tareas', 'Pagos', 'Comunicados'], activity: [ { title: 'Reconocimiento académico', meta: 'Sofía recibió una felicitación', status: 'Nuevo', kind: 'success' }, { title: 'Reunión de representantes', meta: '18 de diciembre · 4:00 p. m.', status: 'Próxima', kind: 'info' }, { title: 'Circular de fin de año', meta: 'Enviada por Dirección', status: 'Leer', kind: 'warning' } ] },
  admin: { greeting: 'Una vista completa para tomar mejores decisiones.', summary: [ { label: 'Matrícula activa', value: '642', hint: '+28 vs. período anterior', tone: 'mint', icon: 'users' }, { label: 'Asistencia global', value: '95,6%', hint: 'Esta semana', tone: 'blue', icon: 'check' }, { label: 'Solicitudes nuevas', value: '12', hint: 'Requieren seguimiento', tone: 'peach', icon: 'inbox' } ], quick: ['Usuarios', 'Calificaciones', 'Asistencias', 'Pagos', 'Comunicados', 'Reportes'], activity: [ { title: '12 solicitudes de admisión', meta: 'Período 2027 · Últimas 24 horas', status: 'Revisar', kind: 'warning' }, { title: 'Reporte de asistencia', meta: 'Todas las sedes · Semana 50', status: 'Listo', kind: 'success' }, { title: 'Mantenimiento programado', meta: 'Portal escolar · 22 dic.', status: 'Agendado', kind: 'info' } ] }
};
const demoPublicUser = (user) => { const { password, ...safeUser } = user; return safeUser; };
function demoSessionUser() { const username = window.sessionStorage.getItem(DEMO_SESSION_KEY); return demoUsers.find((user) => user.username === username) || null; }

const roleConfig = {
  student: { icon: '⌂', links: ['Resumen', 'Calificaciones', 'Tareas', 'Mi horario'] },
  teacher: { icon: '⌂', links: ['Resumen', 'Mis cursos', 'Calificaciones', 'Asistencias', 'Asignar tarea', 'Horarios'] },
  parent: { icon: '⌂', links: ['Resumen', 'Mis hijos', 'Calificaciones', 'Asistencias', 'Tareas', 'Pagos', 'Comunicados'] },
  admin: { icon: '⌂', links: ['Resumen', 'Usuarios', 'Calificaciones', 'Asistencias', 'Pagos', 'Comunicados', 'Reportes'] }
};
const iconMap = { chart: '◒', check: '✓', book: '▤', users: '♧', card: '▱', inbox: '⌁' };
const escapeHTML = (value) => String(value).replace(/[&<>'\"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
function showToast(message) { toast.textContent = message; toast.classList.add('show'); window.clearTimeout(showToast.timer); showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 3200); }
function openLogin() { if (typeof loginDialog.showModal === 'function') loginDialog.showModal(); else loginDialog.setAttribute('open', ''); window.setTimeout(() => document.querySelector('#username')?.focus(), 80); }
function closeLogin() { if (loginDialog.open) loginDialog.close(); loginStatus.textContent = ''; }
document.querySelectorAll('[data-open-login]').forEach((button) => button.addEventListener('click', openLogin));
document.querySelectorAll('[data-close-login]').forEach((button) => button.addEventListener('click', closeLogin));
loginDialog.addEventListener('click', (event) => { if (event.target === loginDialog) closeLogin(); });
document.querySelector('#togglePassword').addEventListener('click', () => { const password = document.querySelector('#password'); const visible = password.type === 'text'; password.type = visible ? 'password' : 'text'; document.querySelector('#togglePassword').setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña'); });
document.querySelectorAll('[data-demo-user]').forEach((button) => button.addEventListener('click', () => { document.querySelector('#username').value = button.dataset.demoUser; document.querySelector('#password').value = 'Aula2026!'; loginStatus.textContent = ''; loginForm.requestSubmit(); }));
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = loginForm.querySelector('button[type="submit"]');
  submit.disabled = true; submit.textContent = 'Verificando…'; loginStatus.textContent = '';
  try {
    const body = Object.fromEntries(new FormData(loginForm));
    if (isDemoMode) {
      const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const user = demoUsers.find((item) => item.username === username);
      if (!user || !password || user.password !== password) throw new Error('Usuario o contraseña incorrectos.');
      window.sessionStorage.setItem(DEMO_SESSION_KEY, user.username);
      closeLogin(); showDashboard(demoPublicUser(user)); return;
    }
    const response = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'No pudimos iniciar sesión.');
    closeLogin(); showDashboard(data.user);
  } catch (error) { loginStatus.textContent = error.message; } finally { submit.disabled = false; submit.innerHTML = 'Entrar al portal <span aria-hidden="true">↗</span>'; }
});
async function getDashboard() {
  if (isDemoMode) { const user = demoSessionUser(); if (!user) throw new Error('Sesión no disponible'); return { user: demoPublicUser(user), ...demoDashboardData[user.role] }; }
  const response = await fetch('/api/dashboard');
  if (!response.ok) throw new Error('Sesión no disponible');
  return response.json();
}
async function showDashboard(user) {
  publicApp.classList.add('hidden'); dashboardApp.classList.remove('hidden');
  document.title = `${user.roleLabel} · Portal escolar`;
  try { const data = await getDashboard(); renderDashboard(data); } catch { showToast('No pudimos cargar tu espacio. Inténtalo de nuevo.'); await logout(); }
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
  document.querySelectorAll('[data-side-link]').forEach((link) => link.addEventListener('click', () => { document.querySelectorAll('.side-link').forEach((item) => item.classList.remove('active')); link.classList.add('active'); if (link.dataset.sideLink !== 'Resumen') showToast(`${link.dataset.sideLink}: sección preparada para tu próxima actualización.`); }));
  document.querySelector('#summaryGrid').innerHTML = data.summary.map((item) => `<article class="summary-card ${escapeHTML(item.tone)}"><span class="summary-icon">${iconMap[item.icon] || '✦'}</span><label>${escapeHTML(item.label)}</label><div class="summary-value">${escapeHTML(item.value)}</div><div class="summary-hint">${escapeHTML(item.hint)}</div></article>`).join('');
  document.querySelector('#activityList').innerHTML = data.activity.map((item, index) => `<div class="activity-item"><span class="activity-icon">${['✦', '▤', '◒'][index % 3]}</span><div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.meta)}</small></div><span class="status-pill ${escapeHTML(item.kind)}">${escapeHTML(item.status)}</span></div>`).join('');
}
async function logout() {
  if (isDemoMode) window.sessionStorage.removeItem(DEMO_SESSION_KEY); else await fetch('/api/logout', { method: 'POST' }).catch(() => {});
  dashboardApp.classList.add('hidden'); publicApp.classList.remove('hidden');
  document.title = 'San Cristóbal de la Alta Gracia · Portal escolar';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.querySelector('#logoutButton').addEventListener('click', async () => { await logout(); showToast('Sesión cerrada correctamente.'); });
document.querySelector('[data-dashboard-home]').addEventListener('click', (event) => { event.preventDefault(); document.querySelectorAll('.side-link').forEach((item, index) => item.classList.toggle('active', index === 0)); });
document.querySelector('#viewAllButton').addEventListener('click', () => showToast('Mostrando las actividades más recientes.'));
document.querySelector('[data-admission]').addEventListener('click', () => { showToast('Pronto podrás solicitar información de admisiones.'); window.location.href = 'mailto:admisiones@scag.edu?subject=Admisiones%202027'; });
async function restoreSession() {
  if (isDemoMode) { const user = demoSessionUser(); if (user) showDashboard(demoPublicUser(user)); return; }
  try { const response = await fetch('/api/session'); const data = await response.json(); if (data.authenticated) showDashboard(data.user); } catch {}
}
restoreSession();
