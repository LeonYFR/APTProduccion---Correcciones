// Invoice Modal Handler
(function() {
  let initialized = false;

  function initInvoiceModal() {
    if (initialized) return;
    const modal = document.getElementById('modalNewInvoice');
    const openBtn = document.getElementById('btnNewInvoice');
    const closeBtn = modal?.querySelector('.modal-close');
    const cancelBtn = document.getElementById('modalCancelBtn');
    const clearBtn = document.getElementById('modalClearBtn');
    const saveBtn = document.getElementById('modalSaveBtn');
    const form = document.getElementById('formNewInvoice');
    const addMaterialBtn = document.querySelector('.add-material');
    const materialsTableBody = document.getElementById('materialsTableBody');

    if (!modal) return;
    const dialog = modal.querySelector('.modal-dialog');
    if (!dialog) return;
    modal.style.display = 'none';
    initialized = true;

    function closeModal() {
      const overlay = document.body.querySelector('.prov-modal-overlay');
      if (overlay) {
        closeAnimatedModal(overlay);
      }
    }

    function openModal() {
      if (!dialog) return;
      const overlay = document.createElement('div');
      overlay.className = 'prov-modal-overlay';

      const wrapper = document.createElement('div');
      wrapper.className = 'prov-modal invoice-modal';
      wrapper.setAttribute('role', 'dialog');
      wrapper.setAttribute('aria-modal', 'true');
      wrapper.appendChild(dialog);

      overlay.appendChild(wrapper);
      document.body.appendChild(overlay);

      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) {
          closeAnimatedModal(overlay);
        }
      });

      document.body.style.overflow = 'hidden';
      updateSummary();
      openAnimatedModal(overlay);
    }

    function openAnimatedModal(overlay) {
      requestAnimationFrame(() => {
        overlay.classList.add('open');
        const modalBox = overlay.querySelector('.prov-modal');
        if (modalBox) modalBox.classList.add('open');
      });
    }

    function closeAnimatedModal(overlay) {
      const modalBox = overlay.querySelector('.prov-modal');
      overlay.classList.remove('open');
      if (modalBox) modalBox.classList.remove('open');
      overlay.addEventListener('transitionend', () => {
        if (dialog) {
          modal.appendChild(dialog);
        }
        overlay.remove();
      }, { once: true });
      setTimeout(() => {
        if (document.body.contains(overlay)) {
          if (dialog) modal.appendChild(dialog);
          overlay.remove();
        }
      }, 600);
      document.body.style.overflow = '';
    }

    if (openBtn) {
      openBtn.addEventListener('click', openModal);
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    const backdrop = modal.querySelector('.modal-backdrop');
    if (backdrop) backdrop.addEventListener('click', closeModal);

    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        if (form) form.reset();
        const invoiceTotal = document.getElementById('invoiceTotal');
        if (invoiceTotal) invoiceTotal.value = '0.00';
        const descTextarea = document.getElementById('invoiceDescription');
        if (descTextarea) {
          const counter = descTextarea.parentElement.querySelector('.char-count .current');
          if (counter) counter.textContent = '0';
        }
        updateSummary();
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', function() {
        if (form && form.checkValidity()) {
          console.log('Form submitted');
          closeModal();
          form.reset();
          updateSummary();
        } else {
          alert('Por favor completa los campos obligatorios');
        }
      });
    }

    const descTextarea = document.getElementById('invoiceDescription');
    if (descTextarea) {
      descTextarea.addEventListener('input', function() {
        const charCount = this.value.length;
        const counter = this.parentElement.querySelector('.char-count .current');
        if (counter) counter.textContent = charCount;
      });
    }

    const summaryMaterialsCount = document.getElementById('summaryMaterialsCount');
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryIVA = document.getElementById('summaryIVA');
    const summaryTotal = document.getElementById('summaryTotal');
    const invoiceSummaryTotal = document.getElementById('invoiceSummaryTotal');

    function formatCurrency(value) {
      return `$ ${parseFloat(value || 0).toFixed(2)}`;
    }

    function calculateTotal() {
      const subtotal = parseFloat(document.getElementById('invoiceSubtotal')?.value) || 0;
      const extras = parseFloat(document.getElementById('invoiceExtras')?.value) || 0;
      const iva = parseFloat(document.getElementById('invoiceIVA')?.value) || 0;
      const discount = parseFloat(document.getElementById('invoiceDiscount')?.value) || 0;
      const total = subtotal + extras + iva - discount;
      const invoiceTotal = document.getElementById('invoiceTotal');
      if (invoiceTotal) invoiceTotal.value = total.toFixed(2);
      updateSummary();
    }

    function updateSummary() {
      const subtotal = parseFloat(document.getElementById('invoiceSubtotal')?.value) || 0;
      const iva = parseFloat(document.getElementById('invoiceIVA')?.value) || 0;
      const total = parseFloat(document.getElementById('invoiceTotal')?.value) || 0;
      const materialRows = materialsTableBody ? materialsTableBody.querySelectorAll('.material-row').length : 0;

      if (summaryMaterialsCount) summaryMaterialsCount.textContent = materialRows;
      if (summarySubtotal) summarySubtotal.textContent = formatCurrency(subtotal);
      if (summaryIVA) summaryIVA.textContent = formatCurrency(iva);
      if (summaryTotal) summaryTotal.textContent = formatCurrency(total);
      if (invoiceSummaryTotal) invoiceSummaryTotal.textContent = total.toFixed(2);
    }

    ['invoiceSubtotal', 'invoiceExtras', 'invoiceIVA', 'invoiceDiscount'].forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.addEventListener('change', calculateTotal);
        element.addEventListener('input', calculateTotal);
      }
    });

    function calculateMaterialAmount(row) {
      const qtyInput = row.querySelector('.material-qty');
      const priceInput = row.querySelector('.material-price');
      const amountInput = row.querySelector('.material-amount');
      if (qtyInput && priceInput && amountInput) {
        const qty = parseFloat(qtyInput.value) || 0;
        const price = parseFloat(priceInput.value) || 0;
        amountInput.value = (qty * price).toFixed(2);
      }
    }

    function addMaterialRowListeners(row) {
      const qtyInput = row.querySelector('.material-qty');
      const priceInput = row.querySelector('.material-price');
      const removeBtn = row.querySelector('.remove-material');

      if (qtyInput) {
        qtyInput.addEventListener('input', () => {
          calculateMaterialAmount(row);
          updateSummary();
        });
      }
      if (priceInput) {
        priceInput.addEventListener('input', () => {
          calculateMaterialAmount(row);
          updateSummary();
        });
      }
      if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          row.remove();
          updateSummary();
        });
      }
    }

    document.querySelectorAll('.material-row').forEach(addMaterialRowListeners);

    if (addMaterialBtn && materialsTableBody) {
      addMaterialBtn.addEventListener('click', function(e) {
        e.preventDefault();
        const newRow = document.createElement('tr');
        newRow.className = 'material-row';
        newRow.innerHTML = `
          <td>
            <select class="material-select" aria-label="Seleccionar material">
              <option value="">Tubo 1 1/4 Cédula 30</option>
              <option value="">Perfil 2 x 1 C.18</option>
              <option value="">Solera 1/4"</option>
            </select>
          </td>
          <td><input type="number" class="material-qty" min="0" step="0.01" placeholder="0.000" aria-label="Cantidad"></td>
          <td><span class="unit">pza</span></td>
          <td>
            <div class="input-group input-currency">
              <span class="currency-symbol">$</span>
              <input type="number" class="material-price" min="0" step="0.01" placeholder="0.00" aria-label="Precio unitario">
            </div>
          </td>
          <td>
            <div class="input-group input-currency">
              <span class="currency-symbol">$</span>
              <input type="number" class="material-amount" placeholder="0.00" disabled aria-label="Importe">
            </div>
          </td>
          <td>
            <button class="action-btn action-delete remove-material" type="button" title="Eliminar material" aria-label="Eliminar material">
              <span class="icon-delete" aria-hidden="true"></span>
            </button>
          </td>
        `;
        materialsTableBody.appendChild(newRow);
        addMaterialRowListeners(newRow);
        updateSummary();
      });
    }

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
        closeModal();
      }
    });

    updateSummary();
  }

  function whenViewsReady(callback) {
    if (window.__viewsReady && typeof window.__viewsReady.then === 'function') {
      window.__viewsReady.then(callback).catch((error) => console.error('Error inicializando modal de factura:', error));
    } else if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  whenViewsReady(initInvoiceModal);
})();
