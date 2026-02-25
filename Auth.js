// =============================================
//  auth.js — Protección de páginas y sesión
//  Incluir en empleados.html y clientes.html
// =============================================

(function protegerPagina() {
  const sesion   = JSON.parse(localStorage.getItem('sesionActiva') || 'null');
  const pagina   = window.location.pathname.split('/').pop();

  // Sin sesión → redirigir a login
  if (!sesion) {
    window.location.href = 'login.html';
    return;
  }

  // Cliente intentando entrar a empleados → redirigir
  if (pagina === 'empleados.html' && sesion.rol === 'cliente') {
    window.location.href = 'clientes.html';
    return;
  }

  // Empleado (no admin) intentando entrar a gestión de usuarios → se maneja en empleados.js
})();

// ---------- Cerrar sesión ----------
function cerrarSesion() {
  localStorage.removeItem('sesionActiva');
  window.location.href = 'login.html';
}

// ---------- Obtener sesión activa ----------
function getSesion() {
  return JSON.parse(localStorage.getItem('sesionActiva') || 'null');
}