/* ─── Global helpers ───────────────────────────────────────────────────── */

async function logout() {
  await fetch('/api/logout', {method:'POST', credentials:'include'});
  window.location.href = '/';
}

// Load current user info and apply
async function initUser() {
  try {
    const res  = await fetch('/api/me', {credentials:'include'});
    const data = await res.json();
    if (!data.authenticated) { window.location.href='/'; return null; }
    if (data.language && data.language !== currentLang) {
      currentLang = data.language;
      localStorage.setItem('wg-lang', currentLang);
      applyI18n();
    }
    const el = document.getElementById('username-display');
    if (el) el.textContent = data.username;
    return data;
  } catch { window.location.href='/'; return null; }
}

// Build a result card HTML string
function buildResultCard(d, lang) {
  lang = lang || currentLang;
  const badge   = d.is_healthy
    ? `<span class="status-badge badge-healthy">${t('healthy')}</span>`
    : `<span class="status-badge badge-diseased">${t('diseased')}</span>`;

  const imgSrc  = d.image_b64
    ? `data:image/jpeg;base64,${d.image_b64}`
    : '';
  const imgTag  = imgSrc
    ? `<img src="${imgSrc}" alt="Wheat" class="result-image" />`
    : '';

  const listItems = (arr) => (arr||[]).map(s =>
    `<li>${escapeHtml(s)}</li>`).join('');

  const precSect = (d.precautions||[]).length
    ? `<div class="result-section">
         <h4>${t('precautions')}</h4>
         <ul class="result-list">${listItems(d.precautions)}</ul>
       </div>` : '';

  const cureSect = (d.curing||[]).length
    ? `<div class="result-section">
         <h4>${t('curingMethods')}</h4>
         <ul class="result-list">${listItems(d.curing)}</ul>
       </div>` : '';

  return `
    <div class="result-status-bar">
      ${badge}
      <span class="result-disease-name">${escapeHtml(d.disease_name || (d.is_healthy ? t('healthy') : d.predicted))}</span>
      <span class="result-confidence">${d.confidence}% ${t('confidence')}</span>
    </div>
    ${imgTag}
    <div class="result-body">
      <p class="result-date">${d.date || ''}</p>
      ${precSect}
      ${cureSect}
    </div>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Register service worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/static/sw.js').catch(() => {});
  });
}
