// schedule app v1.0
// author: you
// features: add/edit/delete entries, filter by date, multi undo not implemented here (kept simple), localStorage, CSV export
// debug: console.log inserted

// --- DOM ---
const form = document.getElementById('entry-form');
const nameInput = document.getElementById('name-input');
const dateInput = document.getElementById('date-input');
const timeInput = document.getElementById('time-input');
const statusInput = document.getElementById('status-input');

const addBtn = document.getElementById('add-btn');
const updateBtn = document.getElementById('update-btn');
const clearFormBtn = document.getElementById('clear-form-btn');

const filterDate = document.getElementById('filter-date');
const clearFilterBtn = document.getElementById('clear-filter');
const exportCsvBtn = document.getElementById('export-csv');

const summary = document.getElementById('summary');
const tbody = document.getElementById('entry-tbody');

let entries = JSON.parse(localStorage.getItem('scheduleEntries') || '[]');
let editId = null; // editing entry id

// --- util ---
function save() {
  localStorage.setItem('scheduleEntries', JSON.stringify(entries));
  console.log('saved', entries);
  render();
}

function formatDate(d) {
  // expects YYYY-MM-DD
  if (!d) return '';
  return d;
}

function formatTime(t) {
  if (!t) return '';
  return t;
}

// --- render ---
function render() {
  const filt = filterDate.value;
  tbody.innerHTML = '';
  const list = entries
    .slice()
    .sort((a,b) => {
      if (a.date === b.date) return (a.time || '').localeCompare(b.time || '');
      return (a.date || '').localeCompare(b.date || '');
    })
    .filter(e => !filt || e.date === filt);

  list.forEach(entry => {
    const tr = document.createElement('tr');

    const tdName = document.createElement('td');
    tdName.textContent = entry.name;

    const tdDate = document.createElement('td');
    tdDate.textContent = formatDate(entry.date);

    const tdTime = document.createElement('td');
    tdTime.textContent = formatTime(entry.time);

    const tdStatus = document.createElement('td');
    tdStatus.textContent = entry.status;
    tdStatus.className = `status-${entry.status}`;

    const tdOps = document.createElement('td');

    const editBtn = document.createElement('button');
    editBtn.textContent = '編集';
    editBtn.style.background = '#6b7280';
    editBtn.style.marginRight = '8px';
    editBtn.onclick = () => startEdit(entry.id);

    const delBtn = document.createElement('button');
    delBtn.textContent = '削除';
    delBtn.style.background = '#ef4444';
    delBtn.onclick = () => {
      if (!confirm('本当に削除しますか？')) return;
      entries = entries.filter(e => e.id !== entry.id);
      save();
    };

    tdOps.appendChild(editBtn);
    tdOps.appendChild(delBtn);

    tr.appendChild(tdName);
    tr.appendChild(tdDate);
    tr.appendChild(tdTime);
    tr.appendChild(tdStatus);
    tr.appendChild(tdOps);

    tbody.appendChild(tr);
  });

  summary.textContent = `${list.length} 件表示 / 総数 ${entries.length} 件`;
}

// --- add / update ---
form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  // depending on whether editing or adding
  if (editId) {
    applyUpdate();
  } else {
    addEntry();
  }
});

function addEntry() {
  const name = nameInput.value.trim();
  const date = dateInput.value;
  const time = timeInput.value;
  const status = statusInput.value;

  if (!name || !date) {
    alert('名前と日付は必須です。');
    return;
  }

  const entry = {
    id: Date.now().toString(),
    name,
    date,
    time,
    status
  };

  entries.push(entry);
  console.log('added', entry);
  clearForm();
  save();
}

function startEdit(id) {
  const e = entries.find(x => x.id === id);
  if (!e) return;
  editId = id;
  nameInput.value = e.name;
  dateInput.value = e.date;
  timeInput.value = e.time;
  statusInput.value = e.status;

  addBtn.style.display = 'none';
  updateBtn.style.display = 'inline-block';
  console.log('start editing', e);
}

function applyUpdate() {
  const name = nameInput.value.trim();
  const date = dateInput.value;
  const time = timeInput.value;
  const status = statusInput.value;

  if (!name || !date) { alert('名前と日付は必須です。'); return; }

  entries = entries.map(e => e.id === editId ? { ...e, name, date, time, status } : e);
  console.log('updated', editId);
  editId = null;
  addBtn.style.display = 'inline-block';
  updateBtn.style.display = 'none';
  clearForm();
  save();
}

clearFormBtn.addEventListener('click', () => {
  editId = null;
  addBtn.style.display = 'inline-block';
  updateBtn.style.display = 'none';
  clearForm();
});

function clearForm() {
  nameInput.value = '';
  dateInput.value = '';
  timeInput.value = '';
  statusInput.value = '○';
}

// --- filter ---
filterDate.addEventListener('change', render);
clearFilterBtn.addEventListener('click', () => {
  filterDate.value = '';
  render();
});

// --- export CSV ---
exportCsvBtn.addEventListener('click', () => {
  if (!entries.length) { alert('エントリがありません'); return; }
  const rows = [['name','date','time','status']];
  entries.forEach(e => rows.push([e.name, e.date, e.time, e.status]));
  const csv = rows.map(r => r.map(cell => `"${(cell||'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `schedule_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  console.log('exported csv');
});

// --- init ---
render();
console.log('schedule app ready');
