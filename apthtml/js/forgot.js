// ──────────────────────────────────────────────────────────
// FORGOT.JS
// Flujo de recuperación de contraseña.
// ──────────────────────────────────────────────────────────

function handleForgot(event) {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();

  if (!email) {
    showAlert('Introduce tu correo electrónico.', 'error');
    return;
  }

  showLoading('Enviando instrucciones...');
  setTimeout(() => {
    hideLoading();
    showAlert('Revisa tu correo para restablecer tu contraseña.', 'success');
  }, 1200);
}
