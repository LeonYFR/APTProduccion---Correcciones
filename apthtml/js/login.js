// ──────────────────────────────────────────────────────────
// LOGIN.JS
// Inicio de sesión y acceso rápido demo.
// ──────────────────────────────────────────────────────────

// ── ENVÍO DE FORMULARIO ──────────────────────────────────
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  showLoading('Verificando credenciales...');
  setTimeout(() => {
    const result = loginUser(email, password);
    hideLoading();
    if (!result) {
      showAlert('Correo o contraseña incorrectos.', 'error');
      return;
    }
    showAlert('Acceso concedido. Bienvenido/a ' + email, 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1200);
  }, 950);
}

// ── ATAJOS DE DEMO ───────────────────────────────────────
function fillDemo() {
  document.getElementById('email').value = 'admin@apt.com';
  document.getElementById('password').value = 'apt1234';
}
