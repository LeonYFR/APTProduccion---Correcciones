// ──────────────────────────────────────────────────────────
// CHARTS.JS
// Construcción y actualización de gráficas del dashboard.
// ──────────────────────────────────────────────────────────

// ── REGISTRO Y PALETA ────────────────────────────────────
const chartRegistry = {};

function getChartPalette() {
  const styles = getComputedStyle(document.documentElement);
  return {
    navy: styles.getPropertyValue('--navy').trim() || '#1B3C5E',
    blue: '#5B8DE8',
    teal: '#57C7B5',
    orange: '#FF9800',
    pink: '#E91E63',
    purple: '#9C27B0',
    cyan: '#1BB1C9',
    green: '#4CAF50',
    greenDark: '#388E3C',
    gray: '#BAC6D8',
    red: '#F44336',
    grid: 'rgba(27, 60, 94, 0.10)',
    fill: 'rgba(27, 60, 94, 0.15)',
  };
}

function destroyChart(key) {
  if (chartRegistry[key]) {
    chartRegistry[key].destroy();
    chartRegistry[key] = null;
  }
}

function mountChart(key, canvas, config) {
  if (!canvas) return;
  destroyChart(key);
  chartRegistry[key] = new Chart(canvas.getContext('2d'), config);
}

// ── HELPERS DE CONFIGURACIÓN ─────────────────────────────
function legendTop() {
  return {
    display: true,
    position: 'top',
    align: 'center',
    labels: {
      usePointStyle: true,
      pointStyle: 'circle',
      boxWidth: 10,
      boxHeight: 10,
      padding: 10,
      color: '#334155',
      font: { family: 'Montserrat', size: 11, weight: '500' },
    },
    onClick: () => {},
  };
}

function legendBottom() {
  return {
    display: true,
    position: 'bottom',
    align: 'center',
    labels: {
      usePointStyle: true,
      pointStyle: 'circle',
      boxWidth: 10,
      boxHeight: 10,
      padding: 10,
      color: '#334155',
      font: { family: 'Montserrat', size: 11, weight: '500' },
    },
    onClick: () => {},
  };
}

function axisCommon(palette) {
  return {
    ticks: {
      color: '#6b7280',
      font: { family: 'Montserrat', size: 10 },
    },
    grid: {
      color: palette.grid,
      drawBorder: false,
    },
    border: { display: false },
  };
}

// ── RENDER PRINCIPAL ─────────────────────────────────────
function renderCharts() {
  if (typeof Chart === 'undefined') return;

  const palette = getChartPalette();
  const etiquetasMeses = ['Ago', 'Sep', 'Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar'];
  const ordenesPorMes = [6, 5, 8, 7, 10, 9, 4, 11];
  const piezasPorMes = [1200, 980, 1420, 1080, 1560, 1320, 900, 1480];
  const etapas = Object.keys(ET).map((key) => ET[key].label);
  const etapaCounts = Object.keys(ET).map((key) => REGS.filter((r) => r.etapa === key).length);
  const tipos = ['ESTANDAR', 'PRIORITARIO'];
  const tipoCounts = tipos.map((tipo) => REGS.filter((r) => r.tipo === tipo).length);
  const materialCounts = Object.entries(REGS.reduce((acc, reg) => {
    const category = reg.producto.split(' ')[0];
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {}));
  const aprobados = [88, 90, 92, 91, 93, 89, 94, 92];
  const observaciones = [12, 10, 8, 9, 7, 11, 6, 8];

  Chart.defaults.color = '#667085';
  Chart.defaults.font.family = 'Montserrat';
  Chart.defaults.font.size = 11;

  mountChart('ordenes', document.getElementById('chart-ordenes'), {
    data: {
      labels: etiquetasMeses,
      datasets: [
        {
          type: 'bar',
          label: 'Piezas Fabricadas',
          data: piezasPorMes,
          backgroundColor: 'rgba(27, 60, 94, 0.90)',
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 36,
          yAxisID: 'y',
        },
        {
          type: 'line',
          label: 'Órdenes',
          data: ordenesPorMes,
          borderColor: palette.teal,
          backgroundColor: 'rgba(87, 199, 181, 0.16)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 5,
          pointBackgroundColor: palette.teal,
          pointBorderWidth: 0,
          yAxisID: 'y1',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: legendTop() },
      scales: {
        x: axisCommon(palette),
        y: { ...axisCommon(palette), beginAtZero: true },
        y1: { ...axisCommon(palette), beginAtZero: true, position: 'right', grid: { drawOnChartArea: false }, ticks: { color: palette.teal, font: { family: 'Montserrat', size: 10 } } },
      },
    },
  });

  mountChart('piezas', document.getElementById('chart-piezas'), {
    type: 'line',
    data: {
      labels: etiquetasMeses,
      datasets: [{
        label: 'Piezas Fabricadas',
        data: piezasPorMes,
        borderColor: palette.navy,
        backgroundColor: palette.fill,
        fill: true,
        tension: 0.42,
        pointRadius: 4,
        pointHoverRadius: 5,
        pointBackgroundColor: palette.navy,
        pointBorderWidth: 0,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: legendTop() },
      scales: {
        x: axisCommon(palette),
        y: { ...axisCommon(palette), beginAtZero: true },
      },
    },
  });

  mountChart('aprobados', document.getElementById('chart-aprobados'), {
    type: 'bar',
    data: {
      labels: etiquetasMeses,
      datasets: [
        {
          label: 'Aprobado',
          data: aprobados,
          backgroundColor: palette.teal,
          borderRadius: 8,
          borderSkipped: false,
          stack: 'resultado',
          maxBarThickness: 38,
        },
        {
          label: 'Con Observación',
          data: observaciones,
          backgroundColor: palette.red,
          borderRadius: 8,
          borderSkipped: false,
          stack: 'resultado',
          maxBarThickness: 38,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: legendTop() },
      scales: {
        x: { ...axisCommon(palette), stacked: true },
        y: { ...axisCommon(palette), stacked: true, beginAtZero: true },
      },
    },
  });

  mountChart('materiales', document.getElementById('chart-materiales'), {
    type: 'doughnut',
    data: {
      labels: materialCounts.map(([key]) => key),
      datasets: [{
        data: materialCounts.map(([, value]) => value),
        backgroundColor: [palette.orange, palette.navy, palette.teal, palette.blue, palette.pink, palette.purple],
        borderWidth: 0,
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: { legend: legendTop() },
    },
  });

  mountChart('tipo', document.getElementById('chart-tipo'), {
    type: 'doughnut',
    data: {
      labels: tipos,
      datasets: [{
        data: tipoCounts,
        backgroundColor: [palette.navy, palette.red],
        borderWidth: 0,
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: { legend: legendTop() },
    },
  });

  mountChart('etapas', document.getElementById('chart-etapas'), {
    type: 'doughnut',
    data: {
      labels: etapas,
      datasets: [{
        data: etapaCounts,
        backgroundColor: [palette.orange, palette.navy, palette.purple, palette.teal],
        borderWidth: 0,
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: { legend: legendTop() },
    },
  });
}