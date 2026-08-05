// ──────────────────────────────────────────────────────────
// CRITERIA.JS
// Render y captura de criterios por etapa de inspección.
// ──────────────────────────────────────────────────────────

// ── CATÁLOGOS DE SEGMENTOS ───────────────────────────────
const SEGS_SOLD = [['SI','asi'],['NO','ano'],['N/A','ana'],['REPARAR','arep'],['REUTILIZAR','areu']];
const SEGS_ENS  = [['SI','asi'],['NO','ano'],['N/A','ana'],['REPARAR','arep'],['P-N-C','arec']];

// ── RENDER DE CRITERIOS ──────────────────────────────────
function _buildGroup(items, segs) {
  return items.map(txt => {
    const btns = segs.map(([lbl, cls]) =>
      `<button class="seg" data-cls="${cls}" onclick="setCritSeg(this)">${lbl}</button>`
    ).join('');
    return `<div class="cr-row"><span class="cr-txt">${txt}</span><div class="segs">${btns}</div></div>`;
  }).join('');
}

function renderCriteria() {
  const sold  = document.getElementById('c-sold');
  const met   = document.getElementById('c-met');
  const recub = document.getElementById('c-recub');
  const ens   = document.getElementById('c-ens');
  if (sold)  sold.innerHTML  = _buildGroup(C_SOLD,  SEGS_SOLD);
  if (met)   met.innerHTML   = _buildGroup(C_MET,   SEGS_SOLD);
  if (recub) recub.innerHTML = _buildGroup(C_RECUB, SEGS_ENS);
  if (ens)   ens.innerHTML   = _buildGroup(C_ENS,   SEGS_ENS);
}

// ── SELECCIÓN VISUAL ─────────────────────────────────────
function setCritSeg(el) {
  const segs = el.closest('.segs').querySelectorAll('.seg');
  segs.forEach(s => s.classList.remove('asi','ano','ana','arep','areu','arec'));
  el.classList.add(el.dataset.cls);
}
