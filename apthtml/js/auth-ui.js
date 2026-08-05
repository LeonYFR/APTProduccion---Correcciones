// ──────────────────────────────────────────────────────────
// AUTH-UI.JS
// Alertas, loaders y modales reutilizables de autenticación.
// ──────────────────────────────────────────────────────────

// ── ALERTAS Y LOADER ─────────────────────────────────────
function showAlert(message, type = 'success') {
  let alertEl = document.getElementById('authAlert');
  if (!alertEl) {
    alertEl = document.createElement('div');
    alertEl.id = 'authAlert';
    alertEl.className = 'auth-alert';
    alertEl.innerHTML = `<span class="alert-icon icon-success" aria-hidden="true"></span><span class="alert-text"></span>`;
    document.body.appendChild(alertEl);
  }
  const icon = alertEl.querySelector('.alert-icon');
  const text = alertEl.querySelector('.alert-text');
  alertEl.className = 'auth-alert';
  alertEl.classList.remove('success','error');
  alertEl.classList.remove('visible');
  alertEl.classList.add(type);
  icon.classList.remove('icon-success', 'icon-warning');
  icon.classList.add(type === 'success' ? 'icon-success' : 'icon-warning');
  text.textContent = message;
  void alertEl.offsetWidth;
  alertEl.classList.add('visible');
  clearTimeout(alertEl._timeout);
  alertEl._timeout = setTimeout(() => {
    alertEl.classList.remove('visible');
  }, 2800);
}

function showLoading(message = 'Cargando...') {
  let loader = document.getElementById('authLoader');
  if (!loader) {
    loader = document.createElement('div');
    loader.id = 'authLoader';
    loader.className = 'loading-overlay';
    loader.innerHTML = `
      <div class="loader-card">
        <div class="loader"></div>
        <div class="loader-text">Espere un momento...</div>
        <div class="loader-sub">Estamos verificando sus datos</div>
      </div>`;
    document.body.appendChild(loader);
  }
  loader.classList.add('visible');
  const text = loader.querySelector('.loader-text');
  if (text) text.textContent = message;
}

function hideLoading() {
  const loader = document.getElementById('authLoader');
  if (loader) loader.classList.remove('visible');
}

// ── INTERACCIONES DE FORMULARIO ──────────────────────────
function togglePassword(fieldId, button) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  const type = field.type === 'password' ? 'text' : 'password';
  field.type = type;
  button.classList.toggle('showing', type === 'text');
}

// ── MODAL DE ÉXITO ───────────────────────────────────────
function showSuccessModal(title, message) {
  let modal = document.getElementById('authSuccessModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'authSuccessModal';
    modal.className = 'loading-overlay';
    modal.innerHTML = `
      <div class="loader-card" style="padding:28px 30px;max-width:360px;">
        <div class="alert-icon icon-success" style="width:72px;height:72px;font-size:34px;background:var(--auth-success);color:#fff;" aria-hidden="true"></div>
        <div class="loader-text" style="color:#fff;font-size:22px;margin-top:4px">${title}</div>
        <div class="loader-sub" style="color:rgba(255,255,255,.75)">${message}</div>
        <button class="btn-primary" style="width:100%;margin-top:10px;">Aceptar</button>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector('button').onclick = () => {
      modal.classList.remove('visible');
    };
  } else {
    modal.querySelector('.loader-text').textContent = title;
    modal.querySelector('.loader-sub').textContent = message;
  }
  modal.classList.add('visible');
}

function hideSuccessModal() {
  const modal = document.getElementById('authSuccessModal');
  if (modal) modal.classList.remove('visible');
}
