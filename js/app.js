/* ============================================================
   app.js
   Wires together storage, charts and matcher modules; owns all
   DOM rendering and event handling for the four views.
   ============================================================ */

let applications = [];

/* ---------------- Navigation ---------------- */
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

function switchView(view){
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('is-active', b.dataset.view === view));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('is-active', v.id === 'view-' + view));
  if(view === 'dashboard') renderDashboard();
  if(view === 'applications') renderTable();
  if(view === 'deadlines') renderDeadlines();
}

/* ---------------- Load + refresh ---------------- */
function loadApplications(){
  applications = Storage.getAll();
}

function refreshAll(){
  loadApplications();
  renderDashboard();
  renderTable();
  renderDeadlines();
}

/* ---------------- Dashboard ---------------- */
function renderDashboard(){
  const total = applications.length;
  const interviews = applications.filter(a => a.status === 'Interview').length;
  const offers = applications.filter(a => a.status === 'Offer').length;
  const responded = applications.filter(a => a.status !== 'Applied').length;
  const responseRate = total ? Math.round((responded / total) * 100) : 0;

  const stats = [
    { label:'Total applications', value: total, delta:'All-time' },
    { label:'Interviews scheduled', value: interviews, delta:'Active pipeline' },
    { label:'Offers', value: offers, delta:'Converted' },
    { label:'Response rate', value: responseRate + '%', delta:'Moved past Applied' },
  ];

  document.getElementById('statGrid').innerHTML = stats.map(s => `
    <div class="stat-card">
      <div class="label">${s.label}</div>
      <div class="value">${s.value}</div>
      <div class="delta">${s.delta}</div>
    </div>
  `).join('');

  renderFunnel();
  Charts.renderStatusChart(applications);
  Charts.renderTimeChart(applications);
}

function renderFunnel(){
  const stages = [
    { key:'Applied', color:'#64708A' },
    { key:'Screening', color:'#C97F1E' },
    { key:'Interview', color:'#1F6F78' },
    { key:'Offer', color:'#2F9E5B' },
  ];
  const max = Math.max(1, ...stages.map(s => applications.filter(a => a.status === s.key).length));

  document.getElementById('funnel').innerHTML = stages.map(s => {
    const count = applications.filter(a => a.status === s.key).length;
    const pct = Math.round((count / max) * 100);
    return `
      <div class="funnel-row">
        <span class="funnel-label">${s.key}</span>
        <div class="funnel-track"><div class="funnel-fill" style="width:${pct}%; background:${s.color}"></div></div>
        <span class="funnel-count">${count}</span>
      </div>`;
  }).join('');
}

/* ---------------- Applications table ---------------- */
function getFilteredSorted(){
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const sort = document.getElementById('sortSelect').value;

  let list = applications.filter(a => {
    const matchesQuery = !q || [a.company, a.role, a.notes].join(' ').toLowerCase().includes(q);
    const matchesStatus = !status || a.status === status;
    return matchesQuery && matchesStatus;
  });

  list.sort((a, b) => {
    if(sort === 'dateAsc') return new Date(a.appliedDate || 0) - new Date(b.appliedDate || 0);
    if(sort === 'company') return (a.company || '').localeCompare(b.company || '');
    if(sort === 'deadline') return new Date(a.nextDate || '2999-01-01') - new Date(b.nextDate || '2999-01-01');
    return new Date(b.appliedDate || 0) - new Date(a.appliedDate || 0); // dateDesc default
  });

  return list;
}

function renderTable(){
  const list = getFilteredSorted();
  const tbody = document.getElementById('appTableBody');
  document.getElementById('emptyState').hidden = list.length !== 0;

  tbody.innerHTML = list.map(a => `
    <tr>
      <td class="company-cell">${escapeHTML(a.company)}</td>
      <td class="role-cell">${escapeHTML(a.role)}</td>
      <td><span class="status-pill status-${a.status}">${a.status}</span></td>
      <td>${formatDate(a.appliedDate)}</td>
      <td>${formatDate(a.nextDate)}</td>
      <td>${escapeHTML(a.source || '—')}</td>
      <td class="row-actions">
        <button title="Edit" data-edit="${a.id}">✎</button>
        <button title="Delete" data-del="${a.id}">🗑</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openModal(b.dataset.edit)));
  tbody.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
    if(confirm('Delete this application? This cannot be undone.')){
      Storage.remove(b.dataset.del);
      refreshAll();
    }
  }));
}

['searchInput','statusFilter','sortSelect'].forEach(id => {
  document.getElementById(id).addEventListener('input', renderTable);
  document.getElementById(id).addEventListener('change', renderTable);
});

/* ---------------- Deadlines ---------------- */
function renderDeadlines(){
  const today = new Date(); today.setHours(0,0,0,0);

  const upcoming = applications
    .filter(a => a.nextDate)
    .map(a => {
      const d = new Date(a.nextDate);
      const days = Math.round((d - today) / 86400000);
      return { ...a, days };
    })
    .filter(a => a.days >= -1)
    .sort((a,b) => a.days - b.days);

  const list = document.getElementById('deadlineList');

  if(!upcoming.length){
    list.innerHTML = '<p class="empty-state">No upcoming interviews or deadlines. Add a next date on an application to track it here.</p>';
    return;
  }

  list.innerHTML = upcoming.map(a => {
    const urgency = a.days <= 2 ? 'urgency-soon' : a.days <= 7 ? 'urgency-week' : 'urgency-later';
    const dayLabel = a.days === 0 ? 'Today' : a.days === 1 ? 'Tomorrow' : a.days < 0 ? 'Overdue' : `${a.days}d`;
    return `
      <div class="deadline-card">
        <div class="deadline-days ${urgency}">${dayLabel}</div>
        <div class="deadline-main">
          <div class="co">${escapeHTML(a.company)} — ${escapeHTML(a.role)}</div>
          <div class="role">${a.status} • ${formatDate(a.nextDate)}</div>
        </div>
        <span class="status-pill status-${a.status}">${a.status}</span>
      </div>`;
  }).join('');
}

/* ---------------- Modal: add / edit ---------------- */
const overlay = document.getElementById('modalOverlay');
document.querySelectorAll('[data-open-modal]').forEach(b => b.addEventListener('click', () => openModal()));
document.getElementById('closeModal').addEventListener('click', closeModal);
document.getElementById('cancelBtn').addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if(e.target === overlay) closeModal(); });

function openModal(id){
  const isEdit = !!id;
  document.getElementById('modalTitle').textContent = isEdit ? 'Edit application' : 'New application';
  document.getElementById('deleteBtn').hidden = !isEdit;

  const app = isEdit ? Storage.getById(id) : {};
  document.getElementById('appId').value = id || '';
  document.getElementById('fCompany').value = app.company || '';
  document.getElementById('fRole').value = app.role || '';
  document.getElementById('fStatus').value = app.status || 'Applied';
  document.getElementById('fSource').value = app.source || '';
  document.getElementById('fAppliedDate').value = app.appliedDate || new Date().toISOString().slice(0,10);
  document.getElementById('fNextDate').value = app.nextDate || '';
  document.getElementById('fJD').value = app.jd || '';
  document.getElementById('fNotes').value = app.notes || '';

  overlay.classList.add('is-open');
}

function closeModal(){ overlay.classList.remove('is-open'); }

document.getElementById('deleteBtn').addEventListener('click', () => {
  const id = document.getElementById('appId').value;
  if(id && confirm('Delete this application?')){
    Storage.remove(id);
    closeModal();
    refreshAll();
  }
});

document.getElementById('appForm').addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('appId').value;
  const data = {
    company: document.getElementById('fCompany').value.trim(),
    role: document.getElementById('fRole').value.trim(),
    status: document.getElementById('fStatus').value,
    source: document.getElementById('fSource').value.trim(),
    appliedDate: document.getElementById('fAppliedDate').value,
    nextDate: document.getElementById('fNextDate').value,
    jd: document.getElementById('fJD').value,
    notes: document.getElementById('fNotes').value.trim(),
  };
  if(id){ Storage.update(id, data); } else { Storage.add(data); }
  closeModal();
  refreshAll();
});

/* ---------------- Resume matcher ---------------- */
document.getElementById('matchBtn').addEventListener('click', () => {
  const jd = document.getElementById('jdInput').value;
  const resume = document.getElementById('resumeInput').value;
  const result = Matcher.analyze(jd, resume);

  document.getElementById('matchResults').hidden = false;
  document.getElementById('scoreRing').style.setProperty('--pct', result.score);
  document.getElementById('scoreValue').textContent = result.score + '%';
  document.getElementById('scoreCopy').textContent = result.jdSkillCount
    ? `${result.matched.length} of ${result.jdSkillCount} JD skills found in your resume.`
    : 'No recognizable skill keywords found in the job description text.';

  document.getElementById('matchedTags').innerHTML = result.matched.length
    ? result.matched.map(s => `<span class="tag tag-matched">${escapeHTML(s)}</span>`).join('')
    : '<span class="muted small">No matches yet.</span>';

  document.getElementById('missingTags').innerHTML = result.missing.length
    ? result.missing.map(s => `<span class="tag tag-missing">${escapeHTML(s)}</span>`).join('')
    : '<span class="muted small">Nothing missing — great coverage.</span>';
});

/* ---------------- Export / seed ---------------- */
document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(applications, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'jobhunt-pro-export.json';
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('seedBtn').addEventListener('click', () => {
  if(confirm('Load sample data? This adds demo applications alongside anything you already have.')){
    Storage.seedSampleData();
    refreshAll();
  }
});

/* ---------------- Utils ---------------- */
function formatDate(str){
  if(!str) return '—';
  const d = new Date(str);
  if(isNaN(d)) return '—';
  return d.toLocaleDateString(undefined, { day:'numeric', month:'short', year:'numeric' });
}

function escapeHTML(str){
  return (str || '').toString()
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ---------------- Init ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  loadApplications();
  if(applications.length === 0){
    Storage.seedSampleData();
    loadApplications();
  }
  renderDashboard();
  renderTable();
  renderDeadlines();
});
