'use strict';
/* ============================================================
   صندوق الخير — تطبيق إدارة جمعية خيرية
   البيانات كلها محفوظة على الجهاز نفسه.
   ============================================================ */

/* ---------- أدوات مساعدة ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const num = (n) => nf.format(Math.round(Number(n) || 0));
const money = (n) => num(n) + ' ج.م';
const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const dateShort = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' });
const monthFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' });
const weekdayFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long' });
const dt = (iso) => new Date(String(iso || todayISO()) + 'T00:00:00');
const todayISO = () => {
  const n = new Date();
  n.setMinutes(n.getMinutes() - n.getTimezoneOffset());
  return n.toISOString().slice(0, 10);
};
const monthKey = (iso) => String(iso || '').slice(0, 7);
const sum = (arr, f) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0);

/* ---------- أيقونات ---------- */
const ICO = {
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m6 13 6 6 6-6"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M4.8 20c.5-3.6 3.4-5.8 7.2-5.8s6.7 2.2 7.2 5.8"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.2 20c.4-3.3 2.8-5.4 5.8-5.4s5.4 2.1 5.8 5.4"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.6 14.9c2.6.1 4.5 2 4.9 5.1"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6.5 7 8 20h8l1.5-13"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5h3l1.5-2h8l1.5 2h3v11h-17z"/><circle cx="12" cy="13.5" r="3.3"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5h6l2 2h9v9.5h-17z"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 16h10v4H7z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10"/><path d="m8 10 4 4 4-4"/><path d="M5 19h14"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V5"/><path d="m8 9 4-4 4 4"/><path d="M5 19h14"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3.4" height="5" rx="1"/><rect x="13" y="7.5" width="3.4" height="9.5" rx="1"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 19 6v6c0 4.2-2.9 7.3-7 8.5-4.1-1.2-7-4.3-7-8.5V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 12 4l8.5 4.5v7L12 20l-8.5-4.5z"/><path d="M3.5 8.5 12 13l8.5-4.5M12 13v7"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6"/></svg>'
};

/* ---------- التخزين ---------- */
const KEY = 'khair.v1';
let IDB = null;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

function openIDB() {
  return new Promise((res, rej) => {
    let r;
    try { r = indexedDB.open('khair-db', 1); } catch (e) { return rej(e); }
    r.onupgradeneeded = () => { try { r.result.createObjectStore('kv'); } catch (e) {} };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

function idbGet() {
  return new Promise(async (res, rej) => {
    try {
      if (!IDB) IDB = await openIDB();
      const tx = IDB.transaction('kv', 'readonly').objectStore('kv').get('data');
      tx.onsuccess = () => res(tx.result || null);
      tx.onerror = () => rej(tx.error);
    } catch (e) { rej(e); }
  });
}

function idbPut(data) {
  return new Promise(async (res, rej) => {
    try {
      if (!IDB) IDB = await openIDB();
      const tx = IDB.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(data, 'data');
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    } catch (e) { rej(e); }
  });
}

function lsGet() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
function lsPut(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
}

async function storeGet() {
  let a = null, b = null;
  try { a = await withTimeout(idbGet(), 1500); } catch (e) {}
  b = lsGet();
  if (a && b) return ((a.savedAt || 0) >= (b.savedAt || 0)) ? a : b;
  return a || b || null;
}

async function storePut(data) {
  data.savedAt = Date.now();
  let ok = false;
  try { await withTimeout(idbPut(data), 1500); ok = true; } catch (e) {}
  // نسخة احتياطية سريعة في مخزن المتصفح لو الحجم يسمح
  try {
    const json = JSON.stringify(data);
    if (json.length < 2500000) { if (lsPut(data)) ok = true; }
  } catch (e) {}
  if (!ok) toast('مش قادر يحفظ — المساحة على الجهاز امتلأت، اعمل نسخة احتياطية');
  return ok;
}

/* ---------- الحالة ---------- */
const blank = () => ({ v: 1, org: { name: 'صندوق الخير' }, families: [], income: [], expenses: [], lastBackup: null });
let DB = blank();
const state = { tab: 'home', q: '', filter: 'all', period: 'month', draftFiles: [] };

const FAM_STATUS = {
  due: { label: 'مستحق', cls: 'due' },
  review: { label: 'قيد الدراسة', cls: 'review' },
  paused: { label: 'موقوف', cls: 'paused' }
};
const CREDIT_LINE = 'إعداد: محمد صبحى الفرماوي · قناة ولعلها المنجية';
const CREDIT_PHONE = '01005199958';
const CREDIT_PHONE_TEXT = '0100&nbsp;519&nbsp;9958';
const APP_URL = 'https://nakhla-shebin.github.io/khair/';

function phoneHTML(cls) {
  return '<a class="' + (cls || 'credit-phone') + '" href="tel:' + CREDIT_PHONE + '" dir="ltr">' + CREDIT_PHONE_TEXT + '</a>';
}

function creditHTML() {
  return '<div class="credit">' + CREDIT_LINE + phoneHTML() +
    '<button type="button" class="share-link" data-act="share-app">شارك البرنامج</button></div>';
}

function appUrl() {
  if (location.protocol === 'http:' || location.protocol === 'https:') return location.origin + location.pathname;
  return APP_URL;
}

function copyText(text) {
  const done = () => toast('تم نسخ لينك البرنامج');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else fallbackCopy(text, done);
}

function fallbackCopy(text, done) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.top = '-1000px';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy'); ta.remove();
    if (ok) done(); else toast(text);
  } catch (e) { toast(text); }
}

async function shareApp() {
  const url = appUrl();
  const text = 'برنامج لإدارة الجمعية الخيرية — الأسر والدخل والصرف والرصيد، والبيانات كلها على جهازك.';
  if (navigator.share) {
    try { await navigator.share({ title: 'صندوق الخير', text, url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  copyText(url);
}
const CATS = ['أرملة', 'يتيم', 'مريض', 'أسرة كبيرة', 'محتاج', 'طالب علم', 'أخرى'];
const KINDS_OUT = ['زكاة', 'صدقة', 'مساعدة', 'كفالة', 'مشروع', 'أخرى'];
const METHODS_IN = ['نقدي', 'تحويل بنكي', 'إنستاباي', 'فودافون كاش', 'أخرى'];

/* ---------- إجماليات ---------- */
function totals() {
  const inc = sum(DB.income, (x) => x.amount);
  const exp = sum(DB.expenses, (x) => x.amount);
  return { inc, exp, bal: inc - exp };
}
const famById = (id) => DB.families.find((f) => f.id === id) || null;

/* ---------- واجهات صغيرة ---------- */
let toastT = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

function openSheet(html) {
  const root = $('#sheet-root');
  root.innerHTML = '<div class="backdrop" data-act="close-sheet"></div><div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
  root.classList.add('open');
  document.body.classList.add('sheet-open');
  const first = root.querySelector('input,select,textarea');
  if (first && window.innerWidth > 700) setTimeout(() => first.focus(), 120);
}
function closeSheet() {
  const root = $('#sheet-root');
  root.classList.remove('open');
  root.innerHTML = '';
  document.body.classList.remove('sheet-open');
  state.draftFiles = [];
}
function sheetHead(title) {
  return '<div class="sheet-head"><h3>' + esc(title) + '</h3><button class="close-x" data-act="close-sheet" aria-label="إغلاق">' + ICO.x + '</button></div>';
}

/* ---------- التنقل ---------- */
function go(tabName) {
  state.tab = tabName;
  if (location.hash !== '#/' + tabName) location.hash = '#/' + tabName;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function render() {
  const v = $('#view');
  if (state.tab === 'families') v.innerHTML = viewFamilies();
  else if (state.tab === 'income') v.innerHTML = viewIncome();
  else if (state.tab === 'expenses') v.innerHTML = viewExpenses();
  else if (state.tab === 'reports') v.innerHTML = viewReports();
  else v.innerHTML = viewHome();
  $$('#tabs .tab').forEach((b) => {
    if (b.dataset.tab) b.setAttribute('aria-current', b.dataset.tab === state.tab ? 'page' : 'false');
  });
  $('#org-name').textContent = DB.org.name || 'صندوق الخير';
  const now = new Date();
  $('#today-line').textContent = weekdayFmt.format(now) + ' · ' + dateFmt.format(now);
}

/* ============================================================
   الرئيسية
   ============================================================ */
function viewHome() {
  const t = totals();
  const due = DB.families.filter((f) => f.status === 'due').length;
  const thisMonth = monthKey(todayISO());
  const spentMonth = sum(DB.expenses.filter((x) => monthKey(x.date) === thisMonth), (x) => x.amount);

  const moves = []
    .concat(DB.income.map((x) => ({ ...x, kind: 'in' })))
    .concat(DB.expenses.map((x) => ({ ...x, kind: 'out' })))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (a.id < b.id ? 1 : -1)))
    .slice(0, 6);

  let html = '<div class="screen">';
  html += '<section class="balance">';
  html += '<div class="balance-label">الرصيد المتاح</div>';
  html += '<div class="balance-amount">' + num(t.bal) + ' <span>ج.م</span></div>';
  html += '<div class="balance-split">';
  html += '<div><small>إجمالي الدخل</small><b>' + num(t.inc) + '</b></div>';
  html += '<div><small>إجمالي الصرف</small><b>' + num(t.exp) + '</b></div>';
  html += '</div></section>';

  const daysSince = DB.lastBackup ? Math.floor((Date.now() - new Date(DB.lastBackup).getTime()) / 86400000) : 999;
  if (daysSince >= 7 && (DB.families.length || DB.income.length || DB.expenses.length)) {
    html += '<div class="remind"><span class="r-ico">' + ICO.shield + '</span><div style="flex:1">' +
      '<b>' + (DB.lastBackup ? 'بقالك ' + daysSince + ' يوم من غير نسخة احتياطية' : 'لسه معملتش نسخة احتياطية') + '</b>' +
      '<p>لو التليفون اتغير أو اتمسح، مش هترجع البيانات. خد نسخة دلوقتي وابعتا لنفسك على واتساب.</p>' +
      '<button type="button" class="btn sm gold" data-act="backup">' + ICO.download + ' احفظ نسخة دلوقتي</button>' +
      '</div></div>';
  }
  html += '<div class="quick">';
  html += '<button data-act="add-income"><span class="q-ico q-in">' + ICO.in + '</span>دخل جديد</button>';
  html += '<button data-act="add-expense"><span class="q-ico q-out">' + ICO.out + '</span>صرف جديد</button>';
  html += '<button data-act="add-family"><span class="q-ico q-fam">' + ICO.users + '</span>أسرة جديدة</button>';
  html += '</div>';

  html += '<div class="stats">';
  html += '<div class="stat"><b>' + num(DB.families.length) + '</b><span>أسرة مسجلة</span></div>';
  html += '<div class="stat"><b>' + num(due) + '</b><span>مستحقة</span></div>';
  html += '<div class="stat"><b>' + num(spentMonth) + '</b><span>صرف هذا الشهر</span></div>';
  html += '</div>';

  html += '<div class="section-head"><h2>آخر الحركات</h2><button data-act="go" data-tab="reports">التقارير</button></div>';
  if (!moves.length) {
    html += emptyBox(ICO.box, 'لا توجد حركات بعد', 'ابدأ بتسجيل أول مبلغ دخل، أو أضف أسرة إلى السجل.', 'add-income', 'تسجيل دخل');
  } else {
    html += '<ul class="tx">' + moves.map(txRow).join('') + '</ul>';
  }
  html += creditHTML();
  html += '</div>';
  return html;
}

function txRow(x) {
  const isIn = x.kind === 'in';
  let title, sub;
  if (isIn) {
    title = x.donor || 'متبرع';
    sub = (x.method || 'نقدي') + ' · ' + dateShort.format(dt(x.date));
  } else {
    const f = famById(x.familyId);
    title = f ? f.name : (x.beneficiary || 'صرف عام');
    sub = (x.kindLabel || x.kind || 'مساعدة') + ' · ' + dateShort.format(dt(x.date));
  }
  return '<li><span class="t-ico ' + (isIn ? 'q-in' : 'q-out') + '">' + (isIn ? ICO.in : ICO.out) + '</span>' +
    '<span class="t-main"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span>' +
    '<span class="t-amt ' + (isIn ? 'in' : 'out') + '">' + (isIn ? '+' : '−') + num(x.amount) + '</span></li>';
}

function emptyBox(icon, title, text, act, btn) {
  return '<div class="empty">' + icon + '<b>' + esc(title) + '</b><p>' + esc(text) + '</p>' +
    (act ? '<button class="btn sm" data-act="' + act + '">' + esc(btn) + '</button>' : '') + '</div>';
}

/* ============================================================
   الأسر
   ============================================================ */
function viewFamilies() {
  const q = state.q.trim();
  let list = DB.families.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'));
  if (state.filter !== 'all') list = list.filter((f) => f.status === state.filter);
  if (q) {
    list = list.filter((f) => (f.name + ' ' + (f.phone || '') + ' ' + (f.area || '') + ' ' + (f.category || '') + ' ' + (f.notes || '')).includes(q));
  }

  let html = '<div class="screen">';
  html += '<div class="searchbar">' + ICO.search + '<input id="fam-search" type="search" placeholder="ابحث بالاسم أو المنطقة أو الهاتف" value="' + esc(state.q) + '" /></div>';
  html += '<div class="chips">' +
    chip('all', 'الكل (' + DB.families.length + ')') +
    chip('due', 'مستحق') + chip('review', 'قيد الدراسة') + chip('paused', 'موقوف') + '</div>';

  if (!DB.families.length) {
    html += emptyBox(ICO.users, 'سجل الأسر فاضي', 'أضف أول أسرة: الاسم، عدد الأفراد، الحالة، وصور الأوراق.', 'add-family', 'إضافة أسرة');
  } else if (!list.length) {
    html += emptyBox(ICO.search, 'مفيش نتائج', 'جرّب كلمة تانية أو غيّر الفلتر.', null, '');
  } else {
    html += '<ul class="fam">' + list.map(famRow).join('') + '</ul>';
  }
  html += '<div class="fab-row"><button class="btn block" data-act="add-family">' + ICO.plus + ' إضافة أسرة جديدة</button></div>';
  html += '</div>';
  return html;
}

function chip(id, label) {
  return '<button class="chip" data-act="filter" data-f="' + id + '" aria-pressed="' + (state.filter === id) + '">' + esc(label) + '</button>';
}

function famRow(f) {
  const st = FAM_STATUS[f.status] || FAM_STATUS.due;
  const photo = (f.files || []).find((x) => x.type && x.type.startsWith('image/'));
  const av = photo
    ? '<span class="avatar has-photo" style="background-image:url(' + photo.data + ')">' + esc((f.name || '؟').slice(0, 1)) + '</span>'
    : '<span class="avatar">' + esc((f.name || '؟').trim().slice(0, 1)) + '</span>';
  const meta = [f.members ? f.members + ' أفراد' : '', f.area || '', f.category || ''].filter(Boolean).join(' · ');
  return '<li><button class="fam-card" data-act="open-family" data-id="' + f.id + '">' + av +
    '<span class="f-main"><b>' + esc(f.name || 'بدون اسم') + '</b><small>' + esc(meta || 'لا تفاصيل') + '</small></span>' +
    '<span class="f-side"><span class="tag ' + st.cls + '">' + st.label + '</span>' +
    (f.monthly ? '<em>' + num(f.monthly) + ' ج.م</em>' : '') + '</span></button></li>';
}

/* ============================================================
   الدخل والصرف
   ============================================================ */
function viewIncome() { return viewLedger('in'); }
function viewExpenses() { return viewLedger('out'); }

function viewLedger(kind) {
  const isIn = kind === 'in';
  const rows = (isIn ? DB.income : DB.expenses).slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const t = totals();

  let html = '<div class="screen">';
  html += '<div class="chips" style="padding-bottom:12px">' +
    '<button class="chip" data-act="ledger" data-k="in" aria-pressed="' + isIn + '">الدخل (' + num(t.inc) + ')</button>' +
    '<button class="chip" data-act="ledger" data-k="out" aria-pressed="' + !isIn + '">الصرف (' + num(t.exp) + ')</button></div>';

  if (!rows.length) {
    html += emptyBox(isIn ? ICO.in : ICO.out,
      isIn ? 'مفيش دخل مسجل' : 'مفيش صرف مسجل',
      isIn ? 'سجّل كل مبلغ بيوصل للجمعية: مين دفعه، كام، وامتى.' : 'سجّل كل مبلغ بيطلع: لمين، كام، وبإذن إيه.',
      isIn ? 'add-income' : 'add-expense',
      isIn ? 'تسجيل دخل' : 'تسجيل صرف');
  } else {
    let lastMonth = '';
    html += '<div class="card" style="padding:10px 12px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center">' +
      '<span style="font-size:12.5px;color:var(--muted)">الإجمالي ' + (isIn ? 'المستلم' : 'المصروف') + '</span>' +
      '<b style="font-size:18px;color:' + (isIn ? 'var(--ok)' : 'var(--danger)') + '">' + num(isIn ? t.inc : t.exp) + ' ج.م</b></div>';
    html += '<ul class="tx">';
    rows.forEach((x) => {
      const mk = monthKey(x.date);
      if (mk !== lastMonth) {
        lastMonth = mk;
        const mt = sum(rows.filter((r) => monthKey(r.date) === mk), (r) => r.amount);
        html += '</ul><div class="mini-head" style="display:flex;justify-content:space-between"><span>' +
          monthFmt.format(dt(mk + '-01')) + '</span><span>' + num(mt) + ' ج.م</span></div><ul class="tx">';
      }
      html += ledgerRow(x, isIn);
    });
    html += '</ul>';
  }
  html += '<div class="fab-row"><button class="btn block" data-act="' + (isIn ? 'add-income' : 'add-expense') + '">' +
    ICO.plus + (isIn ? ' تسجيل دخل جديد' : ' تسجيل صرف جديد') + '</button></div>';
  html += '</div>';
  return html;
}

function ledgerRow(x, isIn) {
  let title, sub;
  if (isIn) {
    title = x.donor || 'متبرع';
    sub = (x.method || 'نقدي') + ' · ' + dateShort.format(dt(x.date)) + (x.note ? ' · ' + x.note : '');
  } else {
    const f = famById(x.familyId);
    title = f ? f.name : (x.beneficiary || 'صرف عام');
    sub = (x.kindLabel || 'مساعدة') + ' · ' + dateShort.format(dt(x.date)) + (x.note ? ' · ' + x.note : '');
  }
  return '<li><button class="tx-btn" data-act="edit-tx" data-k="' + (isIn ? 'in' : 'out') + '" data-id="' + x.id + '">' +
    '<span class="t-ico ' + (isIn ? 'q-in' : 'q-out') + '">' + (isIn ? ICO.in : ICO.out) + '</span>' +
    '<span class="t-main"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span>' +
    '<span class="t-amt ' + (isIn ? 'in' : 'out') + '">' + num(x.amount) + '</span></button></li>';
}

/* ============================================================
   التقارير
   ============================================================ */
function periodRange(p) {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  if (p === 'month') {
    return { from: new Date(y, m, 1), to: new Date(y, m + 1, 0), label: monthFmt.format(new Date(y, m, 1)) };
  }
  if (p === 'last') {
    const f = new Date(y, m - 1, 1), t = new Date(y, m, 0);
    return { from: f, to: t, label: monthFmt.format(f) };
  }
  if (p === 'year') {
    return { from: new Date(y, 0, 1), to: new Date(y, 11, 31), label: 'سنة ' + y };
  }
  return { from: null, to: null, label: 'كل الفترات' };
}

function inRange(iso, r) {
  if (!r.from) return true;
  const x = dt(iso);
  return x >= r.from && x <= r.to;
}

function reportData(p) {
  const r = periodRange(p);
  const income = DB.income.filter((x) => inRange(x.date, r));
  const expenses = DB.expenses.filter((x) => inRange(x.date, r));
  const byKind = {};
  expenses.forEach((x) => { const k = x.kindLabel || 'مساعدة'; byKind[k] = (byKind[k] || 0) + (Number(x.amount) || 0); });
  const byFam = {};
  expenses.forEach((x) => {
    if (!x.familyId) return;
    byFam[x.familyId] = (byFam[x.familyId] || 0) + (Number(x.amount) || 0);
  });
  const top = Object.entries(byFam).map(([id, v]) => ({ id, v, name: (famById(id) || {}).name || 'محذوفة' }))
    .sort((a, b) => b.v - a.v).slice(0, 5);
  return {
    period: p, label: r.label, range: r, income, expenses,
    incTotal: sum(income, (x) => x.amount), expTotal: sum(expenses, (x) => x.amount),
    byKind, top
  };
}

function viewReports() {
  const r = reportData(state.period);
  const t = totals();
  const kinds = Object.entries(r.byKind).sort((a, b) => b[1] - a[1]);
  const maxKind = kinds.length ? kinds[0][1] : 0;

  let html = '<div class="screen">';
  html += '<div class="period">' +
    pchip('month', 'هذا الشهر') + pchip('last', 'الشهر الماضي') + pchip('year', 'هذا العام') + pchip('all', 'الكل') + '</div>';

  html += '<div class="card">';
  html += '<div style="font-size:12.5px;color:var(--muted);margin-bottom:2px">' + esc(r.label) + '</div>';
  html += '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px">' +
    '<span style="font-size:13px">الرصيد الكلي الآن</span><b style="font-size:26px;letter-spacing:-.6px">' + num(t.bal) + ' <span style="font-size:13px;font-weight:600;color:var(--muted)">ج.م</span></b></div>';
  html += '<div class="balance-split" style="margin-top:14px">' +
    '<div style="background:#e6f2ee;border-color:#cfe6df"><small style="color:#2b6b57">الدخل في الفترة</small><b style="color:#1f7a4d">' + num(r.incTotal) + '</b></div>' +
    '<div style="background:#fbeceb;border-color:#f3d3d0"><small style="color:#8d3a34">الصرف في الفترة</small><b style="color:#b3261e">' + num(r.expTotal) + '</b></div>' +
    '</div></div>';

  if (kinds.length) {
    html += '<div class="card"><h3>الصرف حسب البند</h3>';
    kinds.forEach(([k, v]) => {
      const pct = maxKind ? Math.max(4, Math.round((v / maxKind) * 100)) : 0;
      html += '<div class="bar-row"><div class="bl"><span>' + esc(k) + '</span><b>' + num(v) + '</b></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div></div>';
    });
    html += '</div>';
  }

  if (r.top.length) {
    html += '<div class="card"><h3>أكثر الأسر استفادة</h3><table class="tbl"><tbody>';
    r.top.forEach((x) => {
      html += '<tr><td>' + esc(x.name) + '</td><td class="amt out" style="text-align:end">' + num(x.v) + ' ج.م</td></tr>';
    });
    html += '</tbody></table></div>';
  }

  const all = r.income.map((x) => ({ ...x, _k: 'in' })).concat(r.expenses.map((x) => ({ ...x, _k: 'out' })))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  if (all.length) {
    html += '<div class="card"><h3>حركات الفترة (' + all.length + ')</h3><table class="tbl">' +
      '<thead><tr><th>التاريخ</th><th>البيان</th><th style="text-align:end">المبلغ</th></tr></thead><tbody>';
    all.slice(0, 60).forEach((x) => {
      const isIn = x._k === 'in';
      const f = famById(x.familyId);
      const label = isIn ? (x.donor || 'متبرع') : (f ? f.name : (x.beneficiary || 'صرف عام'));
      html += '<tr><td style="white-space:nowrap">' + dateShort.format(dt(x.date)) + '</td><td>' + esc(label) + '</td>' +
        '<td class="amt ' + (isIn ? 'in' : 'out') + '" style="text-align:end">' + (isIn ? '+' : '−') + num(x.amount) + '</td></tr>';
    });
    html += '</tbody></table>' + (all.length > 60 ? '<p style="font-size:11.5px;color:var(--muted);margin-top:8px">يظهر أول 60 حركة — التقرير المطبوع فيه الكل.</p>' : '') + '</div>';
  } else {
    html += '<div class="card">' + emptyBox(ICO.chart, 'مفيش بيانات في الفترة دي', 'غيّر الفترة من فوق، أو سجّل أول حركة.', null, '') + '</div>';
  }

  html += '<div class="fab-row">' +
    '<button class="btn" style="flex:1" data-act="print">' + ICO.print + ' طباعة التقرير</button>' +
    '<button class="btn ghost" style="flex:1" data-act="backup">' + ICO.download + ' نسخة احتياطية</button></div>';
  html += '<div class="fab-row"><button class="btn ghost block" data-act="export-csv">' + ICO.upload + ' تصدير جدول Excel</button></div>';
  html += '<p style="font-size:11.5px;color:var(--muted);text-align:center;margin-top:14px">البيانات محفوظة على جهازك فقط — اعمل نسخة احتياطية كل فترة.</p>';
  html += creditHTML();
  html += '</div>';
  return html;
}

function pchip(id, label) {
  return '<button class="chip" data-act="period" data-p="' + id + '" aria-pressed="' + (state.period === id) + '">' + label + '</button>';
}

/* ---------- الطباعة ---------- */
function printReport() {
  const r = reportData(state.period);
  const t = totals();
  const famCount = DB.families.length;
  const kinds = Object.entries(r.byKind).sort((a, b) => b[1] - a[1]);
  const all = r.income.map((x) => ({ ...x, _k: 'in' })).concat(r.expenses.map((x) => ({ ...x, _k: 'out' })))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  let h = '<h1>' + esc(DB.org.name || 'صندوق الخير') + '</h1>';
  h += '<div class="p-meta">تقرير مالي — ' + esc(r.label) + ' · تاريخ الطباعة: ' + dateFmt.format(new Date()) + '</div>';
  h += '<div class="p-tot">' +
    '<div><small>الدخل في الفترة</small><b>' + num(r.incTotal) + ' ج.م</b></div>' +
    '<div><small>الصرف في الفترة</small><b>' + num(r.expTotal) + ' ج.م</b></div>' +
    '<div><small>الرصيد الكلي</small><b>' + num(t.bal) + ' ج.م</b></div></div>';

  h += '<h2>ملخص</h2><table><tbody>' +
    '<tr><th style="width:60%">عدد الأسر المسجلة</th><td>' + famCount + '</td></tr>' +
    '<tr><th>عدد حركات الدخل في الفترة</th><td>' + r.income.length + '</td></tr>' +
    '<tr><th>عدد حركات الصرف في الفترة</th><td>' + r.expenses.length + '</td></tr></tbody></table>';

  if (kinds.length) {
    h += '<h2>الصرف حسب البند</h2><table><thead><tr><th>البند</th><th>المبلغ (ج.م)</th></tr></thead><tbody>';
    kinds.forEach(([k, v]) => { h += '<tr><td>' + esc(k) + '</td><td>' + num(v) + '</td></tr>'; });
    h += '</tbody></table>';
  }

  if (all.length) {
    h += '<h2>تفصيل الحركات</h2><table><thead><tr><th>التاريخ</th><th>النوع</th><th>البيان</th><th>المبلغ (ج.م)</th></tr></thead><tbody>';
    all.forEach((x) => {
      const isIn = x._k === 'in';
      const f = famById(x.familyId);
      const label = isIn ? (x.donor || 'متبرع') + (x.method ? ' — ' + x.method : '') : (f ? f.name : (x.beneficiary || 'صرف عام')) + (x.kindLabel ? ' — ' + x.kindLabel : '');
      h += '<tr><td>' + dateShort.format(dt(x.date)) + '</td><td>' + (isIn ? 'دخل' : 'صرف') + '</td><td>' + esc(label) + '</td><td>' + (isIn ? '' : '-') + num(x.amount) + '</td></tr>';
    });
    h += '</tbody></table>';
  }

  h += '<div class="p-sign"><span>توقيع المسؤول: ..............................</span><span>التاريخ: ..............................</span></div>';
  h += '<div class="p-credit">' + CREDIT_LINE + '<br>' + phoneHTML('p-phone') + '</div>';
  $('#print-area').innerHTML = h;
  setTimeout(() => window.print(), 80);
}

/* ---------- تنزيل ملفات ---------- */
function download(name, text, mime) {
  try {
    const blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
    return true;
  } catch (e) { toast('مش قادر ينزّل الملف على المتصفح ده'); return false; }
}

function backup() {
  const name = 'khair-backup-' + todayISO() + '.json';
  const text = JSON.stringify(DB, null, 1);
  const markDone = (how) => {
    DB.lastBackup = new Date().toISOString();
    storePut(DB);
    const el = document.querySelector('.bk-last');
    if (el) el.textContent = 'آخر نسخة احتياطية: ' + dateFmt.format(new Date());
    render();
    toast(how === 'share' ? 'اختار واتساب وابعت الملف لنفسك' : 'تم تنزيل الملف — احفظه في مكان آمن');
  };
  let file = null;
  try { file = new File([text], name, { type: 'application/json' }); } catch (e) {}
  if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], title: 'نسخة احتياطية — صندوق الخير' })
      .then(() => markDone('share'))
      .catch((err) => {
        if (err && err.name === 'AbortError') { toast('اتلغت المشاركة — جرّب تاني'); return; }
        download(name, text); markDone('download');
      });
  } else {
    download(name, text); markDone('download');
  }
}

function exportCSV() {
  const rows = [['النوع', 'التاريخ', 'البيان', 'البند', 'المبلغ']];
  DB.income.forEach((x) => rows.push(['دخل', x.date, x.donor || '', x.method || '', x.amount]));
  DB.expenses.forEach((x) => {
    const f = famById(x.familyId);
    rows.push(['صرف', x.date, f ? f.name : (x.beneficiary || 'صرف عام'), x.kindLabel || '', x.amount]);
  });
  const csv = '\ufeff' + rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  if (download('حركات-الجمعية-' + todayISO() + '.csv', csv, 'text/csv;charset=utf-8')) toast('تم تصدير الجدول');
}

/* ============================================================
   الملفات والصور
   ============================================================ */
let lbFiles = [];

function readFileAsDataURL(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result);
    fr.onerror = rej;
    fr.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

async function compressImage(file) {
  const data = await readFileAsDataURL(file);
  const img = await loadImage(data);
  const max = 1000;
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * scale));
  c.height = Math.max(1, Math.round(img.height * scale));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.68);
}

async function addFiles(fileList) {
  const files = Array.from(fileList || []);
  for (const f of files) {
    try {
      if (f.type && f.type.startsWith('image/')) {
        const data = await compressImage(f);
        state.draftFiles.push({ id: uid(), name: f.name || 'صورة', type: 'image/jpeg', data });
      } else {
        if (f.size > 1500000) { toast('الملف كبير — الحد 1.5 ميجا'); continue; }
        const data = await readFileAsDataURL(f);
        state.draftFiles.push({ id: uid(), name: f.name || 'ملف', type: f.type || 'file', data });
      }
    } catch (e) { toast('مش قادر يقرا الملف ده'); }
  }
  renderThumbs();
}

function renderThumbs() {
  const box = $('#thumbs');
  if (!box) return;
  if (!state.draftFiles.length) { box.innerHTML = ''; return; }
  box.innerHTML = state.draftFiles.map((f, i) => {
    if (f.type && f.type.startsWith('image/')) {
      return '<span class="thumb"><img src="' + f.data + '" alt="' + esc(f.name) + '"><button type="button" class="rm" data-act="rm-file" data-i="' + i + '" aria-label="حذف">×</button></span>';
    }
    return '<span class="thumb doc">' + esc((f.name || 'ملف').slice(0, 22)) + '<button type="button" class="rm" data-act="rm-file" data-i="' + i + '" aria-label="حذف">×</button></span>';
  }).join('');
}

function filesField() {
  return '<div class="field"><label>الصور والملفات (اختياري)</label>' +
    '<div class="attach-row">' +
    '<button type="button" class="attach-btn" data-act="pick-camera">' + ICO.camera + ' صورة بالكاميرا</button>' +
    '<button type="button" class="attach-btn" data-act="pick-gallery">' + ICO.folder + ' من الملفات</button>' +
    '</div><div class="thumbs" id="thumbs"></div>' +
    '<input type="file" id="file-camera" accept="image/*" capture="environment" hidden>' +
    '<input type="file" id="file-gallery" accept="image/*,application/pdf" multiple hidden>' +
    '</div>';
}

/* ============================================================
   نموذج الأسرة
   ============================================================ */
function familySheet(id) {
  const f = id ? famById(id) : null;
  state.draftFiles = f && f.files ? JSON.parse(JSON.stringify(f.files)) : [];
  const v = (k) => esc(f && f[k] != null ? f[k] : '');
  const sel = (k, dflt) => ((f && f[k]) || dflt);

  let h = sheetHead(f ? 'تعديل بيانات الأسرة' : 'أسرة جديدة');
  h += '<form class="sheet-body" data-form="family" data-id="' + (f ? f.id : '') + '">';
  h += '<div class="field"><label>اسم الأسرة أو المسؤول *</label>' +
    '<input class="input" name="name" required placeholder="مثال: أم محمد" value="' + v('name') + '" /></div>';
  h += '<div class="row2">' +
    '<div class="field"><label>عدد الأفراد</label><input class="input" name="members" type="number" min="0" inputmode="numeric" placeholder="5" value="' + v('members') + '" /></div>' +
    '<div class="field"><label>المنطقة</label><input class="input" name="area" placeholder="شبين الكوم" value="' + v('area') + '" /></div>' +
    '</div>';
  h += '<div class="field"><label>الحالة</label><div class="seg">' +
    segRadio('status', 'due', 'مستحق', sel('status', 'due')) +
    segRadio('status', 'review', 'قيد الدراسة', sel('status', 'due')) +
    segRadio('status', 'paused', 'موقوف', sel('status', 'due')) +
    '</div></div>';
  h += '<div class="row2">' +
    '<div class="field"><label>نوع الحالة</label><select class="input" name="category">' +
    '<option value="">— اختر —</option>' +
    CATS.map((c) => '<option' + (sel('category', '') === c ? ' selected' : '') + '>' + c + '</option>').join('') +
    '</select></div>' +
    '<div class="field"><label>الهاتف</label><input class="input" name="phone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx" value="' + v('phone') + '" /></div>' +
    '</div>';
  h += '<div class="field"><label>العنوان بالتفصيل</label><input class="input" name="address" placeholder="الشارع، رقم العمارة، علامة مميزة" value="' + v('address') + '" /></div>';
  h += '<div class="field"><label>المساعدة الشهرية (ج.م)</label><input class="input" name="monthly" type="number" min="0" inputmode="numeric" placeholder="300" value="' + v('monthly') + '" /></div>';
  h += '<div class="field"><label>الاحتياجات والملاحظات</label><textarea class="input" name="notes" placeholder="مثال: 3 أطفال في المدارس، محتاجة دوا شهري">' + v('notes') + '</textarea></div>';
  h += filesField();
  h += '<div class="sheet-actions sticky"><button type="button" class="btn ghost" data-act="close-sheet">إلغاء</button>' +
    '<button type="submit" class="btn">' + (f ? 'حفظ التعديلات' : 'حفظ الأسرة') + '</button></div>';
  h += '</form>';
  openSheet(h);
  markSegs();
  renderThumbs();
}

function markSegs() {
  document.querySelectorAll('.seg input[type=radio]').forEach((r) => {
    const lab = r.closest('label');
    if (lab) lab.classList.toggle('on', r.checked);
  });
}

function segRadio(name, value, label, current) {
  return '<label><input type="radio" name="' + name + '" value="' + value + '"' + (current === value ? ' checked' : '') + '><span>' + label + '</span></label>';
}

async function saveFamily(form) {
  const fd = new FormData(form);
  const name = String(fd.get('name') || '').trim();
  if (!name) { toast('اكتب اسم الأسرة الأول'); return; }
  const id = form.dataset.id;
  const data = {
    name,
    members: Number(fd.get('members')) || 0,
    area: String(fd.get('area') || '').trim(),
    status: String(fd.get('status') || 'due'),
    category: String(fd.get('category') || ''),
    phone: String(fd.get('phone') || '').trim(),
    address: String(fd.get('address') || '').trim(),
    monthly: Number(fd.get('monthly')) || 0,
    notes: String(fd.get('notes') || '').trim(),
    files: state.draftFiles.slice()
  };
  if (id) {
    const f = famById(id);
    if (f) Object.assign(f, data);
  } else {
    DB.families.push(Object.assign({ id: uid(), createdAt: new Date().toISOString() }, data));
  }
  await storePut(DB);
  closeSheet();
  render();
  toast(id ? 'تم حفظ التعديلات' : 'تمت إضافة الأسرة');
}

/* ============================================================
   نموذج الدخل
   ============================================================ */
function incomeSheet(id) {
  const x = id ? DB.income.find((i) => i.id === id) : null;
  state.draftFiles = x && x.files ? JSON.parse(JSON.stringify(x.files)) : [];
  let h = sheetHead(x ? 'تعديل حركة دخل' : 'تسجيل دخل');
  h += '<form class="sheet-body" data-form="income" data-id="' + (x ? x.id : '') + '">';
  h += '<div class="field"><label>المبلغ (ج.م) *</label>' +
    '<input class="input" name="amount" type="number" inputmode="decimal" min="0" step="0.01" required placeholder="0" value="' + (x ? x.amount : '') + '" style="font-size:24px;font-weight:700;letter-spacing:-.5px" /></div>';
  h += '<div class="row2">' +
    '<div class="field"><label>التاريخ</label><input class="input" name="date" type="date" value="' + (x ? x.date : todayISO()) + '" /></div>' +
    '<div class="field"><label>طريقة الاستلام</label><select class="input" name="method">' +
    METHODS_IN.map((m) => '<option' + ((x ? x.method : 'نقدي') === m ? ' selected' : '') + '>' + m + '</option>').join('') +
    '</select></div></div>';
  h += '<div class="field"><label>اسم المتبرع</label><input class="input" name="donor" placeholder="مثال: الحاج عبد الله" value="' + esc(x ? x.donor || '' : '') + '" /></div>';
  h += '<div class="field"><label>ملاحظة</label><input class="input" name="note" placeholder="اختياري" value="' + esc(x ? x.note || '' : '') + '" /></div>';
  h += filesField();
  h += '<div class="sheet-actions sticky">' +
    (x ? '<button type="button" class="btn danger" data-act="delete-tx" data-k="in" data-id="' + x.id + '">حذف</button>' : '<button type="button" class="btn ghost" data-act="close-sheet">إلغاء</button>') +
    '<button type="submit" class="btn">' + (x ? 'حفظ' : 'تسجيل الدخل') + '</button></div>';
  h += '</form>';
  openSheet(h);
  markSegs();
  renderThumbs();
}

/* ============================================================
   نموذج الصرف
   ============================================================ */
function expenseSheet(id, presetFamilyId) {
  const x = id ? DB.expenses.find((i) => i.id === id) : null;
  state.draftFiles = x && x.files ? JSON.parse(JSON.stringify(x.files)) : [];
  const famId = x ? x.familyId : presetFamilyId || '';
  const kindCur = x ? x.kindLabel : 'مساعدة';

  let h = sheetHead(x ? 'تعديل حركة صرف' : 'تسجيل صرف');
  h += '<form class="sheet-body" data-form="expense" data-id="' + (x ? x.id : '') + '">';
  h += '<div class="field"><label>المبلغ (ج.م) *</label>' +
    '<input class="input" name="amount" type="number" inputmode="decimal" min="0" step="0.01" required placeholder="0" value="' + (x ? x.amount : '') + '" style="font-size:24px;font-weight:700;letter-spacing:-.5px" /></div>';
  h += '<div class="field"><label>لمين؟</label><select class="input" name="familyId">' +
    '<option value="">— صرف عام (بدون أسرة) —</option>' +
    DB.families.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'))
      .map((f) => '<option value="' + f.id + '"' + (famId === f.id ? ' selected' : '') + '>' + esc(f.name) + (f.area ? ' — ' + esc(f.area) : '') + '</option>').join('') +
    '</select>' + (DB.families.length ? '' : '<div class="hint">لسه مفيش أسر مسجلة — تقدر تصرف كصرف عام، أو تضيف أسرة الأول.</div>') + '</div>';
  h += '<div class="field"><label>بإذن إيه؟</label><div class="seg">' +
    KINDS_OUT.map((k) => segRadio('kind', k, k, kindCur)).join('') + '</div></div>';
  h += '<div class="row2">' +
    '<div class="field"><label>التاريخ</label><input class="input" name="date" type="date" value="' + (x ? x.date : todayISO()) + '" /></div>' +
    '<div class="field"><label>ملاحظة</label><input class="input" name="note" placeholder="اختياري" value="' + esc(x ? x.note || '' : '') + '" /></div>' +
    '</div>';
  h += filesField();
  h += '<div class="sheet-actions sticky">' +
    (x ? '<button type="button" class="btn danger" data-act="delete-tx" data-k="out" data-id="' + x.id + '">حذف</button>' : '<button type="button" class="btn ghost" data-act="close-sheet">إلغاء</button>') +
    '<button type="submit" class="btn">' + (x ? 'حفظ' : 'تسجيل الصرف') + '</button></div>';
  h += '</form>';
  openSheet(h);
  markSegs();
  renderThumbs();
}

async function saveTx(form, kind) {
  const fd = new FormData(form);
  const amount = Number(fd.get('amount'));
  if (!amount || amount <= 0) { toast('اكتب المبلغ الأول'); return; }
  const id = form.dataset.id;
  const base = {
    amount,
    date: String(fd.get('date') || todayISO()),
    note: String(fd.get('note') || '').trim(),
    files: state.draftFiles.slice()
  };
  if (kind === 'in') {
    base.donor = String(fd.get('donor') || '').trim();
    base.method = String(fd.get('method') || 'نقدي');
  } else {
    base.familyId = String(fd.get('familyId') || '');
    base.kindLabel = String(fd.get('kind') || 'مساعدة');
  }
  const list = kind === 'in' ? DB.income : DB.expenses;
  if (id) {
    const x = list.find((i) => i.id === id);
    if (x) Object.assign(x, base);
  } else {
    list.push(Object.assign({ id: uid(), createdAt: new Date().toISOString() }, base));
  }
  await storePut(DB);
  closeSheet();
  render();
  toast(id ? 'تم الحفظ' : (kind === 'in' ? 'تم تسجيل الدخل' : 'تم تسجيل الصرف'));
}

/* ============================================================
   تفاصيل الأسرة
   ============================================================ */
function familyDetail(id) {
  const f = famById(id);
  if (!f) return;
  const st = FAM_STATUS[f.status] || FAM_STATUS.due;
  const files = f.files || [];
  lbFiles = files.filter((x) => x.type && x.type.startsWith('image/'));
  const aid = DB.expenses.filter((x) => x.familyId === f.id).sort((a, b) => (a.date < b.date ? 1 : -1));
  const aidTotal = sum(aid, (x) => x.amount);
  const photo = files.find((x) => x.type && x.type.startsWith('image/'));

  let h = sheetHead('بيانات الأسرة');
  h += '<div class="sheet-body">';
  h += '<div class="detail-top">' +
    (photo ? '<span class="avatar has-photo" style="background-image:url(' + photo.data + ')"></span>' : '<span class="avatar">' + esc((f.name || '؟').slice(0, 1)) + '</span>') +
    '<div><h4>' + esc(f.name) + '</h4><p>' + esc([f.category, f.area].filter(Boolean).join(' · ') || '—') + '</p>' +
    '<span class="tag ' + st.cls + '" style="margin-top:4px;display:inline-block">' + st.label + '</span></div></div>';

  h += '<div class="kv">' +
    row('عدد الأفراد', f.members ? f.members + ' فرد' : '—') +
    row('الهاتف', f.phone ? '<a href="tel:' + esc(f.phone) + '" style="color:var(--teal);text-decoration:none">' + esc(f.phone) + '</a>' : '—') +
    row('العنوان', f.address || '—') +
    row('المنطقة', f.area || '—') +
    row('المساعدة الشهرية', f.monthly ? num(f.monthly) + ' ج.م' : '—') +
    row('إجمالي ما استلمته', num(aidTotal) + ' ج.م') +
    '</div>';

  if (f.notes) {
    h += '<div class="mini-head">الاحتياجات والملاحظات</div><div class="card" style="font-size:13.5px">' + esc(f.notes) + '</div>';
  }

  if (files.length) {
    h += '<div class="mini-head">الصور والملفات (' + files.length + ')</div><div class="thumbs">' +
      files.map((x, i) => {
        if (x.type && x.type.startsWith('image/')) {
          return '<button type="button" class="thumb" data-act="open-photo" data-i="' + i + '"><img src="' + x.data + '" alt="' + esc(x.name) + '"></button>';
        }
        return '<a class="thumb doc" href="' + x.data + '" target="_blank" rel="noopener">' + esc((x.name || 'ملف').slice(0, 22)) + '</a>';
      }).join('') + '</div>';
  }

  if (aid.length) {
    h += '<div class="mini-head">سجل المساعدات (' + aid.length + ')</div><ul class="tx">' +
      aid.map((x) => '<li><span class="t-ico q-out">' + ICO.out + '</span><span class="t-main"><b>' + esc(x.kindLabel || 'مساعدة') + '</b>' +
        '<small>' + dateShort.format(dt(x.date)) + (x.note ? ' · ' + esc(x.note) : '') + '</small></span>' +
        '<span class="t-amt out">' + num(x.amount) + '</span></li>').join('') + '</ul>';
  }

  h += '<div class="sheet-actions">' +
    '<button type="button" class="btn ghost" data-act="edit-family" data-id="' + f.id + '">' + ICO.edit + ' تعديل</button>' +
    '<button type="button" class="btn" data-act="pay-family" data-id="' + f.id + '">' + ICO.out + ' صرف للأسرة</button></div>';
  h += '<div class="sheet-actions"><button type="button" class="btn danger block" data-act="delete-family" data-id="' + f.id + '">حذف الأسرة من السجل</button></div>';
  h += '</div>';
  openSheet(h);
}

function row(k, v) { return '<div><span>' + k + '</span><b>' + v + '</b></div>'; }

/* ============================================================
   الإعدادات
   ============================================================ */
function settingsSheet() {
  const size = JSON.stringify(DB).length;
  const mb = (size / 1048576).toFixed(2);
  const photos = DB.families.reduce((s, f) => s + (f.files ? f.files.length : 0), 0);
  const last = DB.lastBackup ? dateFmt.format(new Date(DB.lastBackup)) : 'لسه معملتش نسخة';
  let h = sheetHead('الإعدادات');
  h += '<div class="sheet-body">';
  h += '<div class="settings-list" style="margin-bottom:14px">' +
    sbtn('share-app', ICO.share, 'شارك البرنامج', 'ابعت لينك البرنامج لأي حد يحب يستخدمه') + '</div>';
  h += '<div class="card bk-card">';
  h += '<div class="bk-head">' + ICO.shield + '<b>النسخة الاحتياطية</b></div>';
  h += '<p class="bk-text">الملف ده فيه كل حاجة: الأسر وأسماؤها وصورها، وكل الدخل والصرف. لو بعتّه لنفسك على واتساب، تبقى عندك نسخة محفوظة بره التليفون — ولو التليفون ضاع أو اتغير، ترجّع كل حاجة من الملف ده.</p>';
  h += '<button type="button" class="btn gold block" data-act="backup">' + ICO.download + ' احفظ نسخة دلوقتي</button>';
  h += '<p class="bk-hint">هيفتح المشاركة على طول — اختار واتساب وابعت الملف لنفسك.</p>';
  h += '<button type="button" class="btn ghost block" data-act="restore" style="margin-top:10px">' + ICO.upload + ' استعادة من ملف</button>';
  h += '<p class="bk-last">آخر نسخة احتياطية: ' + esc(last) + '</p>';
  h += '</div>';
  h += '<div class="field" style="margin-top:16px"><label>اسم الجمعية (يظهر في التقارير)</label>' +
    '<input class="input" id="org-input" value="' + esc(DB.org.name || '') + '" /></div>';
  h += '<button type="button" class="btn block" data-act="save-org">حفظ الاسم</button>';
  h += '<div class="mini-head">مساعدة</div>';
  h += '<div class="settings-list">' + sbtn('show-intro', ICO.box, 'شرح التطبيق من الأول', 'إزاي تسجّل أسرة، وتاخد نسخة احتياطية') + '</div>';
  h += '<div class="mini-head">تصدير</div>';
  h += '<div class="settings-list">' + sbtn('export-csv', ICO.chart, 'تصدير جدول Excel', 'كل الحركات في ملف CSV') + '</div>';
  h += '<div class="mini-head">المساحة المستخدمة</div>';
  h += '<div class="card"><div style="display:flex;justify-content:space-between;font-size:13px"><span>حجم البيانات</span><b>' + mb + ' ميجا</b></div>' +
    '<div class="meter"><i style="width:' + Math.min(100, Math.max(2, (size / 4194304) * 100)) + '%"></i></div>' +
    '<p style="font-size:11.5px;color:var(--muted);margin-top:8px">' + DB.families.length + ' أسرة · ' + photos + ' مرفق · ' + (DB.income.length + DB.expenses.length) + ' حركة</p></div>';
  h += '<div class="mini-head">عن التطبيق</div>';
  h += '<div class="card" style="font-size:12.5px;color:var(--ink-2);line-height:1.75">' +
    '<b style="display:flex;align-items:center;gap:6px;margin-bottom:6px">' + ICO.shield + ' بياناتك عندك</b>' +
    'كل ما تكتبه — أسماء الأسر، الصور، المبالغ — محفوظ على جهازك أنت بس. مفيش أي حاجة بتترفع على أي سيرفر، ومحدش يقدر يشوفها غيرك.' +
    '<br><br>وعشان كده الملف اللي بتعمله نسخة احتياطية هو أمانك: خليه في مكان تاني غير التليفون.' +
    '<br><br><span style="color:var(--muted)">' + CREDIT_LINE + '<br>' + phoneHTML('credit-phone plain') + '</span>' +
    '</div>';
  h += '<div class="settings-list" style="margin-top:12px">' + sbtn('delete-all', ICO.trash, 'حذف كل البيانات', 'لا يمكن الرجوع بعدها', true) + '</div>';
  h += '</div>';
  openSheet(h);
}

function sbtn(act, icon, title, sub, danger) {
  return '<button type="button" class="' + (danger ? 'danger' : '') + '" data-act="' + act + '">' +
    '<span class="s-ico">' + icon + '</span><span class="s-txt"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span></button>';
}

function pickRestoreFile() {
  let inp = document.getElementById('restore-input');
  if (!inp) {
    inp = document.createElement('input');
    inp.type = 'file';
    inp.id = 'restore-input';
    inp.accept = '.json,application/json';
    inp.style.display = 'none';
    document.body.appendChild(inp);
  }
  inp.click();
}

/* ---------- تأكيد ---------- */
let pendingConfirm = null;
function confirmSheet(title, text, label, fn) {
  pendingConfirm = fn;
  openSheet(sheetHead(title) + '<div class="sheet-body"><p style="font-size:14px;color:var(--ink-2);margin-bottom:6px">' + esc(text) + '</p>' +
    '<div class="sheet-actions"><button type="button" class="btn ghost" data-act="close-sheet">إلغاء</button>' +
    '<button type="button" class="btn danger" data-act="confirm-yes">' + esc(label) + '</button></div></div>');
}


/* ---------- شاشة الترحيب (أول فتح) ---------- */
function showIntro(force) {
  if (document.querySelector('.intro')) return;
  const div = document.createElement('div');
  div.className = 'intro';
  div.innerHTML =
    '<div class="intro-card">' +
      '<div class="intro-mark">' + ICO.shield + '</div>' +
      '<h1>صندوق الخير</h1>' +
      '<p class="intro-sub">برنامج بسيط لإدارة جمعية خيرية — من غير ورق ولا حسابات معقدة.</p>' +
      '<ul class="intro-list">' +
        '<li><b>سجل الأسر</b><span>الاسم، عدد الأفراد، الحالة، والعنوان — ومعاها صور الأوراق.</span></li>' +
        '<li><b>الدخل والصرف</b><span>كل مبلغ داخل وخارج، والرصيد بيتحسب لوحده على طول.</span></li>' +
        '<li><b>تقارير</b><span>تقرير جاهز للطباعة في أي وقت، وتصدير جدول Excel.</span></li>' +
      '</ul>' +
      '<div class="intro-note"><b>' + ICO.shield + ' بياناتك على تليفونك</b>' +
        '<p>مفيش أي حاجة بتترفع على النت. كل واحد بيفتح البرنامج بيلاقي نسخة فاضية على تليفونه، ومحدش بيشوف بيانات حد تاني.</p></div>' +
      '<div class="intro-note gold"><b>⚠️ اعمل نسخة احتياطية</b>' +
        '<p>من ⚙️ فوق ← «احفظ نسخة دلوقتي» وابعت الملف لنفسك على واتساب. لو التليفون اتغير، ترجّع كل حاجة من الملف.</p></div>' +
      '<button type="button" class="btn block intro-start" data-act="intro-done">ابدأ الاستخدام</button>' +
      '<p class="intro-foot">' + CREDIT_LINE + '</p>' +
    '</div>';
  document.body.appendChild(div);
  document.body.classList.add('intro-open');
}

function hideIntro() {
  const el = document.querySelector('.intro');
  if (el) el.remove();
  document.body.classList.remove('intro-open');
  DB.introSeen = true;
  storePut(DB);
}

/* ============================================================
   الأحداث
   ============================================================ */
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;

  if (act === 'close-sheet') { closeSheet(); return; }
  if (act === 'intro-done') { hideIntro(); return; }
  if (act === 'show-intro') { closeSheet(); setTimeout(() => showIntro(true), 220); return; }
  if (act === 'go') { go(el.dataset.tab); return; }
  if (act === 'open-settings') { settingsSheet(); return; }
  if (act === 'share-app') { shareApp(); return; }
  if (act === 'add-family') { familySheet(); return; }
  if (act === 'add-income') { incomeSheet(); return; }
  if (act === 'add-expense') { expenseSheet(); return; }
  if (act === 'filter') { state.filter = el.dataset.f; render(); return; }
  if (act === 'period') { state.period = el.dataset.p; render(); return; }
  if (act === 'ledger') { go(el.dataset.k === 'in' ? 'income' : 'expenses'); return; }
  if (act === 'open-family') { familyDetail(el.dataset.id); return; }
  if (act === 'edit-family') { familySheet(el.dataset.id); return; }
  if (act === 'pay-family') { expenseSheet(null, el.dataset.id); return; }
  if (act === 'edit-tx') { el.dataset.k === 'in' ? incomeSheet(el.dataset.id) : expenseSheet(el.dataset.id); return; }
  if (act === 'print') { printReport(); return; }
  if (act === 'backup') { backup(); return; }
  if (act === 'export-csv') { exportCSV(); return; }
  if (act === 'restore') { pickRestoreFile(); return; }
  if (act === 'pick-camera') { const i = $('#file-camera'); if (i) i.click(); return; }
  if (act === 'pick-gallery') { const i = $('#file-gallery'); if (i) i.click(); return; }
  if (act === 'rm-file') { state.draftFiles.splice(Number(el.dataset.i), 1); renderThumbs(); return; }
  if (act === 'save-org') {
    const v = ($('#org-input') || {}).value || '';
    DB.org.name = v.trim() || 'صندوق الخير';
    await storePut(DB); render(); toast('تم حفظ الاسم'); closeSheet(); return;
  }
  if (act === 'open-photo') { openLightbox(Number(el.dataset.i)); return; }
  if (act === 'close-lightbox') { const lb = $('.lightbox'); if (lb) lb.remove(); return; }
  if (act === 'confirm-yes') { const fn = pendingConfirm; pendingConfirm = null; closeSheet(); if (fn) fn(); return; }
  if (act === 'delete-family') {
    const id = el.dataset.id;
    const f = famById(id);
    confirmSheet('حذف الأسرة', 'هتحذف «' + (f ? f.name : '') + '» وكل صورها من السجل. حركات الصرف المسجلة لها هتفضل موجودة باسمها.', 'حذف نهائي', async () => {
      DB.families = DB.families.filter((x) => x.id !== id);
      await storePut(DB); render(); toast('تم حذف الأسرة');
    });
    return;
  }
  if (act === 'delete-tx') {
    const kind = el.dataset.k, id = el.dataset.id;
    confirmSheet('حذف الحركة', 'هتحذف الحركة دي من السجل نهائي.', 'حذف', async () => {
      if (kind === 'in') DB.income = DB.income.filter((x) => x.id !== id);
      else DB.expenses = DB.expenses.filter((x) => x.id !== id);
      await storePut(DB); render(); toast('تم الحذف');
    });
    return;
  }
  if (act === 'delete-all') {
    confirmSheet('حذف كل البيانات', 'هتحذف كل الأسر وكل الحركات وكل الصور. الخطوة دي مفيش رجوع فيها. متأكد؟', 'حذف كل حاجة', async () => {
      DB = blank();
      await storePut(DB); render(); toast('تم حذف كل البيانات');
    });
    return;
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const k = form.dataset.form;
  if (k === 'family') saveFamily(form);
  else if (k === 'income') saveTx(form, 'in');
  else if (k === 'expense') saveTx(form, 'out');
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'fam-search') {
    state.q = e.target.value;
    refreshFamilyList();
  }
});

document.addEventListener('change', (e) => {
  if (e.target && e.target.type === 'radio' && e.target.name) {
    const grp = document.querySelectorAll('.seg input[name="' + e.target.name + '"]');
    grp.forEach((r) => { const lab = r.closest('label'); if (lab) lab.classList.toggle('on', r.checked); });
  }
});

document.addEventListener('change', async (e) => {
  if (e.target.id === 'file-camera' || e.target.id === 'file-gallery') {
    await addFiles(e.target.files);
    e.target.value = '';
  }
  if (e.target.id === 'restore-input' && e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data || !Array.isArray(data.families) || !Array.isArray(data.income) || !Array.isArray(data.expenses)) throw new Error('bad');
      confirmSheet('استعادة النسخة', 'البيانات الحالية هتتبدل بالنسخة اللي في الملف. متأكد؟', 'استعادة', async () => {
        DB = Object.assign(blank(), data);
        await storePut(DB); render(); toast('تم استرجاع النسخة');
      });
    } catch (err) { toast('الملف ده مش نسخة احتياطية صحيحة'); }
  }
});

function refreshFamilyList() {
  const ul = $('#view .fam');
  if (!ul) return;
  const q = state.q.trim();
  let list = DB.families.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'));
  if (state.filter !== 'all') list = list.filter((f) => f.status === state.filter);
  if (q) list = list.filter((f) => (f.name + ' ' + (f.phone || '') + ' ' + (f.area || '') + ' ' + (f.category || '') + ' ' + (f.notes || '')).includes(q));
  ul.innerHTML = list.length ? list.map(famRow).join('') : '<li>' + emptyBox(ICO.search, 'مفيش نتائج', 'جرّب كلمة تانية.', null, '') + '</li>';
}

function openLightbox(i) {
  const f = lbFiles[i];
  if (!f) return;
  const div = document.createElement('div');
  div.className = 'lightbox';
  div.innerHTML = '<button class="lb-close" data-act="close-lightbox" aria-label="إغلاق">' + ICO.x + '</button><img src="' + f.data + '" alt="">';
  div.addEventListener('click', (ev) => { if (ev.target === div) div.remove(); });
  document.body.appendChild(div);
}

/* ============================================================
   التشغيل
   ============================================================ */
const DEMO = /(\?|&)demo=1/.test(location.search);

function demoSeed() {
  const today = todayISO();
  const m = (n) => { const d0 = new Date(); d0.setDate(d0.getDate() - n); d0.setMinutes(d0.getMinutes() - d0.getTimezoneOffset()); return d0.toISOString().slice(0, 10); };
  DB.org.name = 'جمعية الخير';
  DB.families = [
    { id: 'f1', name: 'أم محمد', members: 5, area: 'شبين الكوم', status: 'due', category: 'أرملة', phone: '01001234567', address: 'شارع الجمهورية، عمارة 12', monthly: 400, notes: '3 أطفال في المدارس، محتاجة دوا شهري', files: [] },
    { id: 'f2', name: 'أسرة الحاج سيد', members: 7, area: 'منوف', status: 'due', category: 'أسرة كبيرة', phone: '01109876543', address: 'بجوار مسجد النور', monthly: 500, notes: 'الأب مريض ومش قادر يشتغل', files: [] },
    { id: 'f3', name: 'يتامى عبد الرحمن', members: 3, area: 'قويسنا', status: 'due', category: 'يتيم', phone: '', address: '', monthly: 350, notes: '', files: [] },
    { id: 'f4', name: 'أم إبراهيم', members: 4, area: 'شبين الكوم', status: 'review', category: 'محتاج', phone: '01205556677', address: 'عزبة الشامي', monthly: 0, notes: 'تحت الدراسة', files: [] },
    { id: 'f5', name: 'أم يوسف', members: 2, area: 'الباجور', status: 'paused', category: 'أخرى', phone: '', address: '', monthly: 0, notes: '', files: [] }
  ];
  DB.income = [
    { id: 'i1', amount: 5000, date: m(1), donor: 'الحاج عبد الله', method: 'نقدي', note: 'تبرع شهري' },
    { id: 'i2', amount: 3000, date: m(3), donor: 'د. أحمد سمير', method: 'تحويل بنكي', note: '' },
    { id: 'i3', amount: 1200, date: m(6), donor: 'أهل الخير', method: 'فودافون كاش', note: 'جمعية المسجد' },
    { id: 'i4', amount: 2500, date: m(9), donor: 'م. هشام', method: 'إنستاباي', note: 'زكاة' }
  ];
  DB.expenses = [
    { id: 'e1', amount: 400, date: m(1), familyId: 'f1', kindLabel: 'كفالة', note: 'مساعدة الشهر' },
    { id: 'e2', amount: 500, date: m(2), familyId: 'f2', kindLabel: 'كفالة', note: '' },
    { id: 'e3', amount: 350, date: m(4), familyId: 'f3', kindLabel: 'صدقة', note: 'مصاريف مدرسة' },
    { id: 'e4', amount: 900, date: m(5), familyId: '', kindLabel: 'مساعدة', note: 'حالة عاجلة - حريق' },
    { id: 'e5', amount: 400, date: m(8), familyId: 'f1', kindLabel: 'زكاة', note: '' }
  ];
}

async function init() {
  const h = location.hash.replace('#/', '');
  if (['home', 'families', 'income', 'expenses', 'reports'].includes(h)) state.tab = h;
  if (DEMO) {
    demoSeed();
    render();
  } else {
    try {
      const data = await storeGet();
      if (data && data.v) DB = Object.assign(blank(), data);
    } catch (e) {}
    render();
  }
  if (!DB.introSeen && !DEMO) showIntro();
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    try { navigator.serviceWorker.register('sw.js'); } catch (e) {}
  }
}

window.addEventListener('hashchange', () => {
  const h = location.hash.replace('#/', '');
  if (['home', 'families', 'income', 'expenses', 'reports'].includes(h) && h !== state.tab) {
    state.tab = h;
    render();
  }
});

window.addEventListener('error', (e) => {
  const t = $('#toast');
  if (t) { t.textContent = 'حصل خطأ غير متوقع'; t.classList.add('show'); }
});

init();
