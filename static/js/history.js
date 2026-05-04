/* ─── History JS ───────────────────────────────────────────────────────── */

let allHistory = [];

document.addEventListener('DOMContentLoaded', async () => {
  await initUser();
  await loadHistory();
  await loadMetrics();
});

async function loadHistory() {
  try {
    const res  = await fetch(`/api/history?lang=${currentLang}`, {credentials:'include'});
    if (res.status === 401) { window.location.href='/'; return; }
    allHistory = await res.json();
    renderList(allHistory);
  } catch (e) {
    console.error(e);
  }
}

async function loadMetrics() {
  try {
    const res  = await fetch('/api/metrics', {credentials:'include'});
    const data = await res.json();
    const body = document.getElementById('metrics-body');

    if (data.message) {
      body.innerHTML = `<p class="text-muted" style="font-size:.85rem">${data.message}</p>`;
      return;
    }

    body.innerHTML = `
      <div class="metrics-grid">
        <div class="metric-item">
          <div class="metric-val">${data.accuracy}%</div>
          <div class="metric-lbl">${t('accuracy')}</div>
        </div>
        <div class="metric-item">
          <div class="metric-val">${data.precision}%</div>
          <div class="metric-lbl">${t('precision')}</div>
        </div>
        <div class="metric-item">
          <div class="metric-val">${data.recall}%</div>
          <div class="metric-lbl">${t('recall')}</div>
        </div>
        <div class="metric-item">
          <div class="metric-val">${data.f1_score}%</div>
          <div class="metric-lbl">${t('f1')}</div>
        </div>
      </div>
      <p class="text-muted" style="font-size:.78rem;margin-top:.75rem">
        Based on ${data.total_diagnoses} diagnoses
      </p>`;
  } catch {}
}

function renderList(items) {
  const list  = document.getElementById('history-list');
  const empty = document.getElementById('history-empty');

  if (!items.length) {
    list.innerHTML  = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  list.innerHTML = items.map(item => {
    const badge = item.is_healthy
      ? `<span class="status-badge badge-healthy">${t('healthy')}</span>`
      : `<span class="status-badge badge-diseased">${t('diseased')}</span>`;
    const imgSrc = item.image_b64
      ? `data:image/jpeg;base64,${item.image_b64}`
      : '/static/assets/wheat-grains.jpg';

    return `
      <div class="history-item" onclick="showDetail('${escapeHtml(item.id)}')">
        <img src="${imgSrc}" alt="Wheat" class="history-item-img" loading="lazy" />
        <div class="history-item-info">
          <div class="history-item-name">${escapeHtml(item.disease_name || (item.is_healthy ? t('healthy') : item.predicted))}</div>
          <div class="history-item-date">${item.date}</div>
        </div>
        <div class="history-item-badge">${badge}</div>
        <div class="history-chevron">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </div>
      </div>`;
  }).join('');
}

function filterHistory() {
  const q = document.getElementById('search-input').value.toLowerCase().trim();
  if (!q) { renderList(allHistory); return; }
  const filtered = allHistory.filter(item => {
    const name = (item.disease_name || item.predicted || '').toLowerCase();
    const date = (item.date || '').toLowerCase();
    const status = item.is_healthy ? t('healthy').toLowerCase() : t('diseased').toLowerCase();
    return name.includes(q) || date.includes(q) || status.includes(q);
  });
  renderList(filtered);
}

async function showDetail(id) {
  try {
    const res  = await fetch(`/api/history/${id}?lang=${currentLang}`, {credentials:'include'});
    const data = await res.json();
    document.getElementById('detail-card').innerHTML = buildResultCard(data, currentLang);
    document.getElementById('list-view').classList.add('hidden');
    document.getElementById('detail-view').classList.remove('hidden');
    window.scrollTo(0, 0);
  } catch (e) { console.error(e); }
}

function showList() {
  document.getElementById('detail-view').classList.add('hidden');
  document.getElementById('list-view').classList.remove('hidden');
}
