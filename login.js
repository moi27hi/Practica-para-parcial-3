// =============================================
//  login.js  —  Autenticación y Registro
// =============================================

const ADMIN_FIJO = { usuario: 'admin', password: 'admin123', rol: 'admin' };

// ---------- Inicializar usuarios ----------
function inicializarUsuarios() {
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
  if (!usuarios.find(u => u.usuario === ADMIN_FIJO.usuario)) {
    usuarios.unshift(ADMIN_FIJO);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
  }
}

// ---------- Cambiar tab ----------
function mostrarTab(tab) {
  const esLogin = tab === 'login';

  document.getElementById('panelLogin').style.display    = esLogin ? 'block' : 'none';
  document.getElementById('panelRegistro').style.display = esLogin ? 'none'  : 'block';
  document.getElementById('tabLogin').classList.toggle('active',    esLogin);
  document.getElementById('tabRegistro').classList.toggle('active', !esLogin);

  // Limpiar mensajes al cambiar
  ocultarMensajes();
}

function ocultarMensajes() {
  ['mensajeError', 'mensajeRegistro', 'mensajeExito'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

// =============================================
//  LOGIN
// =============================================
const inputUsuario  = document.getElementById('usuario');
const inputPassword = document.getElementById('password');
const btnLogin      = document.getElementById('btnLogin');
const mensajeError  = document.getElementById('mensajeError');

// Mostrar/ocultar contraseña login
document.getElementById('togglePassword').addEventListener('click', () => {
  toggleVisibilidad('password', 'togglePassword');
});

btnLogin.addEventListener('click', () => {
  const usuario  = inputUsuario.value.trim();
  const password = inputPassword.value.trim();

  if (!usuario || !password) {
    mostrarError(mensajeError, 'Por favor completa todos los campos.');
    return;
  }

  const usuarios   = JSON.parse(localStorage.getItem('usuarios') || '[]');
  const encontrado = usuarios.find(u => u.usuario === usuario && u.password === password);

  if (!encontrado) {
    mostrarError(mensajeError, 'Usuario o contraseña incorrectos.');
    return;
  }

  localStorage.setItem('sesionActiva', JSON.stringify({
    usuario: encontrado.usuario,
    rol:     encontrado.rol,
  }));

  redirigirPorRol(encontrado.rol);
});

inputPassword.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') btnLogin.click();
});

// =============================================
//  REGISTRO
// =============================================
const regUsuario        = document.getElementById('regUsuario');
const regPassword       = document.getElementById('regPassword');
const regPasswordConfirm= document.getElementById('regPasswordConfirm');
const btnRegistrarse    = document.getElementById('btnRegistrarse');
const mensajeRegistro   = document.getElementById('mensajeRegistro');
const mensajeExito      = document.getElementById('mensajeExito');

// Mostrar/ocultar contraseñas registro
document.getElementById('toggleRegPassword').addEventListener('click', () => {
  toggleVisibilidad('regPassword', 'toggleRegPassword');
});
document.getElementById('toggleRegConfirm').addEventListener('click', () => {
  toggleVisibilidad('regPasswordConfirm', 'toggleRegConfirm');
});

// Validar formulario de registro en tiempo real
function validarRegistro() {
  const usuarioOk  = regUsuario.value.trim().length >= 3;
  const passwordOk = regPassword.value.trim().length >= 4;
  const confirmOk  = regPasswordConfirm.value.trim().length >= 4;

  btnRegistrarse.disabled = !(usuarioOk && passwordOk && confirmOk);

  // Indicador visual de coincidencia de contraseñas
  if (confirmOk) {
    const coinciden = regPassword.value === regPasswordConfirm.value;
    regPasswordConfirm.style.borderColor = coinciden ? '#52b788' : '#dc3545';
  } else {
    regPasswordConfirm.style.borderColor = '#ccc';
  }
}

regUsuario.addEventListener('input', validarRegistro);
regPassword.addEventListener('input', validarRegistro);
regPasswordConfirm.addEventListener('input', validarRegistro);

btnRegistrarse.addEventListener('click', () => {
  const nuevoUsuario = regUsuario.value.trim();
  const nuevoPass    = regPassword.value.trim();
  const confirmPass  = regPasswordConfirm.value.trim();

  mensajeRegistro.style.display = 'none';
  mensajeExito.style.display    = 'none';

  // Validaciones
  if (nuevoUsuario.length < 3) {
    mostrarError(mensajeRegistro, 'El usuario debe tener al menos 3 caracteres.');
    return;
  }
  if (nuevoPass.length < 4) {
    mostrarError(mensajeRegistro, 'La contraseña debe tener al menos 4 caracteres.');
    return;
  }
  if (nuevoPass !== confirmPass) {
    mostrarError(mensajeRegistro, 'Las contraseñas no coinciden.');
    regPasswordConfirm.style.borderColor = '#dc3545';
    return;
  }

  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');

  if (usuarios.find(u => u.usuario === nuevoUsuario)) {
    mostrarError(mensajeRegistro, 'Ese nombre de usuario ya está en uso.');
    return;
  }

  // Registrar como cliente por defecto
  usuarios.push({ usuario: nuevoUsuario, password: nuevoPass, rol: 'cliente' });
  localStorage.setItem('usuarios', JSON.stringify(usuarios));

  // Mostrar éxito y limpiar
  mensajeExito.textContent   = `✅ Cuenta "${nuevoUsuario}" creada exitosamente. Ahora puedes iniciar sesión.`;
  mensajeExito.style.display = 'block';

  regUsuario.value         = '';
  regPassword.value        = '';
  regPasswordConfirm.value = '';
  regPasswordConfirm.style.borderColor = '#ccc';
  btnRegistrarse.disabled  = true;

  // Cambiar a tab login después de 2 segundos
  setTimeout(() => mostrarTab('login'), 2000);
});

// =============================================
//  UTILIDADES
// =============================================
function mostrarError(el, msg) {
  el.textContent   = '⚠️ ' + msg;
  el.style.display = 'block';
}

function toggleVisibilidad(inputId, btnId) {
  const input = document.getElementById(inputId);
  const btn   = document.getElementById(btnId);
  const esPassword = input.type === 'password';
  input.type      = esPassword ? 'text' : 'password';
  btn.textContent = esPassword ? '🙈' : '👁';
}

function redirigirPorRol(rol) {
  if (rol === 'admin' || rol === 'empleado') {
    window.location.href = 'empleados.html';
  } else {
    window.location.href = 'clientes.html';
  }
}

// ---------- Si ya hay sesión activa, redirigir ----------
const sesionExistente = JSON.parse(localStorage.getItem('sesionActiva') || 'null');
if (sesionExistente) redirigirPorRol(sesionExistente.rol);

// ---------- Inicializar ----------
inicializarUsuarios();