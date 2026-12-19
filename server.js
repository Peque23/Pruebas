const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = ROOT;

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, storedHash] = stored.split(':');
  const suppliedHash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(storedHash, 'hex'), Buffer.from(suppliedHash, 'hex'));
}

const users = [
  {
    id: 'stu-001', username: 'estudiante', password: 'Aula2026!', name: 'María Fernanda López',
    email: 'maria.lopez@scag.edu', role: 'student', roleLabel: 'Estudiante', initials: 'ML', grade: '5.º año · Sección A'
  },
  {
    id: 'tea-001', username: 'profesor', password: 'Aula2026!', name: 'Carlos Eduardo Ramírez',
    email: 'carlos.ramirez@scag.edu', role: 'teacher', roleLabel: 'Profesor', initials: 'CR', grade: 'Ciencias · 4.º y 5.º año'
  },
  {
    id: 'par-001', username: 'padre', password: 'Aula2026!', name: 'Alejandro González',
    email: 'alejandro.gonzalez@scag.edu', role: 'parent', roleLabel: 'Representante', initials: 'AG', grade: 'Representante de Sofía González'
  },
  {
    id: 'adm-001', username: 'admin', password: 'Aula2026!', name: 'Daniela Torres',
    email: 'daniela.torres@scag.edu', role: 'admin', roleLabel: 'Administradora', initials: 'DT', grade: 'Gestión académica y administrativa'
  }
].map((user) => ({ ...user, passwordHash: hashPassword(user.password) }));

const publicUser = (user) => {
  const { password, passwordHash, ...safeUser } = user;
  return safeUser;
};

const sessions = new Map();
const loginAttempts = new Map();

const dashboardData = {
  student: {
    greeting: 'Tu espacio para aprender con propósito.',
    summary: [
      { label: 'Promedio general', value: '18,4', hint: '+0,8 este período', tone: 'mint', icon: 'chart' },
      { label: 'Asistencia', value: '96%', hint: 'Excelente constancia', tone: 'blue', icon: 'check' },
      { label: 'Tareas pendientes', value: '3', hint: '2 vencen esta semana', tone: 'peach', icon: 'book' }
    ],
    quick: ['Mis calificaciones', 'Tareas', 'Mi horario'],
    activity: [
      { title: 'Ensayo sobre ecosistemas', meta: 'Biología · Entrega mañana', status: 'Pendiente', kind: 'warning' },
      { title: 'Proyecto de funciones', meta: 'Matemática · Entregado hoy', status: 'En revisión', kind: 'info' },
      { title: 'Lectura: El principito', meta: 'Lengua · Entrega 22 dic.', status: 'Pendiente', kind: 'warning' }
    ]
  },
  teacher: {
    greeting: 'Todo lo que necesitas para acompañar a tu grupo.',
    summary: [
      { label: 'Estudiantes activos', value: '84', hint: 'En 4 secciones', tone: 'mint', icon: 'users' },
      { label: 'Asistencia de hoy', value: '94%', hint: '3 ausencias por justificar', tone: 'blue', icon: 'check' },
      { label: 'Tareas por revisar', value: '18', hint: 'De tus últimas asignaciones', tone: 'peach', icon: 'book' }
    ],
    quick: ['Calificaciones', 'Asistencias', 'Asignar tarea', 'Horarios'],
    activity: [
      { title: 'Evaluación de Ciencias', meta: '5.º A · 24 entregas recibidas', status: 'Revisar', kind: 'info' },
      { title: 'Asistencia 5.º B', meta: 'Hoy · 1 estudiante ausente', status: 'Completa', kind: 'success' },
      { title: 'Guía de laboratorio', meta: 'Publicada hace 2 horas', status: 'Activa', kind: 'success' }
    ]
  },
  parent: {
    greeting: 'Acompaña cada paso del crecimiento de Sofía.',
    summary: [
      { label: 'Promedio de Sofía', value: '18,9', hint: 'Muy buen avance', tone: 'mint', icon: 'chart' },
      { label: 'Asistencia', value: '98%', hint: 'Sin faltas pendientes', tone: 'blue', icon: 'check' },
      { label: 'Pagos del período', value: 'Al día', hint: 'Próximo vencimiento: 10 ene.', tone: 'peach', icon: 'card' }
    ],
    quick: ['Calificaciones', 'Asistencias', 'Tareas', 'Pagos', 'Comunicados'],
    activity: [
      { title: 'Reconocimiento académico', meta: 'Sofía recibió una felicitación', status: 'Nuevo', kind: 'success' },
      { title: 'Reunión de representantes', meta: '18 de diciembre · 4:00 p. m.', status: 'Próxima', kind: 'info' },
      { title: 'Circular de fin de año', meta: 'Enviada por Dirección', status: 'Leer', kind: 'warning' }
    ]
  },
  admin: {
    greeting: 'Una vista completa para tomar mejores decisiones.',
    summary: [
      { label: 'Matrícula activa', value: '642', hint: '+28 vs. período anterior', tone: 'mint', icon: 'users' },
      { label: 'Asistencia global', value: '95,6%', hint: 'Esta semana', tone: 'blue', icon: 'check' },
      { label: 'Solicitudes nuevas', value: '12', hint: 'Requieren seguimiento', tone: 'peach', icon: 'inbox' }
    ],
    quick: ['Usuarios', 'Calificaciones', 'Asistencias', 'Pagos', 'Comunicados', 'Reportes'],
    activity: [
      { title: '12 solicitudes de admisión', meta: 'Período 2027 · Últimas 24 horas', status: 'Revisar', kind: 'warning' },
      { title: 'Reporte de asistencia', meta: 'Todas las sedes · Semana 50', status: 'Listo', kind: 'success' },
      { title: 'Mantenimiento programado', meta: 'Portal escolar · 22 dic.', status: 'Agendado', kind: 'info' }
    ]
  }
};

function parseCookies(request) {
  const header = request.headers.cookie || '';
  return Object.fromEntries(header.split(';').filter(Boolean).map((part) => {
    const index = part.indexOf('=');
    return [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())];
  }));
}

function sendJson(response, status, data, extraHeaders = {}) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders });
  response.end(JSON.stringify(data));
}

function setSessionCookie(response, token) {
  response.setHeader('Set-Cookie', `sid=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800`);
}

function clearSessionCookie(response) {
  response.setHeader('Set-Cookie', 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
}

function currentUser(request) {
  const token = parseCookies(request).sid;
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) sessions.delete(token);
    return null;
  }
  const user = users.find((item) => item.id === session.userId);
  return user || null;
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10000) request.destroy();
    });
    request.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch { reject(new Error('invalid_json')); }
    });
    request.on('error', reject);
  });
}

function isRateLimited(ip) {
  const record = loginAttempts.get(ip);
  if (!record || record.resetAt < Date.now()) return false;
  return record.count >= 8;
}

function recordFailedLogin(ip) {
  const record = loginAttempts.get(ip);
  if (!record || record.resetAt < Date.now()) {
    loginAttempts.set(ip, { count: 1, resetAt: Date.now() + 10 * 60 * 1000 });
  } else {
    record.count += 1;
  }
}

function serveStatic(request, response, pathname) {
  const requested = pathname === '/' ? '/index.html' : pathname; if (!['/index.html', '/app.js', '/styles.css'].includes(requested)) return sendJson(response, 404, { error: 'not_found' });
  const filePath = path.normalize(path.join(PUBLIC_DIR, requested));
  if (!filePath.startsWith(PUBLIC_DIR)) return sendJson(response, 403, { error: 'forbidden' });
  fs.readFile(filePath, (error, content) => {
    if (error) return sendJson(response, 404, { error: 'not_found' });
    const extension = path.extname(filePath);
    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
    response.writeHead(200, { 'Content-Type': types[extension] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    response.end(content);
  });
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (pathname === '/api/session' && request.method === 'GET') {
    const user = currentUser(request);
    return sendJson(response, 200, { authenticated: Boolean(user), user: user ? publicUser(user) : null });
  }

  if (pathname === '/api/login' && request.method === 'POST') {
    const ip = request.socket.remoteAddress || 'local';
    if (isRateLimited(ip)) return sendJson(response, 429, { error: 'too_many_attempts', message: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' });
    try {
      const body = await readBody(request);
      const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const user = users.find((item) => item.username === username);
      if (!user || !password || !verifyPassword(password, user.passwordHash)) {
        recordFailedLogin(ip);
        return sendJson(response, 401, { error: 'invalid_credentials', message: 'Usuario o contraseña incorrectos.' });
      }
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, { userId: user.id, expiresAt: Date.now() + 8 * 60 * 60 * 1000 });
      setSessionCookie(response, token);
      return sendJson(response, 200, { authenticated: true, user: publicUser(user) });
    } catch {
      return sendJson(response, 400, { error: 'invalid_request', message: 'No pudimos procesar la solicitud.' });
    }
  }

  if (pathname === '/api/logout' && request.method === 'POST') {
    const token = parseCookies(request).sid;
    if (token) sessions.delete(token);
    clearSessionCookie(response);
    return sendJson(response, 200, { authenticated: false });
  }

  if (pathname === '/api/dashboard' && request.method === 'GET') {
    const user = currentUser(request);
    if (!user) return sendJson(response, 401, { error: 'unauthorized', message: 'Inicia sesión para continuar.' });
    return sendJson(response, 200, { user: publicUser(user), ...dashboardData[user.role] });
  }

  serveStatic(request, response, pathname);
});

server.listen(PORT, () => {
  console.log(`San Cristóbal portal running at http://localhost:${PORT}`);
});

