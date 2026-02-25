// =============================================
//  empleados.js  —  Inventario + Gestión usuarios
// =============================================

const idInput        = document.getElementById('idProducto');
const cantInput      = document.getElementById('cantidad');
const nombreProducto = document.getElementById('nombreProducto');
const precioUnitario = document.getElementById('precioUnitario');
const catSelect      = document.getElementById('categoria');
const btnRegistrar   = document.getElementById('btnRegistrar');
const tablaBody      = document.querySelector('#tablaInventario tbody');

// ---------- Sesión ----------
const sesion = getSesion();

// Mostrar nombre de usuario y botón cerrar sesión en el header
document.addEventListener('DOMContentLoaded', () => {
  const bienvenida = document.getElementById('bienvenidaUsuario');
  if (bienvenida && sesion) {
    bienvenida.innerHTML = `
      <span>👤 ${sesion.usuario} 
        <span class="badge badge-${sesion.rol}">${sesion.rol}</span>
      </span>
      <button onclick="cerrarSesion()" class="btn-logout">Cerrar sesión</button>
    `;
  }

  // Mostrar panel de gestión de usuarios solo si es admin
  const panelUsuarios = document.getElementById('panelUsuarios');
  if (panelUsuarios) {
    panelUsuarios.style.display = sesion?.rol === 'admin' ? 'block' : 'none';
  }

  renderizarTablaUsuarios();
});

// ---------- INVENTARIO ----------

function renderizarTabla() {
  const inventario = JSON.parse(localStorage.getItem('inventario') || '[]');
  tablaBody.innerHTML = '';

  inventario.forEach((producto, index) => {
    const fila = document.createElement('tr');
    if (producto.cantidad === 0) fila.classList.add('agotado');

    fila.innerHTML = `
      <td>${producto.id}</td>
      <td>${producto.nombre}</td>
      <td>${producto.cantidad}</td>
      <td>${producto.categoria}</td>
      <td>
        <button class="btn-eliminar" onclick="eliminarProducto(${index})">
          🗑 Eliminar
        </button>
      </td>
    `;
    tablaBody.appendChild(fila);
  });
}

function eliminarProducto(index) {
  const inventario = JSON.parse(localStorage.getItem('inventario') || '[]');
  const nombre = inventario[index]?.nombre || 'este producto';
  if (!confirm(`¿Seguro que deseas eliminar "${nombre}"?`)) return;
  inventario.splice(index, 1);
  localStorage.setItem('inventario', JSON.stringify(inventario));
  renderizarTabla();
}

function validarFormulario() {
  const idValue     = idInput.value;
  const nombreValue = nombreProducto.value;
  const cantValue   = parseInt(cantInput.value);
  const precioValue = parseFloat(precioUnitario.value);
  const catValue    = catSelect.value;

  const idValido     = idValue.length === 8 && isNaN(idValue.charAt(0));
  const nombreValido = nombreValue.length >= 3 && isNaN(nombreValue.charAt(0));
  const precioValido = !isNaN(precioValue) && precioValue >= 0;
  const cantValida   = cantValue > 0;
  const catValida    = catValue !== '';

  btnRegistrar.disabled = !(idValido && nombreValido && precioValido && cantValida && catValida);
}

idInput.addEventListener('input', validarFormulario);
nombreProducto.addEventListener('input', validarFormulario);
precioUnitario.addEventListener('input', validarFormulario);
cantInput.addEventListener('input', validarFormulario);
catSelect.addEventListener('change', validarFormulario);

btnRegistrar.addEventListener('click', () => {
  const producto = {
    id:        idInput.value,
    nombre:    nombreProducto.value,
    cantidad:  parseInt(cantInput.value),
    precio:    parseFloat(precioUnitario.value),
    categoria: catSelect.value,
  };

  const inventario = JSON.parse(localStorage.getItem('inventario') || '[]');
  inventario.push(producto);
  localStorage.setItem('inventario', JSON.stringify(inventario));
  renderizarTabla();

  idInput.value         = '';
  cantInput.value       = '';
  nombreProducto.value  = '';
  precioUnitario.value  = '';
  catSelect.value       = '';
  btnRegistrar.disabled = true;
});

window.addEventListener('storage', (e) => { if (e.key === 'inventario') renderizarTabla(); });
setInterval(renderizarTabla, 3000);
renderizarTabla();

// ---------- GESTIÓN DE USUARIOS (solo admin) ----------

const ADMIN_FIJO = 'admin';

function renderizarTablaUsuarios() {
  const tablaU = document.querySelector('#tablaUsuarios tbody');
  if (!tablaU) return;

  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
  tablaU.innerHTML = '';

  usuarios.forEach((u, index) => {
    const fila = document.createElement('tr');
    const esAdminFijo = u.usuario === ADMIN_FIJO;

    fila.innerHTML = `
      <td>${u.usuario}</td>
      <td>••••••</td>
      <td><span class="badge badge-${u.rol}">${u.rol}</span></td>
      <td>
        ${esAdminFijo
          ? '<span style="color:#aaa; font-size:0.8rem;">Protegido</span>'
          : `<button class="btn-eliminar-usuario" onclick="eliminarUsuario(${index})">🗑 Eliminar</button>`
        }
      </td>
    `;
    tablaU.appendChild(fila);
  });
}

// Validar formulario de usuarios
const inputNuevoUsuario  = document.getElementById('nuevoUsuario');
const inputNuevoPassword = document.getElementById('nuevoPassword');
const selectNuevoRol     = document.getElementById('nuevoRol');
const btnAgregarUsuario  = document.getElementById('btnAgregarUsuario');
const errorUsuario       = document.getElementById('errorUsuario');

function validarFormUsuario() {
  if (!inputNuevoUsuario || !inputNuevoPassword || !selectNuevoRol) return;
  const ok = inputNuevoUsuario.value.trim().length >= 3
          && inputNuevoPassword.value.trim().length >= 4
          && selectNuevoRol.value !== '';
  if (btnAgregarUsuario) btnAgregarUsuario.disabled = !ok;
}

if (inputNuevoUsuario)  inputNuevoUsuario.addEventListener('input', validarFormUsuario);
if (inputNuevoPassword) inputNuevoPassword.addEventListener('input', validarFormUsuario);
if (selectNuevoRol)     selectNuevoRol.addEventListener('change', validarFormUsuario);

if (btnAgregarUsuario) {
  btnAgregarUsuario.addEventListener('click', () => {
    const nuevoUser = inputNuevoUsuario.value.trim();
    const nuevoPass = inputNuevoPassword.value.trim();
    const nuevoRol  = selectNuevoRol.value;

    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');

    // Verificar que no exista
    if (usuarios.find(u => u.usuario === nuevoUser)) {
      errorUsuario.textContent   = '⚠️ Ese nombre de usuario ya existe.';
      errorUsuario.style.display = 'block';
      return;
    }

    errorUsuario.style.display = 'none';
    usuarios.push({ usuario: nuevoUser, password: nuevoPass, rol: nuevoRol });
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    inputNuevoUsuario.value  = '';
    inputNuevoPassword.value = '';
    selectNuevoRol.value     = '';
    if (btnAgregarUsuario) btnAgregarUsuario.disabled = true;

    renderizarTablaUsuarios();
  });
}

function eliminarUsuario(index) {
  const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
  if (usuarios[index]?.usuario === ADMIN_FIJO) return;
  if (!confirm(`¿Eliminar al usuario "${usuarios[index].usuario}"?`)) return;
  usuarios.splice(index, 1);
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  renderizarTablaUsuarios();
}