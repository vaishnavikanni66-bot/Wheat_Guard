/* ─── Dashboard JS ─────────────────────────────────────────────────────── */

let selectedFile = null;

document.addEventListener('DOMContentLoaded', async () => {
  await initUser();
});

function onDragOver(e) {
  e.preventDefault();
  document.getElementById('drop-zone').classList.add('drag-over');
}
function onDragLeave(e) {
  document.getElementById('drop-zone').classList.remove('drag-over');
}
function onDrop(e) {
  e.preventDefault();
  document.getElementById('drop-zone').classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) selectFile(file);
}
function onFileChange(input) {
  const file = input.files[0];
  if (file) selectFile(file);
  input.value = ''; // allow re-selecting same file
}

function selectFile(file) {
  if (!file.type.startsWith('image/')) return;
  selectedFile = file;
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('preview-img').src = e.target.result;
    document.getElementById('drop-zone').classList.add('hidden');
    document.getElementById('preview-zone').classList.remove('hidden');
    document.getElementById('result-card').classList.add('hidden');
    document.getElementById('segment-panel').classList.add('hidden');
  };
  reader.readAsDataURL(file);
}

function resetDiagnosis() {
  selectedFile = null;
  document.getElementById('preview-img').src = '';
  document.getElementById('drop-zone').classList.remove('hidden');
  document.getElementById('preview-zone').classList.add('hidden');
  document.getElementById('result-card').classList.add('hidden');
  document.getElementById('segment-panel').classList.add('hidden');
}

async function runDiagnosis() {
  if (!selectedFile) return;

  const btn = document.getElementById('btn-diagnose');
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> <span>${t('analyzing')}</span>`;

  const form = new FormData();
  form.append('image', selectedFile);
  form.append('lang',  currentLang);

  try {
    const res  = await fetch('/api/diagnose', {
      method:'POST', credentials:'include', body:form
    });
    if (res.status === 401) { window.location.href='/'; return; }
    if (!res.ok) throw new Error(await res.text());

    const data = await res.json();

    // Show result
    document.getElementById('result-inner').innerHTML = buildResultCard(data, currentLang);
    document.getElementById('upload-card').classList.add('hidden');
    document.getElementById('result-card').classList.remove('hidden');

    // Show CV segments
    renderSegments(data.segments);

  } catch (err) {
    alert('Diagnosis failed: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<span>${t('diagnose')}</span>`;
  }
}

function renderSegments(segs) {
  if (!segs) return;
  const panel = document.getElementById('segment-panel');
  const bars  = document.getElementById('segment-bars');
  const items = [
    { label:'Green',  key:'green_pct',  color:'#27ae60' },
    { label:'Yellow', key:'yellow_pct', color:'#f1c40f' },
    { label:'Brown',  key:'brown_pct',  color:'#a0522d' },
    { label:'White',  key:'white_pct',  color:'#bdc3c7' },
  ];
  bars.innerHTML = items.map(item => `
    <div class="seg-bar-row">
      <span class="seg-label">${item.label}</span>
      <div class="seg-track">
        <div class="seg-fill" style="width:${Math.min(segs[item.key]||0,100)}%;background:${item.color}"></div>
      </div>
      <span class="seg-pct">${(segs[item.key]||0).toFixed(1)}%</span>
    </div>`).join('');
  panel.classList.remove('hidden');
}
