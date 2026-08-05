// ──────────────────────────────────────────────────────────
// REGISTER.JS
// Alta de usuario desde la vista de registro.
// ──────────────────────────────────────────────────────────

function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const confirmPassword = document.getElementById('confirmPassword').value.trim();

  if (password !== confirmPassword) {
    showAlert('Las contraseñas no coinciden.', 'error');
    return;
  }
  if (password.length < 6) {
    showAlert('La contraseña debe tener al menos 6 caracteres.', 'error');
    return;
  }

  showLoading('Creando tu cuenta...');
  setTimeout(() => {
    const result = registerUser({ name, email, password });
    hideLoading();
    if (!result.success) {
      showAlert(result.message, 'error');
      return;
    }
    showAlert('Registro exitoso. Redirigiendo...', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1200);
  }, 1000);
}
