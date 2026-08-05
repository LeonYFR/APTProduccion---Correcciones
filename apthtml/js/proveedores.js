//prueba de comentario
(function(){
  let initialized = false;
  let currentList = [];
  let proveedores = [];
  let searchTimer = null;
  let currentPage = 1;
  let pageSize = 10;
  let currentSearch = '';
  let resumenProveedores = {
    total_proveedores: 0,
    total_activos: 0
  };
  let providersWorkspace = null;
  let provDetailPane = null;
  let closeDetailPane = null;
  let openDetailPane = null;
  let detailUserClosed = false;

  function getProveedoresController(){
    return window.APT?.controller?.recepcion?.proveedores;
  }

  function statusClass(state){
    const value = (state || '').toLowerCase();
    if(value.includes('inactivo')) return 'badge-muted';
    if(value.includes('activo')) return 'badge-success';
    if(value.includes('pend')) return 'badge-warning';
    return 'badge-muted';
  }

  function escapeHtml(value){
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function getNextProviderId(){
    const maxCode = proveedores.reduce((max, p) => {
      const code = Number(p.code) || 0;
      return code > max ? code : max;
    }, 0);
    return String(maxCode + 1);
  }

  function formatDateWithDay(dateString){
    const date = dateString ? new Date(dateString) : new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Intl.DateTimeFormat('es-ES', options).format(date);
  }

  function initials(name, code){
    const words = (name || '').replace(/S\.?A\.?|DE|C\.?V\.?/gi, '').trim().split(/\s+/).filter(Boolean);
    if(words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return 'C' + (code || '1');
  }

  function renderStats(){
    const total = Number(resumenProveedores.total_proveedores || 0);
    const activos = Number(resumenProveedores.total_activos || 0);
    const facturas = proveedores.filter(p => (p.invoices || []).length > 0).length;
    const pct = total ? Math.round((activos / total) * 100) : 0;

    const set = (id, value) => {
      const el = document.getElementById(id);
      if(el) el.textContent = value;
    };

    set('stat-total', total);
    set('stat-activos', activos);
    set('stat-activos-sub', pct + '% del total');
    set('stat-facturas', facturas);
  }

  function renderTable(list){
    const tbody = document.querySelector('#provTable tbody');
    const showing = document.getElementById('provShowing');
    if(!tbody) return;

    currentList = list.slice();
    tbody.innerHTML = '';

    if(!list.length){
      tbody.innerHTML = `
        <tr>
          <td colspan="9" class="invoice-empty">Sin proveedores para mostrar</td>
        </tr>
      `;
      if(showing) showing.textContent = 'Sin proveedores para mostrar';
      return;
    }

    list.forEach((p, index) => {
      const tr = document.createElement('tr');
      tr.dataset.id = p.id;
      tr.innerHTML = `
        <td>${escapeHtml(p.code)}</td>
        <td>${escapeHtml(p.name)}</td>
        <td>${escapeHtml(p.address)}</td>
        <td>${escapeHtml(p.city)}</td>
        <td>${escapeHtml(p.region)}</td>
        <td>${escapeHtml(p.phone)}</td>
        <td><span class="row-badge ${statusClass(p.state)}">${escapeHtml(p.state)}</span></td>
        <td>
          <div class="row-actions">
            <button class="action-btn" type="button" title="Ver proveedor" aria-label="Ver proveedor"><span class="icon-eye" aria-hidden="true"></span></button>
            <button class="action-btn" type="button" title="Editar proveedor" aria-label="Editar proveedor"><span class="icon-edit" aria-hidden="true"></span></button>
            <button class="action-btn action-delete" type="button" title="Eliminar proveedor" aria-label="Eliminar proveedor"><span class="icon-delete" aria-hidden="true"></span></button>
          </div>
        </td>
      `;

      tr.addEventListener('click', () => showDetail(p));

      const btns = tr.querySelectorAll('.action-btn');
      if(btns[0]) btns[0].addEventListener('click', (e) => { e.stopPropagation(); showDetail(p); });
      if(btns[1]) btns[1].addEventListener('click', (e) => { e.stopPropagation(); openEditProviderModal(p); });
      if(btns[2]) btns[2].addEventListener('click', (e) => { e.stopPropagation(); deleteProvider(p); });

      tbody.appendChild(tr);
    });

    if(showing) {
      const statusFilter = document.getElementById('provStatusFilter')?.value || '';
      if(currentSearch || statusFilter){
        showing.textContent = list.length
          ? `Mostrando ${list.length} proveedores encontrados`
          : 'Sin proveedores para mostrar';
      } else {
        const total = Number(resumenProveedores.total_proveedores || 0);
        const inicio = list.length ? ((currentPage - 1) * pageSize) + 1 : 0;
        const fin = list.length ? inicio + list.length - 1 : 0;
        showing.textContent = list.length
          ? `Mostrando ${inicio} a ${fin} de ${total} proveedores`
          : 'Sin proveedores para mostrar';
      }
    }
  }

  function renderPagination(){
    const prev = document.getElementById('provPrevPage');
    const next = document.getElementById('provNextPage');
    const current = document.getElementById('provCurrentPage');
    const total = Number(resumenProveedores.total_proveedores || 0);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const searching = Boolean(currentSearch);

    if(current) current.textContent = String(currentPage);
    if(prev) prev.disabled = searching || currentPage <= 1;
    if(next) next.disabled = searching || currentPage >= totalPages;
  }

  function markSelected(providerId){
    document.querySelectorAll('#provTable tbody tr').forEach(row => {
      row.classList.toggle('selected', String(row.dataset.id) === String(providerId));
    });
  }

  async function showDetail(p){
    const set = (id, value) => {
      const el = document.getElementById(id);
      if(el) el.textContent = value || '';
    };

    set('provAvatar', initials(p.name, p.code));
    set('provName', p.name);
    set('provDesc', p.desc);
    set('provCode', p.code);
    set('provAddress', p.address);
    set('provCity', p.city);
    set('provState', p.region);
    set('provPhone', p.phone);
    set('provDate', p.date);

    const statusEls = [document.getElementById('provStatus'), document.getElementById('provStatusInline')];
    statusEls.forEach(el => {
      if(!el) return;
      el.textContent = p.state || '';
      el.className = 'badge ' + statusClass(p.state);
    });

    const invList = document.getElementById('provInvoices');
    if(invList){
      invList.innerHTML = '<li class="invoice-empty">Cargando facturas...</li>';
    }

    const detail = document.getElementById('provDetail');
    if(detail) detail.dataset.current = p.id;

    const openHistory = async () => {
      await loadInvoicesForProvider(p);
      openInvoicesModal(p);
    };
    const top = document.getElementById('provInvoicesAllTop');
    const bottom = document.getElementById('provInvoicesAllBottom');
    if(top) top.onclick = openHistory;
    if(bottom) bottom.onclick = openHistory;

    markSelected(p.id);
    openDetailPane();
    await loadInvoicesForProvider(p);
    renderInvoices(p);
  }

  function renderInvoices(p){
    const invList = document.getElementById('provInvoices');
    if(!invList) return;

    invList.innerHTML = '';
    (p.invoices || []).forEach(inv => {
      const li = document.createElement('li');
      li.className = 'invoice-item';
      li.innerHTML = `
        <span class="invoice-icon"><span class="icon-file" aria-hidden="true"></span></span>
        <span class="invoice-id">${escapeHtml(inv.id)}</span>
        <span class="invoice-date">${escapeHtml(inv.date)}</span>
        <span class="invoice-amt">${escapeHtml(inv.amount)}</span>
      `;
      invList.appendChild(li);
    });

    if((p.invoices || []).length === 0) {
      invList.innerHTML = '<li class="invoice-empty">Sin facturas recientes</li>';
    }
  }

  async function loadInvoicesForProvider(p){
    if(!p || p.invoicesLoaded) return;
    try {
      p.invoices = await getProveedoresController().listarFacturas(p.id);
      p.invoicesLoaded = true;
    } catch (error) {
      console.error(error);
      p.invoices = [];
      p.invoicesLoaded = true;
    }
  }

  function getFilteredList(){
    const search = document.getElementById('provSearch');
    const filter = document.getElementById('provStatusFilter');
    const q = search ? search.value.trim().toLowerCase() : '';
    const status = filter ? filter.value : '';

    return proveedores.filter(p => {
      const text = [p.code, p.name, p.address, p.city, p.region, p.phone].join(' ').toLowerCase();
      const matchesSearch = !q || text.includes(q);
      const matchesStatus = !status || p.state === status.toUpperCase();
      return matchesSearch && matchesStatus;
    });
  }

  function refresh(){
    const filtered = getFilteredList();
    renderStats();
    renderTable(filtered);
    renderPagination();
    if(filtered.length && !detailUserClosed) showDetail(filtered[0]);
  }

  async function loadProviders(search = ''){
    try {
      const query = search.trim();
      currentSearch = query;
      const controller = getProveedoresController();
      const skip = (currentPage - 1) * pageSize;
      const [lista, resumen] = await Promise.all([
        query
          ? controller.buscar(query)
          : controller.listar(skip, pageSize),
        controller.obtenerResumen()
      ]);
      proveedores = lista;
      resumenProveedores = resumen;
      refresh();
      // poblar select de proveedor en la vista de factura si existe
      try{
        const provSelect = document.getElementById('factura-provider');
        if(provSelect){
          provSelect.innerHTML = '<option value="">Seleccione proveedor</option>' + (proveedores.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join(''));
        }
      }catch(e){ console.warn('No se pudo poblar select factura-provider', e); }
    } catch (error) {
      console.error(error);
      proveedores = [];
      renderStats();
      renderTable([]);
      renderPagination();
      const invList = document.getElementById('provInvoices');
      if(invList) invList.innerHTML = '<li class="invoice-empty">No se pudo conectar con el backend</li>';
    }
  }

  function init(){
    if(!document.getElementById('provTable')) return;
    if(initialized) return;
    initialized = true;

    const search = document.getElementById('provSearch');
    const filter = document.getElementById('provStatusFilter');
    const newBtn = document.getElementById('btnNewProveedor');
    const closeDetail = document.querySelector('.detail-close');
    providersWorkspace = document.querySelector('.providers-workspace');
    provDetailPane = document.getElementById('provDetail');
    const pageSizeSelect = document.getElementById('provPageSize');
    const prevPage = document.getElementById('provPrevPage');
    const nextPage = document.getElementById('provNextPage');

    if(search) search.addEventListener('input', () => {
      clearTimeout(searchTimer);
      currentPage = 1;
      searchTimer = setTimeout(() => loadProviders(search.value), 250);
    });
    if(filter) {
      const filterWrapper = filter.closest('.fs-animated') || filter.parentElement;
      filter.addEventListener('change', () => {
        refresh();
        filterWrapper?.classList.remove('open');
      });
      filter.addEventListener('pointerdown', () => filterWrapper?.classList.add('open'));
      filter.addEventListener('focus', () => filterWrapper?.classList.add('open'));
      filter.addEventListener('blur', () => filterWrapper?.classList.remove('open'));
      filter.addEventListener('keydown', event => {
        if (event.key === 'Escape' || event.key === 'Tab') {
          filterWrapper?.classList.remove('open');
        }
      });
      document.addEventListener('click', event => {
        if (!filterWrapper?.contains(event.target)) {
          filterWrapper?.classList.remove('open');
        }
      });
    }
    if(pageSizeSelect) pageSizeSelect.addEventListener('change', () => {
      pageSize = Number(pageSizeSelect.value) || 10;
      currentPage = 1;
      loadProviders(currentSearch);
    });
    if(prevPage) prevPage.addEventListener('click', () => {
      if(currentPage <= 1 || currentSearch) return;
      currentPage -= 1;
      loadProviders();
    });
    if(nextPage) nextPage.addEventListener('click', () => {
      const totalPages = Math.max(
        1,
        Math.ceil(Number(resumenProveedores.total_proveedores || 0) / pageSize)
      );
      if(currentPage >= totalPages || currentSearch) return;
      currentPage += 1;
      loadProviders();
    });

    closeDetailPane = () => {
      if(provDetailPane) provDetailPane.classList.add('is-hidden');
      if(providersWorkspace) providersWorkspace.classList.add('detail-closed');
      detailUserClosed = true;
    };

    openDetailPane = () => {
      if(provDetailPane) provDetailPane.classList.remove('is-hidden');
      if(providersWorkspace) providersWorkspace.classList.remove('detail-closed');
      detailUserClosed = false;
    };

    window._provOpenDetailPane = openDetailPane;
    window._provCloseDetailPane = closeDetailPane;

    if(newBtn) newBtn.addEventListener('click', () => openNewProviderModal());
    if(closeDetail) closeDetail.addEventListener('click', closeDetailPane);

    if(provDetailPane) provDetailPane.classList.add('is-hidden');
    if(providersWorkspace) providersWorkspace.classList.add('detail-closed');

    loadProviders();
  }

  function openInvoicesModal(p){
    const overlay = document.createElement('div');
    overlay.className = 'prov-modal-overlay';

    const invoices = (p.invoices || []).map(inv => `
      <div class="hist-card"><div class="label">${inv.id}</div><div class="value">${inv.date} · ${inv.amount}</div></div>
    `).join('') || '<div class="hist-card"><div class="label">Facturas</div><div class="value">Sin facturas recientes</div></div>';

    overlay.innerHTML = `
      <div class="prov-modal history" role="dialog" aria-modal="true">
        <div class="prov-modal-hdr">
          <strong>Historial de ${p.name}</strong>
          <button class="prov-modal-close" type="button" aria-label="Cerrar">x</button>
        </div>
        <div class="prov-modal-body">
          <div class="hist-grid">
            <div class="hist-card"><div class="label">Codigo</div><div class="value">${p.code}</div></div>
            <div class="hist-card"><div class="label">Estado proveedor</div><div class="value">${p.state}</div></div>
            <div class="hist-card"><div class="label">Ciudad</div><div class="value">${p.city}</div></div>
            <div class="hist-card"><div class="label">Telefono</div><div class="value">${p.phone}</div></div>
            ${invoices}
          </div>
        </div>
        <div class="prov-modal-actions">
          <button class="btn-ghost prov-modal-close" type="button">Cerrar</button>
          <button class="btn-pdf" type="button">PDF</button>
          <button class="btn-orange" id="goto-records" type="button">Ir a Registros</button>
        </div>
      </div>`;

    document.body.appendChild(overlay);
    openAnimatedModal(overlay);

    overlay.querySelectorAll('.prov-modal-close').forEach(btn => btn.addEventListener('click', () => closeAnimatedModal(overlay)));
    const pdfBtn = overlay.querySelector('.btn-pdf');
    if(pdfBtn) pdfBtn.addEventListener('click', () => alert('Generar PDF - ' + p.name));
    const goto = overlay.querySelector('#goto-records');
    if(goto) goto.addEventListener('click', () => { closeAnimatedModal(overlay); go('registros'); });
  }

  function openAnimatedModal(overlay){
    const modal = overlay.querySelector('.prov-modal');
    requestAnimationFrame(() => {
      overlay.classList.add('open');
      if(modal) modal.classList.add('open');
    });
  }

  function closeAnimatedModal(overlay){
    const modal = overlay.querySelector('.prov-modal');
    overlay.classList.remove('open');
    if(modal) modal.classList.remove('open');
    overlay.addEventListener('transitionend', () => overlay.remove(), { once: true });
    setTimeout(() => { if(document.body.contains(overlay)) overlay.remove(); }, 600);
  }

  function openProviderFormModal(provider){
    const overlay = document.createElement('div');
    overlay.className = 'prov-modal-overlay';

    const title = provider ? 'Editar proveedor' : 'Nuevo proveedor';
    const submitText = 'Guardar proveedor';

    const todayIso = new Date().toISOString().slice(0, 10);
    const nextCode = provider?.code || 'Automatico';
    const autoDate = formatDateWithDay(todayIso);
    
    const values = {
      code: nextCode,
      name: provider?.name || '',
      address: provider?.address || '',
      city: provider?.city || '',
      cityId: provider?.cityId || '',
      region: provider?.region || '',
      regionId: provider?.regionId || '',
      country: provider?.country || '',
      countryId: provider?.countryId || '',
      phone: provider?.phone || '',
      state: provider?.state || 'ACTIVO',
      date: provider?.date ? provider.date : todayIso
    };

    const initialValues = { ...values };

    const formatDateValue = (value) => {
      if(!value) return '';
      const parts = String(value).split(/[\/\-.]/);
      if(parts.length === 3){
        return `${parts[2].padStart(4,'0')}-${parts[1].padStart(2,'0')}-${parts[0].padStart(2,'0')}`;
      }
      if(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return value;
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? value : date.toISOString().slice(0, 10);
    };

    const cityOptions = ['','Ciudad de México','Ecatepec de Morelos','Guadalajara','Monterrey'];
    const regionOptions = ['','Estado de México','Ciudad de México','Jalisco','Nuevo León'];

    const buildOptions = (options, value) => {
      const normalized = String(value || '').trim();
      const html = options.map(opt =>
        `<option value="${escapeHtml(opt)}" ${opt === normalized ? 'selected' : ''}>${escapeHtml(opt || 'Seleccione ciudad/municipio')}</option>`
      ).join('');
      if(normalized && !options.includes(normalized)){
        return `<option value="${escapeHtml(normalized)}" selected>${escapeHtml(normalized)}</option>` + html;
      }
      return html;
    };

    overlay.innerHTML = `
      <div class="prov-modal" role="dialog" aria-modal="true">
        <div class="prov-modal-hdr">
          <div>
            <strong>${title}</strong>
            <p class="prov-modal-desc">Registra la información del proveedor de materiales y suministros.</p>
          </div>
          <button class="prov-modal-close" type="button" aria-label="Cerrar">×</button>
        </div>

        <div class="prov-modal-body">
          <div class="prov-form-grid">
            <div class="prov-form-field">
              <label for="provFormCode"><span class="field-icon"><img src="assets/iconos/iconosflat/browser.png" alt="Icono código"></span>Código</label>
              <input id="provFormCode" type="text" value="${escapeHtml(values.code)}" autocomplete="off" readonly>
            </div>

            <div class="prov-form-field">
              <label for="provFormName"><span class="field-icon"><img src="assets/iconos/iconosflat/business-and-trade%20(1).png" alt="Icono empresa"></span>Empresa</label>
              <input id="provFormName" type="text" value="${escapeHtml(values.name)}" autocomplete="off">
            </div>

            <div class="prov-form-field full">
              <label for="provFormAddress"><span class="field-icon"><img src="assets/iconos/iconosflat/pin.png" alt="Icono dirección"></span>Dirección</label>
              <input id="provFormAddress" type="text" value="${escapeHtml(values.address)}" autocomplete="off">
            </div>

            <div class="prov-form-field">
              <label for="provFormCountry"><span class="field-icon"><img src="assets/iconos/iconosflat/country.png" alt="Icono país"></span>País</label>
              <select id="provFormCountry">
                <option value="">Seleccione país</option>
              </select>
            </div>

            <div class="prov-form-field">
              <label for="provFormRegion"><span class="field-icon"><img src="assets/iconos/iconosflat/escudo-medieval.png" alt="Icono estado"></span>Estado</label>
              <select id="provFormRegion" disabled>
                <option value="">Seleccione país primero</option>
              </select>
            </div>

            <div class="prov-form-field">
              <label for="provFormCity"><span class="field-icon"><img src="assets/iconos/iconosflat/pin.png" alt="Icono ciudad"></span>Ciudad/Municipio</label>
              <select id="provFormCity" disabled>
                <option value="">Seleccione estado primero</option>
              </select>
            </div>

            <div class="prov-form-field">
              <label for="provFormPhone"><span class="field-icon"><img src="assets/iconos/iconosflat/phone-call.png" alt="Icono teléfono"></span>Teléfono</label>
              <input id="provFormPhone" type="text" value="${escapeHtml(values.phone)}">
            </div>

            <div class="prov-form-field">
              <label><span class="field-icon"><img src="assets/iconos/iconosflat/escudo-medieval.png" alt="Icono escudo medieval proveedor"></span>Estado proveedor</label>
              <div class="segmented-control" role="group" aria-label="Estado proveedor">
                <button type="button" class="seg-btn ${values.state === 'ACTIVO' ? 'active' : ''}" data-value="ACTIVO">ACTIVO</button>
                <button type="button" class="seg-btn ${values.state === 'INACTIVO' ? 'active' : ''}" data-value="INACTIVO">INACTIVO</button>
              </div>
              <input id="provFormState" type="hidden" value="${escapeHtml(values.state)}">
            </div>

            <div class="prov-form-field">
              <label for="provFormDate"><span class="field-icon"><img src="assets/iconos/iconosflat/calendar.png" alt="Icono fecha"></span>Fecha de registro</label>
              <div class="date-display">${autoDate}</div>
              <input id="provFormDate" type="date" value="${formatDateValue(values.date)}" hidden>
            </div>
          </div>
        </div>

        <div class="prov-modal-actions">
          <button class="btn-ghost prov-modal-close" type="button">Cancelar</button>
          <button class="btn btn-secondary" type="button" id="provFormClear">Limpiar</button>
          <button class="btn-pri" id="provFormSubmit" type="button">${submitText}</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    openAnimatedModal(overlay);

    const form = {
      code: overlay.querySelector('#provFormCode'),
      name: overlay.querySelector('#provFormName'),
      address: overlay.querySelector('#provFormAddress'),
      city: overlay.querySelector('#provFormCity'),
      region: overlay.querySelector('#provFormRegion'),
      country: overlay.querySelector('#provFormCountry'),
      phone: overlay.querySelector('#provFormPhone'),
      state: overlay.querySelector('#provFormState'),
      date: overlay.querySelector('#provFormDate')
    };

    const statusButtons = overlay.querySelectorAll('.segmented-control .seg-btn');
    const setStatusValue = (value) => {
      if(form.state) form.state.value = value;
      statusButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.value === value));
    };

    statusButtons.forEach(btn => btn.addEventListener('click', () => setStatusValue(btn.dataset.value)));

    const controller = getProveedoresController();

    const setSelectOptions = (select, items, placeholder, valueKey, labelKey, selectedValue = '') => {
      const selected = String(selectedValue || '');
      select.innerHTML = `<option value="">${escapeHtml(placeholder)}</option>` + items.map(item => {
        const value = String(item[valueKey] ?? '');
        const label = String(item[labelKey] ?? '');
        return `<option value="${escapeHtml(value)}" ${value === selected ? 'selected' : ''}>${escapeHtml(label)}</option>`;
      }).join('');
    };

    const resetEstados = (placeholder = 'Seleccione pais primero') => {
      form.region.innerHTML = `<option value="">${escapeHtml(placeholder)}</option>`;
      form.region.disabled = true;
      resetCiudades();
    };

    const resetCiudades = (placeholder = 'Seleccione estado primero') => {
      form.city.innerHTML = `<option value="">${escapeHtml(placeholder)}</option>`;
      form.city.disabled = true;
    };

    const cargarCiudades = async (estadoId, selectedCityId = '') => {
      resetCiudades(estadoId ? 'Cargando ciudades...' : 'Seleccione estado primero');
      if(!estadoId) return;
      const ciudades = await controller.listarCiudades(estadoId);
      setSelectOptions(
        form.city,
        ciudades,
        'Seleccione ciudad/municipio',
        'idCiudad',
        'nombre_ciudad',
        selectedCityId
      );
      form.city.disabled = false;
    };

    const cargarEstados = async (paisId, selectedEstadoId = '', selectedCityId = '') => {
      resetEstados(paisId ? 'Cargando estados...' : 'Seleccione pais primero');
      if(!paisId) return;
      const estados = await controller.listarEstados(paisId);
      setSelectOptions(
        form.region,
        estados,
        'Seleccione estado',
        'idEstado',
        'nombre_estado',
        selectedEstadoId
      );
      form.region.disabled = false;
      if(selectedEstadoId) await cargarCiudades(selectedEstadoId, selectedCityId);
    };

    const cargarPaises = async (selectedPaisId = '', selectedEstadoId = '', selectedCityId = '') => {
      form.country.disabled = true;
      form.country.innerHTML = '<option value="">Cargando paises...</option>';
      resetEstados();
      const paises = await controller.listarPaises();
      setSelectOptions(
        form.country,
        paises,
        'Seleccione pais',
        'idPais',
        'nombre_pais',
        selectedPaisId
      );
      form.country.disabled = false;
      if(selectedPaisId) await cargarEstados(selectedPaisId, selectedEstadoId, selectedCityId);
    };

    if(!provider && form.code){
      controller.obtenerSiguienteCodigo()
        .then(data => {
          form.code.value = String(data.codigo_proveedor ?? 'Automatico');
        })
        .catch(error => console.warn('No se pudo obtener el siguiente codigo', error));
    }

    cargarPaises(values.countryId, values.regionId, values.cityId)
      .catch(error => {
        console.error(error);
        form.country.innerHTML = '<option value="">No se pudieron cargar paises</option>';
      });

    form.country.addEventListener('change', () => {
      cargarEstados(form.country.value).catch(error => {
        console.error(error);
        resetEstados('No se pudieron cargar estados');
      });
    });

    form.region.addEventListener('change', () => {
      cargarCiudades(form.region.value).catch(error => {
        console.error(error);
        resetCiudades('No se pudieron cargar ciudades');
      });
    });

    const resetForm = async () => {
      form.name.value = initialValues.name;
      form.address.value = initialValues.address;
      form.phone.value = initialValues.phone;
      const dateDisplay = overlay.querySelector('.date-display');
      if(dateDisplay) dateDisplay.textContent = formatDateWithDay(initialValues.date || todayIso);
      form.date.value = formatDateValue(initialValues.date || todayIso);
      setStatusValue(initialValues.state);
      await cargarPaises(initialValues.countryId, initialValues.regionId, initialValues.cityId);
    };

    overlay.querySelector('#provFormClear')?.addEventListener('click', resetForm);

    const closeButtons = overlay.querySelectorAll('.prov-modal-close');
    closeButtons.forEach(btn => btn.addEventListener('click', () => closeAnimatedModal(overlay)));

    const submitButton = overlay.querySelector('#provFormSubmit');
    if(submitButton){
      submitButton.addEventListener('click', async () => {
        const nombre = String(form.name.value || '').trim();
        const direccion = String(form.address.value || '').trim();
        const telefono = String(form.phone.value || '').trim();
        const paisId = String(form.country.value || '').trim();
        const estadoId = String(form.region.value || '').trim();
        const ciudadId = Number(form.city.value || 0);
        const estadoProveedor = String(form.state.value || 'ACTIVO') === 'INACTIVO'
          ? 'I'
          : 'A';

        if(!nombre || !direccion || !telefono){
          alert('Empresa, direccion y telefono son obligatorios.');
          return;
        }

        if(!paisId || !estadoId || !ciudadId){
          alert('Seleccione pais, estado y ciudad antes de guardar.');
          return;
        }

        const payload = {
          nombre_proveedor: nombre,
          direccion,
          telefono,
          id_ciudad: ciudadId,
          estado_proveedor: estadoProveedor
        };

        if(provider){
          payload.codigo_proveedor = Number(form.code.value || provider.code || 0);
        }

        submitButton.disabled = true;
        submitButton.textContent = provider ? 'Guardando...' : 'Guardando...';
        try {
          if(provider){
            await controller.actualizar(provider.id, payload);
          } else {
            await controller.crear(payload);
          }
          closeAnimatedModal(overlay);
          await loadProviders(currentSearch);
        } catch (error) {
          console.error(error);
          alert('Error al guardar proveedor. Verifique la conexion.');
        } finally {
          submitButton.disabled = false;
          submitButton.textContent = submitText;
        }
      });
    }
  }

  function openNewProviderModal(){
    openProviderFormModal(null);
  }

  function openEditProviderModal(provider){
    openProviderFormModal(provider);
  }

  function deleteProvider(p){
    alert('La eliminaci&oacute;n de ' + p.name + ' se conectara en el siguiente paso.');
  }

  if(document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(init, 200);
  else document.addEventListener('DOMContentLoaded', init);

  if(window.__viewsReady && typeof window.__viewsReady.then === 'function'){
    window.__viewsReady.then(init).catch((error) => {
      console.error('No se pudo inicializar la vista de proveedores:', error);
    });
  }

  window.initProveedores = init;
  window._prov_proveedores = proveedores;
  window._prov_renderStats = renderStats;
  window._prov_renderTable = renderTable;
  window._prov_showDetail = showDetail;
})();
