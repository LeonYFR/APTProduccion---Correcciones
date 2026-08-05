// ──────────────────────────────────────────────────────────
// NAVIGATION.JS
// Cambio de vistas, grupos del sidebar y estado de navegación.
// ──────────────────────────────────────────────────────────

// ── SIDEBAR ──────────────────────────────────────────────
function toggleSidebar(forceOpen) {
  const shouldOpen = typeof forceOpen === 'boolean'
    ? forceOpen
    : document.body.classList.contains('sidebar-collapsed');

  document.body.classList.toggle('sidebar-collapsed', !shouldOpen);
  document.getElementById('sidebarToggle')?.setAttribute('aria-expanded', String(shouldOpen));
}

function toggleSidebarGroup(groupId) {
  const groupEl = document.getElementById(`group-${groupId}`);
  if (!groupEl) return;

  const isOpen = groupEl.classList.contains('open');
  groupEl.classList.toggle('open', !isOpen);
  groupEl.querySelector('.sb-group-toggle')?.setAttribute('aria-expanded', String(!isOpen));
}

function openSidebarGroup(groupId) {
  const groupEl = document.getElementById(`group-${groupId}`);
  if (!groupEl) return;

  groupEl.classList.add('open');
  groupEl.querySelector('.sb-group-toggle')?.setAttribute('aria-expanded', 'true');
}

function syncSidebarGroupForView(viewId) {
  if (viewId === 'dashboard' || viewId === 'materiales' || viewId === 'registros' || viewId === 'reportes' || viewId === 'ordertracking' || viewId === 'chat' || viewId === 'seguimiento' || viewId === 'config') openSidebarGroup('general');
  if (viewId === 'proveedores' || viewId === 'factura' || viewId === 'seguimientolib1' || viewId === 'lib1') openSidebarGroup('lib1');
  if (viewId === 'orden' || viewId === 'lib2' || viewId === 'lib3') openSidebarGroup('flow');
}

// ── NAVEGACIÓN ENTRE VISTAS ──────────────────────────────
let viewTransitionTimer = null;

function activateView(viewEl) {
  if (!viewEl) return;

  viewEl.classList.add('active', 'view-enter');
  window.requestAnimationFrame(() => {
    viewEl.classList.add('view-enter-active');
  });

  window.setTimeout(() => {
    viewEl.classList.remove('view-enter', 'view-enter-active');
  }, 240);
}

function go(id) {
  const currentViewEl = document.querySelector('.view.active');
  const currentView = currentViewEl?.id?.replace('view-', '');
  const viewId = id;
  const nextViewEl = document.getElementById('view-' + viewId);
  if (!nextViewEl) return;

  if (currentView && currentView !== id && typeof window.shouldConfirmNavigation === 'function' && window.shouldConfirmNavigation()) {
    const ok = confirm('Tienes cambios sin guardar. ¿Deseas salir de esta vista?');
    if (!ok) return;
  }

  if (viewTransitionTimer) {
    clearTimeout(viewTransitionTimer);
    viewTransitionTimer = null;
  }

  document.querySelectorAll('.nav, .flow-nav').forEach(n => n.classList.remove('active'));
  syncSidebarGroupForView(id);

  const T = { dashboard:'PRINCIPAL', ordertracking:'SEGUIMIENTO DE ÓRDENES', chat:'CHAT INTERNO', materiales:'MATERIALES', proveedores:'CREACIÓN DE PROVEEDORES', factura:'CREAR FACTURA', seguimientolib1:'SEGUIMIENTO DE ÓRDENES LIB 1', lib1:'LIB-1 · RECEPCIÓN DE MATERIAL', orden:'ORDEN DE FABRICACIÓN', lib2:'LIB-2 · SOLDADURA Y MÉTRICA', lib3:'LIB-3 · ENSAMBLE FINAL', registros:'REGISTROS', reportes:'REPORTES PDF', seguimiento:'SEGUIMIENTO PNC', config:'CONFIGURACIÓN' };
  document.getElementById('tb-title').textContent = T[id] || id.toUpperCase();

  // nav highlight
  document.querySelectorAll('.nav').forEach(n => {
    const t = n.textContent.toLowerCase();
    if ((id==='dashboard' && t.includes('inicio')) ||
        (id==='ordertracking' && t.includes('seguimiento') && !t.includes('pnc')) ||
        (id==='materiales' && t.includes('materiales')) ||
        (id==='proveedores' && t.includes('proveedores')) ||
        (id==='factura' && t.includes('factura')) ||
        (id==='lib1' && n.id === 'btn-nav-lib1-parent') ||
        (id==='seguimientolib1' && n.id === 'btn-nav-seguimiento-lib1') ||
        (id==='registros' && t.includes('registros')) ||
        (id==='reportes' && t.includes('reportes')) ||
        (id==='chat' && t.includes('chat')) ||
        (id==='seguimiento' && t.includes('seguimiento') && t.includes('pnc')) ||
        (id==='config' && t.includes('configuración')))
      n.classList.add('active');
  });
  document.querySelectorAll('.flow-nav').forEach(n => {
    const t = n.textContent.toLowerCase();
    if ((id==='orden'&&t.includes('orden'))||(id==='lib2'&&t.includes('lib-2'))||(id==='lib3'&&t.includes('lib-3')))
      n.classList.add('active');
  });

  document.querySelectorAll('.nav, .flow-nav').forEach(n => {
    if (n.classList.contains('active')) {
      n.setAttribute('aria-current', 'page');
    } else {
      n.removeAttribute('aria-current');
    }
  });

  if (!currentViewEl || currentView === id) {
    document.querySelectorAll('.view').forEach(v => {
      if (v !== nextViewEl) v.classList.remove('active', 'view-leave', 'view-enter', 'view-enter-active');
    });
    activateView(nextViewEl);
    if (id === 'ordertracking' && typeof renderOrderTracking === 'function') renderOrderTracking();
    if (id === 'seguimientolib1' && typeof renderLib1Tracking === 'function') renderLib1Tracking();
    if (id === 'chat' && typeof renderChat === 'function') renderChat();
    if (id === 'factura' && typeof onFacturaViewOpen === 'function') onFacturaViewOpen();
  } else {
    currentViewEl.classList.remove('view-enter', 'view-enter-active');
    currentViewEl.classList.add('view-leave');
    viewTransitionTimer = window.setTimeout(() => {
      currentViewEl.classList.remove('active', 'view-leave');
      document.querySelectorAll('.view').forEach(v => {
        if (v !== nextViewEl) v.classList.remove('active', 'view-leave', 'view-enter', 'view-enter-active');
      });
      activateView(nextViewEl);
      if (id === 'ordertracking' && typeof renderOrderTracking === 'function') renderOrderTracking();
      if (id === 'seguimientolib1' && typeof renderLib1Tracking === 'function') renderLib1Tracking();
      if (id === 'chat' && typeof renderChat === 'function') renderChat();
      if (id === 'factura' && typeof onFacturaViewOpen === 'function') onFacturaViewOpen();
      viewTransitionTimer = null;
    }, 180);
  }

  const parentNav = document.getElementById('btn-nav-seguimiento-lib1');
  const parentToggle = document.getElementById('btn-nav-seguimiento-lib1-toggle');
  const submenu = document.getElementById('seguimientolib1-submenu');
  if (parentNav) {
    parentNav.classList.toggle('active', id === 'lib1' || id === 'seguimientolib1');
  }
  if (parentToggle) {
    parentToggle.classList.toggle('open', id === 'lib1' || id === 'seguimientolib1');
    parentToggle.setAttribute('aria-expanded', String(id === 'lib1' || id === 'seguimientolib1'));
  }
  if (submenu) {
    submenu.classList.toggle('visible', id === 'lib1' || id === 'seguimientolib1');
  }

  if (typeof window.isRememberLastViewEnabled === 'function' && window.isRememberLastViewEnabled()) {
    localStorage.setItem('apt-last-view', id);
  }
}

function toggleSeguimientoLib1Submenu(forceState) {
  const toggle = document.getElementById('btn-nav-seguimiento-lib1-toggle');
  const submenu = document.getElementById('seguimientolib1-submenu');
  if (!toggle || !submenu) return;
  const shouldOpen = typeof forceState === 'boolean' ? forceState : !toggle.classList.contains('open');
  toggle.classList.toggle('open', shouldOpen);
  submenu.classList.toggle('visible', shouldOpen);
  toggle.setAttribute('aria-expanded', String(shouldOpen));
}

