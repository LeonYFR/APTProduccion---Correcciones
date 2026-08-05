// ──────────────────────────────────────────────────────────
// PERFIL.JS
// Gestión visual y persistencia del perfil del usuario actual.
// Funciones clave:
// - loadUserInfo
// - openProfileModal / closeProfileModal
// - saveProfileChanges
// ──────────────────────────────────────────────────────────

// ── CARGA DE PERFIL EN LA UI ─────────────────────────────
function loadUserInfo() {
  const user = getCurrentUser();
  const avatarEl = document.getElementById('userInitials');
  const userNameEl = document.getElementById('userName');
  const userRoleEl = document.getElementById('userRole');
  const cfgAvatarEl = document.getElementById('cfgProfileAvatar');
  const cfgNameEl = document.getElementById('cfgProfileName');
  const cfgRoleEl = document.getElementById('cfgProfileRole');
  const welcomeAvatarEl = document.getElementById('welcomeUserAvatar');
  const welcomeNameEl = document.getElementById('welcomeUserName');
  if (user) {
    if (userNameEl) userNameEl.textContent = user.name;
    if (userRoleEl) userRoleEl.textContent = user.role || 'Ingeniero de Calidad';
    if (cfgNameEl) cfgNameEl.textContent = user.name;
    if (cfgRoleEl) cfgRoleEl.textContent = user.role || 'Ingeniero de Calidad';
    if (welcomeNameEl) welcomeNameEl.textContent = user.name;
    const lib1ResponsibleEl = document.getElementById('l1-responsable');
    if (lib1ResponsibleEl) lib1ResponsibleEl.value = user.name;
    const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    if (user.photo) {
      if (avatarEl) {
        avatarEl.style.backgroundImage = `url('${user.photo}')`;
        avatarEl.style.backgroundSize = 'cover';
        avatarEl.style.backgroundPosition = 'center';
        avatarEl.style.backgroundRepeat = 'no-repeat';
        avatarEl.style.backgroundColor = 'transparent';
        avatarEl.textContent = '';
      }
      if (cfgAvatarEl) {
        cfgAvatarEl.style.backgroundImage = `url('${user.photo}')`;
        cfgAvatarEl.style.backgroundSize = 'cover';
        cfgAvatarEl.style.backgroundPosition = 'center';
        cfgAvatarEl.style.backgroundRepeat = 'no-repeat';
        cfgAvatarEl.style.backgroundColor = 'transparent';
        cfgAvatarEl.textContent = '';
      }
      if (welcomeAvatarEl) {
        welcomeAvatarEl.style.backgroundImage = `url('${user.photo}')`;
        welcomeAvatarEl.style.backgroundSize = 'cover';
        welcomeAvatarEl.style.backgroundPosition = 'center';
        welcomeAvatarEl.style.backgroundRepeat = 'no-repeat';
        welcomeAvatarEl.style.backgroundColor = 'transparent';
        welcomeAvatarEl.textContent = '';
      }
    } else {
      if (avatarEl) {
        avatarEl.style.backgroundImage = 'none';
        avatarEl.style.backgroundSize = '';
        avatarEl.style.backgroundPosition = '';
        avatarEl.style.backgroundRepeat = '';
        avatarEl.style.backgroundColor = '';
        avatarEl.textContent = initials;
      }
      if (cfgAvatarEl) {
        cfgAvatarEl.style.backgroundImage = 'none';
        cfgAvatarEl.style.backgroundSize = '';
        cfgAvatarEl.style.backgroundPosition = '';
        cfgAvatarEl.style.backgroundRepeat = '';
        cfgAvatarEl.style.backgroundColor = '';
        cfgAvatarEl.textContent = initials;
      }
      if (welcomeAvatarEl) {
        welcomeAvatarEl.style.backgroundImage = 'none';
        welcomeAvatarEl.style.backgroundSize = '';
        welcomeAvatarEl.style.backgroundPosition = '';
        welcomeAvatarEl.style.backgroundRepeat = '';
        welcomeAvatarEl.style.backgroundColor = '';
        welcomeAvatarEl.textContent = initials;
      }
    }
  }
}

function setPhotoPreview(photoUrl) {
  const preview = document.getElementById('photoPreview');
  if (!preview) return;
  preview.style.backgroundImage = photoUrl ? `url('${photoUrl}')` : 'none';
  preview.style.backgroundSize = photoUrl ? 'cover' : '';
  preview.style.backgroundPosition = photoUrl ? 'center' : '';
  preview.style.backgroundRepeat = photoUrl ? 'no-repeat' : '';
  preview.style.backgroundColor = photoUrl ? 'transparent' : 'rgba(13,27,42,.08)';
}

// ── MODAL Y GUARDADO ─────────────────────────────────────
function openProfileModal() {
  const user = getCurrentUser();
  if (user) {
    document.getElementById('editName').value = user.name;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editRole').value = user.role || 'Ingeniero de Calidad';
    document.getElementById('editPhoto').value = '';
    setPhotoPreview(user.photo);
  }
  const profileModal = document.getElementById('profileModal');
  if (profileModal) {
    profileModal.classList.add('open');
    const dialog = profileModal.querySelector('.modal');
    if (dialog) dialog.focus();
  }
}

function closeProfileModal(event) {
  if (event && event.target.id !== 'profileModal') return;
  document.getElementById('profileModal').classList.remove('open');
}

function saveProfileChanges() {
  const users = getStoredUsers();
  const userEmail = getCurrentSession();
  const userIndex = users.findIndex(u => u.email === userEmail);

  if (userIndex !== -1) {
    const newName = document.getElementById('editName').value.trim();
    const newRole = document.getElementById('editRole').value.trim();
    const photoFile = document.getElementById('editPhoto').files[0];

    if (!newName) {
      showAlert('El nombre no puede estar vacío.', 'error');
      return;
    }

    const saveUser = (photoDataUrl) => {
      users[userIndex].name = newName;
      users[userIndex].role = newRole;
      if (photoDataUrl) users[userIndex].photo = photoDataUrl;
      saveStoredUsers(users);
      loadUserInfo();
      closeProfileModal();
      showAlert('Perfil actualizado correctamente.', 'success');
    };

    if (photoFile) {
      const reader = new FileReader();
      reader.onload = () => {
        saveUser(reader.result);
      };
      reader.readAsDataURL(photoFile);
    } else {
      saveUser();
    }
  }
}