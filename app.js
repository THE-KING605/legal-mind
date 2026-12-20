/* ============================================================
   THE LEGAL MIND — الجامعة القانونية الذكية
   Phase 1 app · offline-first · no external requests
   ============================================================ */
(function () {
'use strict';

/* ------------------------------------------------------------
   0. helpers
------------------------------------------------------------ */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function uid(p) { return (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
var AR_D = '٠١٢٣٤٥٦٧٨٩';
function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; }); }
var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function iso(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function parseISO(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function arDate(s) {
  if (!s) return '';
  var d = (typeof s === 'string' && s.length === 10) ? parseISO(s) : new Date(s);
  if (isNaN(d)) return '';
  return toAr(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + toAr(d.getFullYear());
}
function dayName(s) { var d = parseISO(s); return DAYS[d.getDay()]; }
function arNum(n) { return toAr(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '،')); }
function bytes(n) {
  if (n == null) return '';
  if (n < 1024) return toAr(n) + ' بايت';
  if (n < 1048576) return toAr((n / 1024).toFixed(0)) + ' ك.ب';
  return toAr((n / 1048576).toFixed(1)) + ' م.ب';
}
function debounce(fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; }
function normAr(s) {
  return String(s || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
    .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
    .toLowerCase();
}
function toast(msg) {
  var t = $('#toast');
  t.textContent = msg; t.className = 'toast show';
  clearTimeout(t._t); t._t = setTimeout(function () { t.className = 'toast'; }, 2200);
}
function startOfWeek(d) { // Saturday
  d = new Date(d.getTime()); var day = d.getDay(); var diff = (day + 1) % 7; d.setDate(d.getDate() - diff); d.setHours(0, 0, 0, 0); return d;
}
function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }

/* ------------------------------------------------------------
   1. icons
------------------------------------------------------------ */
var P = {
  home: '<path d="M3 10.7 12 3l9 7.7V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  layers: '<path d="M12 3 2 8l10 5 10-5z"/><path d="M2 13l10 5 10-5"/><path d="M2 18l10 5 10-5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 0-2 2z"/><path d="M8 8h7M8 12h5"/>',
  notebook: '<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 7H4M6 12H4M6 17H4"/><path d="M10 8h6M10 12h6"/>',
  exam: '<path d="M9 4h6v3H9z"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/><path d="M8.5 13.5l2.5 2.5 4.5-5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M9 5l7 7-7 7"/>',
  fwd: '<path d="M15 5l-7 7 7 7"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 13l4 4L19 7"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 14h10l1-14"/>',
  edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/>',
  download: '<path d="M12 4v11"/><path d="M7 12l5 5 5-5"/><path d="M5 20h14"/>',
  upload: '<path d="M12 20V9"/><path d="M7 12l5-5 5 5"/><path d="M5 4h14"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  star: '<path d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 18.9 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 11a3 3 0 1 0 0-6"/><path d="M17.5 20a5.5 5.5 0 0 0-2-4.3"/>',
  sparkle: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18 16l.9 2.1L21 19l-2.1.9L18 22l-.9-2.1L15 19l2.1-.9z"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5v.5"/>',
  more: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  scale: '<path d="M12 4v16"/><path d="M5 7h14"/><path d="M5 7L2 14h6z"/><path d="M19 7l-3 7h6z"/><path d="M8 20h8"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  briefcase: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4L10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 16l-5-5-6 6"/>',
  pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 14h1.5a1.5 1.5 0 0 1 0 3H9v-3zm0 0v5"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3M9 21h6"/>'
};
function icon(n, cls) {
  return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.file) + '</svg>';
}

/* ------------------------------------------------------------
   2. storage: IndexedDB + localStorage mirror
------------------------------------------------------------ */
var LS = 'legalmind.state.v1';
var DB = null, DB_OK = false;
function openDB() {
  return new Promise(function (res, rej) {
    if (!window.indexedDB) return rej(new Error('no-idb'));
    var r;
    try { r = indexedDB.open('legalmind', 1); } catch (e) { return rej(e); }
    r.onupgradeneeded = function () {
      var db = r.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('files')) db.createObjectStore('files');
    };
    r.onsuccess = function () { res(r.result); };
    r.onerror = function () { rej(r.error || new Error('idb-error')); };
    setTimeout(function () { rej(new Error('idb-timeout')); }, 5000);
  });
}
function tx(store, mode) { return DB.transaction(store, mode).objectStore(store); }
function idbGet(store, key) {
  return new Promise(function (res, rej) {
    var req = tx(store, 'readonly').get(key);
    req.onsuccess = function () { res(req.result); };
    req.onerror = function () { rej(req.error); };
  });
}
function idbPut(store, key, val) {
  return new Promise(function (res, rej) {
    var req = tx(store, 'readwrite').put(val, key);
    req.onsuccess = function () { res(true); };
    req.onerror = function () { rej(req.error); };
  });
}
function idbDel(store, key) {
  return new Promise(function (res, rej) {
    var req = tx(store, 'readwrite').delete(key);
    req.onsuccess = function () { res(true); };
    req.onerror = function () { rej(req.error); };
  });
}
var S = null;
function saveNow() {
  try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { }
  if (DB_OK) idbPut('kv', 'state', JSON.parse(JSON.stringify(S))).catch(function () { });
}
var save = debounce(saveNow, 350);

function seedNote(yearId, subjectId) {
  return {
    id: uid('note'), subjectId: subjectId, yearId: yearId,
    title: 'أركان عقد البيع وشروط صحته',
    body: 'البيع عقد يلتزم به البائع أن ينقل للمشتري ملكية شيء أو حق مالي آخر مقابل ثمن نقدي (م ٤١٨ مدني).\n\nأركان العقد:\n١) الرضا: تطابق الإيجاب والقبول.\n٢) المحل: شيء أو حق مالي قابل للتعيين.\n٣) السبب: مشروع.\n٤) الأهلية: أن يكون المتعاقد كامل الأهلية.\n\nشروط الصحة:\n- رضا خالٍ من عيوب الرضا: الغلط، التدليس، الإكراه، الاستغلال.\n- محل معين أو قابل للتعيين، موجود أو مستقبل، ممكن ومشروع.\n\nملاحظة: يُراجع النص على الجريدة الرسمية قبل الاستشهاد به في مذكرة.',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };
}
function seedExam(yearId, subjectId) {
  return {
    id: uid('exam'), yearId: yearId, subjectId: subjectId,
    title: 'اختبار تجريبي — عقد البيع',
    createdAt: new Date().toISOString(),
    questions: [
      { q: 'ما محل التزام البائع في عقد البيع وفق المادة ٤١٨ من القانون المدني؟', o: ['نقل ملكية الشيء أو حق مالي آخر للمشتري', 'تسليم الشيء فقط دون الملكية', 'ضمان العيوب الخفية', 'دفع الثمن النقدي'], a: 0, e: 'المادة ٤١٨ مدني تعرّف البيع بأنه عقد يلتزم به البائع أن ينقل للمشتري ملكية شيء أو حق مالي آخر مقابل ثمن نقدي.' },
      { q: 'أي نص يقرر أن العقد شريعة المتعاقدين؟', o: ['المادة ١٤٧ مدني', 'المادة ١٤٨ مدني', 'المادة ٤١٨ مدني', 'المادة ٨٩ مدني'], a: 0, e: 'المادة ١٤٧ مدني: العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين أو للأسباب التي يقررها القانون.' },
      { q: 'أي مما يلي ليس من عيوب الرضا؟', o: ['التقادم', 'الغلط', 'التدليس', 'الإكراه'], a: 0, e: 'عيوب الرضا في القانون المدني: الغلط والتدليس والإكراه والاستغلال. التقادم سبب لانقضاء الحق لا عيبًا في الرضا.' },
      { q: 'وفق المادة ١٤٨ مدني، يجب تنفيذ العقد:', o: ['طبقًا لما اشتمل عليه وبطريقة تتفق مع ما يوجبه حسن النية', 'بحسب ما يراه المدين أصلح له', 'بعد موافقة جديدة من الدائن', 'وفق العرف فقط'], a: 0, e: 'المادة ١٤٨ مدني توجب تنفيذ العقد طبقًا لما اشتمل عليه وبطريقة تتفق مع ما يوجبه حسن النية.' }
    ]
  };
}
function defaultState() {
  var y1 = { id: uid('yr'), name: 'الفرقة الأولى', subjects: [] };
  var y2 = { id: uid('yr'), name: 'الفرقة الثانية', subjects: [] };
  var y3 = { id: uid('yr'), name: 'الفرقة الثالثة', subjects: [] };
  var y4 = { id: uid('yr'), name: 'الفرقة الرابعة', subjects: [] };
  function sub(name, doctor) { return { id: uid('sub'), name: name, doctor: doctor || '', folders: [], createdAt: new Date().toISOString() }; }
  y1.subjects = [sub('مدخل إلى علم القانون', 'د. سامي عبد الحكيم'), sub('القانون الدستوري', 'د. هدى الشريف'), sub('الشريعة الإسلامية — فقه العبادات', 'د. محمود الغزالي'), sub('تاريخ القانون', 'د. رانيا فؤاد'), sub('مبادئ الاقتصاد', 'د. طارق سليم')];
  y2.subjects = [sub('القانون المدني — الالتزامات', 'د. أحمد فتحي'), sub('قانون العقوبات — القسم العام', 'د. عمرو الشاذلي'), sub('أصول الفقه', 'د. محمود الغزالي'), sub('القانون الإداري', 'د. هدى الشريف'), sub('القانون التجاري', 'د. كريم منصور')];
  y3.subjects = [sub('القانون المدني — عقد البيع', 'د. أحمد فتحي'), sub('قانون العقوبات — القسم الخاص', 'د. عمرو الشاذلي'), sub('قانون المرافعات المدنية', 'د. ياسر عبد الله'), sub('قانون الإثبات', 'د. ياسر عبد الله'), sub('الأحوال الشخصية', 'د. سلمى حسن')];
  y4.subjects = [sub('القانون الدولي العام', 'د. نهى عادل'), sub('القانون الدولي الخاص', 'د. نهى عادل'), sub('قانون العمل', 'د. كريم منصور'), sub('القضاء الإداري', 'د. هدى الشريف'), sub('مناهج البحث القانوني', 'د. سامي عبد الحكيم')];
  var st = {
    v: 1,
    profile: null,
    theme: 'light',
    fontSize: 15,
    sections: [
      { id: 'years', hidden: false }, { id: 'library', hidden: false }, { id: 'notes', hidden: false },
      { id: 'transcribe', hidden: false }, { id: 'exams', hidden: false }, { id: 'plan', hidden: false }, { id: 'settings', hidden: false }
    ],
    years: [y1, y2, y3, y4],
    notes: [], exams: [], attempts: [],
    plan: { sessions: [], tasks: [] },
    library: { favs: [], recent: [] },
    createdAt: new Date().toISOString()
  };
  var buy = y3.subjects[0];
  st.notes.push(seedNote(y3.id, buy.id));
  st.exams.push(seedExam(y3.id, buy.id));
  var sat = startOfWeek(new Date());
  var mk = function (dayOffset, from, to, title, sid) {
    return { id: uid('ss'), date: iso(addDays(sat, dayOffset)), from: from, to: to, title: title, subjectId: sid, done: false };
  };
  st.plan.sessions = [
    mk(0, '09:00', '11:00', 'محاضرة ٣ — أركان البيع', buy.id),
    mk(1, '17:00', '18:30', 'مراجعة أصول الفقه — القياس', y3.subjects[0].id),
    mk(3, '10:00', '12:00', 'حل أسئلة المرافعات', y3.subjects[2].id),
    mk(5, '16:00', '17:00', 'تلخيص قانون الإثبات', y3.subjects[3].id)
  ];
  st.plan.tasks = [
    { id: uid('tk'), title: 'مراجعة المواد ٤١٨–٤٥٠ مدني', done: false, due: iso(addDays(new Date(), 1)) },
    { id: uid('tk'), title: 'تلخيص محاضرة الإثبات', done: true, due: iso(new Date()) },
    { id: uid('tk'), title: '٢٠ سؤال اختيار من متعدد', done: false, due: iso(addDays(new Date(), 3)) }
  ];
  return st;
}

/* ------------------------------------------------------------
   3. lookup helpers
------------------------------------------------------------ */
function yearById(id) { for (var i = 0; i < S.years.length; i++) if (S.years[i].id === id) return S.years[i]; return null; }
function subjectById(id) {
  for (var i = 0; i < S.years.length; i++) {
    var ys = S.years[i].subjects || [];
    for (var j = 0; j < ys.length; j++) if (ys[j].id === id) return { subject: ys[j], year: S.years[i] };
  }
  return null;
}
function allSubjects() {
  var out = [];
  S.years.forEach(function (y) { (y.subjects || []).forEach(function (s) { out.push({ subject: s, year: y }); }); });
  return out;
}
function countFiles(node) {
  var n = (node.files || []).length;
  (node.children || []).forEach(function (c) { n += countFiles(c); });
  return n;
}
function findFolder(node, id) {
  if (!node) return null;
  if (node.id === id) return node;
  for (var i = 0; i < (node.children || []).length; i++) {
    var f = findFolder(node.children[i], id);
    if (f) return f;
  }
  return null;
}
function findFolderParent(node, id, parent) {
  if (!node) return null;
  if (node.id === id) return { node: node, parent: parent };
  for (var i = 0; i < (node.children || []).length; i++) {
    var r = findFolderParent(node.children[i], id, node);
    if (r) return r;
  }
  return null;
}
function noteById(id) { return S.notes.filter(function (n) { return n.id === id; })[0] || null; }
function examById(id) { return S.exams.filter(function (e) { return e.id === id; })[0] || null; }

/* ------------------------------------------------------------
   4. library data access
------------------------------------------------------------ */
var LAW_INDEX = window.LAW_INDEX || [];
var TR_INDEX = window.TR_INDEX || [];
var lawCache = {}, trCache = {}, pending = {};
window.__LAW_CHUNK = function (i, obj) { lawCache[i] = obj; if (pending['l' + i]) { pending['l' + i](obj); delete pending['l' + i]; } };
window.__TR_CHUNK = function (i, obj) { trCache[i] = obj; if (pending['t' + i]) { pending['t' + i](obj); delete pending['t' + i]; } };
function pad3(n) { var s = '' + n; while (s.length < 3) s = '0' + s; return s; }
function libIdx(sec) { return sec === 'tr' ? TR_INDEX : LAW_INDEX; }
function libCache(sec) { return sec === 'tr' ? trCache : lawCache; }
function loadDoc(sec, i) {
  i = +i;
  var c = libCache(sec);
  if (c[i]) return Promise.resolve(c[i]);
  return new Promise(function (res, rej) {
    var key = (sec === 'tr' ? 't' : 'l') + i;
    pending[key] = res;
    var sc = document.createElement('script');
    sc.src = 'data/' + (sec === 'tr' ? 'tr-' : 'law-') + pad3(i) + '.js';
    sc.onerror = function () { delete pending[key]; rej(new Error('تعذّر تحميل بيانات هذا القانون')); };
    document.head.appendChild(sc);
  });
}
function artLabel(art, law) {
  if (!art) return 'مادة';
  if (art.label) return 'مادة ' + toAr(art.label);
  if (art.number != null) return 'مادة ' + toAr(art.number);
  return 'مادة';
}
var STATUS = {
  in_force: { t: 'سريان غير متحقق', c: '' },
  repealed: { t: 'ملغى', c: 'danger' },
  expired: { t: 'منتهي المدة', c: 'warn' },
  unverified: { t: 'سريان غير متحقق', c: '' }
};
var FOOT_STATUS = 'غير متحقق من السريان — راجع الجريدة الرسمية قبل الاستشهاد.';
function statusBadge(s) { var x = STATUS[s] || { t: 'غير محدد', c: '' }; return '<span class="badge ' + x.c + '">' + x.t + '</span>'; }
function lawMeta(sec, i) { return libIdx(sec)[i] || null; }
function isFav(sec, i, ai) {
  return S.library.favs.some(function (f) { return f.sec === sec && +f.i === +i && +f.ai === +ai; });
}
function toggleFav(sec, i, ai, label) {
  var k = S.library.favs.filter(function (f) { return f.sec === sec && +f.i === +i && +f.ai === +ai; })[0];
  if (k) { S.library.favs = S.library.favs.filter(function (f) { return f !== k; }); toast('حُذفت من المفضلة'); }
  else { S.library.favs.push({ sec: sec, i: +i, ai: +ai, label: label, at: Date.now() }); toast('أُضيفت إلى المفضلة'); }
  save();
}
function pushRecent(sec, i, ai, label) {
  S.library.recent = S.library.recent.filter(function (r) { return !(r.sec === sec && +r.i === +i && +r.ai === +ai); });
  S.library.recent.unshift({ sec: sec, i: +i, ai: +ai, label: label, at: Date.now() });
  S.library.recent = S.library.recent.slice(0, 8);
  save();
}

/* ------------------------------------------------------------
   5. modal + forms
------------------------------------------------------------ */
function closeModal() { var m = $('#modal-root'); m.className = ''; m.innerHTML = ''; document.body.style.overflow = ''; }
function openSheet(html, wide) {
  var m = $('#modal-root');
  m.innerHTML = '<div class="scrim" data-act="close-modal"></div><div class="sheet' + (wide ? ' wide' : '') + '"><div class="grab"></div>' + html + '</div>';
  m.className = 'open'; document.body.style.overflow = 'hidden';
  var f = m.querySelector('[data-focus]'); if (f) setTimeout(function () { f.focus(); }, 80);
}
function openForm(o) {
  var body = (o.desc ? '<p class="sub mb16">' + esc(o.desc) + '</p>' : '') + (o.fields || []).map(function (f) {
    var id = 'f_' + f.k;
    var input;
    if (f.type === 'textarea') input = '<textarea class="textarea" id="' + id + '" rows="' + (f.rows || 4) + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(f.value || '') + '</textarea>';
    else if (f.type === 'select') input = '<select class="select" id="' + id + '">' + (f.options || []).map(function (op) {
      return '<option value="' + esc(op.v) + '"' + (String(op.v) === String(f.value) ? ' selected' : '') + '>' + esc(op.t) + '</option>';
    }).join('') + '</select>';
    else input = '<input class="input" id="' + id + '" type="' + (f.type || 'text') + '" value="' + esc(f.value || '') + '" placeholder="' + esc(f.placeholder || '') + '"' + (f.type === 'number' ? ' inputmode="numeric"' : '') + '>';
    return '<div class="field"><label for="' + id + '">' + esc(f.label) + '</label>' + input + (f.hint ? '<span class="hint">' + esc(f.hint) + '</span>' : '') + '</div>';
  }).join('');
  openSheet('<h3>' + esc(o.title) + '</h3>' + body +
    '<div class="row g8 mt8"><button class="btn primary grow" data-act="form-ok">' + esc(o.ok || 'حفظ') + '</button>' +
    '<button class="btn ghost" data-act="close-modal">إلغاء</button></div>');
  $('#modal-root')._onOk = function () {
    var vals = {};
    (o.fields || []).forEach(function (f) { var el = $('#f_' + f.k); vals[f.k] = el ? el.value.trim() : ''; });
    for (var i = 0; i < (o.fields || []).length; i++) {
      var f = o.fields[i];
      if (f.required && !vals[f.k]) { toast('اكتب ' + f.label); var el = $('#f_' + f.k); if (el) el.focus(); return; }
    }
    if (o.onOk(vals) !== false) closeModal();
  };
}
function confirmBox(title, desc, okText, onOk, danger) {
  openSheet('<h3>' + esc(title) + '</h3><p class="sub mt8 mb16">' + esc(desc) + '</p>' +
    '<div class="row g8"><button class="btn ' + (danger ? 'danger' : 'primary') + ' grow" data-act="confirm-ok">' + esc(okText || 'تأكيد') + '</button>' +
    '<button class="btn ghost" data-act="close-modal">إلغاء</button></div>');
  $('#modal-root')._onOk = function () { onOk(); closeModal(); };
}

/* ------------------------------------------------------------
   6. shell
------------------------------------------------------------ */
var NAV = [
  { id: 'home', label: 'الرئيسية', icon: 'home', hash: '#/' },
  { id: 'years', label: 'الجامعة', icon: 'layers', hash: '#/years' },
  { id: 'library', label: 'المكتبة', icon: 'book', hash: '#/library' },
  { id: 'assistant', label: 'المساعد', icon: 'sparkle', hash: '#/assistant' },
  { id: 'transcribe', label: 'مركز التفريغ', icon: 'mic', hash: '#/transcribe' },
  { id: 'notes', label: 'الملاحظات', icon: 'notebook', hash: '#/notes' },
  { id: 'exams', label: 'الاختبارات', icon: 'exam', hash: '#/exams' },
  { id: 'plan', label: 'المخطط', icon: 'calendar', hash: '#/plan' },
  { id: 'settings', label: 'الإعدادات', icon: 'settings', hash: '#/settings' }
];
function activeId(path) {
  if (path === '/' || path === '/home') return 'home';
  if (path.indexOf('/year') === 0 || path.indexOf('/subject') === 0) return 'years';
  if (path.indexOf('/library') === 0 || path.indexOf('/law') === 0 || path.indexOf('/article') === 0 || path.indexOf('/search') === 0) return 'library';
  if (path.indexOf('/assistant') === 0) return 'assistant';
  if (path.indexOf('/note') === 0) return 'notes';
  if (path.indexOf('/exam') === 0) return 'exams';
  if (path.indexOf('/plan') === 0) return 'plan';
  if (path.indexOf('/settings') === 0) return 'settings';
  return '';
}
function renderSidebar(path) {
  var cur = activeId(path);
  var html = '<div class="sb-brand"><div class="brandmark">' + icon('scale') + '</div><div><b>العقل القانوني</b><span>THE LEGAL MIND</span></div></div>';
  NAV.forEach(function (n) {
    html += '<a class="sb-link' + (cur === n.id ? ' on' : '') + '" href="' + n.hash + '">' + icon(n.icon) + '<span>' + n.label + '</span>' +
      (n.id === 'assistant' ? '<span class="tag">AI</span>' : '') + '</a>';
  });
  html += '<div class="sb-sep">المرحلة الأولى</div>';
  html += '<a class="sb-link" href="#/phase2">' + icon('clock') + '<span>المرحلة التانية</span></a>';
  html += '<div class="sb-foot">نسخة ١٫٠ · تعمل أوفلاين<br>بياناتك على جهازك فقط</div>';
  $('#sidebar').innerHTML = html;
}
function renderTabbar(path) {
  var cur = activeId(path);
  var items = [
    { id: 'home', label: 'الرئيسية', icon: 'home', hash: '#/' },
    { id: 'years', label: 'الجامعة', icon: 'layers', hash: '#/years' },
    { id: 'library', label: 'المكتبة', icon: 'book', hash: '#/library' },
    { id: 'assistant', label: 'المساعد', icon: 'sparkle', hash: '#/assistant' },
    { id: 'more', label: 'المزيد', icon: 'more', hash: '' }
  ];
  $('#tabbar').innerHTML = items.map(function (n) {
    if (n.id === 'more') return '<button class="tab" data-act="more">' + icon(n.icon) + '<span>' + n.label + '</span></button>';
    return '<a class="tab' + (cur === n.id ? ' on' : '') + '" href="' + n.hash + '">' + icon(n.icon) + '<span>' + n.label + '</span></a>';
  }).join('');
}
function bar(o) {
  o = o || {};
  var html = '';
  if (o.back) html += '<button class="iconbtn" data-act="back" aria-label="رجوع">' + icon('back') + '</button>';
  else if (o.brand) html += '<div class="brandmark">' + icon('scale') + '</div>';
  html += '<div class="ttl">' + esc(o.title || 'العقل القانوني') + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</div>';
  html += '<div class="sp"></div>';
  html += (o.actions || '');
  html += '<button class="iconbtn" data-act="theme" aria-label="تبديل الوضع">' + icon(S.theme === 'dark' ? 'sun' : 'moon') + '</button>';
  return html;
}
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

/* ------------------------------------------------------------
   7. views — home / years / subject
------------------------------------------------------------ */
var EDIT = false;
var SECTIONS = {
  years: { t: 'الفرق الدراسية', icon: 'layers', href: '#/years', sub: function () { var n = 0; S.years.forEach(function (y) { n += (y.subjects || []).length; }); return toAr(S.years.length) + ' فرق · ' + toAr(n) + ' مادة'; } },
  library: { t: 'المكتبة القانونية', icon: 'book', href: '#/library', sub: function () { return toAr(LAW_INDEX.length) + ' قانون · ' + toAr(TR_INDEX.length) + ' معاهدة'; } },
  assistant: { t: 'المساعد الذكي', icon: 'sparkle', href: '#/assistant', sub: function () { return 'إجابات بمصادر من مكتبتك'; } },
  transcribe: { t: 'مركز التفريغ', icon: 'mic', href: '#/transcribe', sub: function () { return 'صوت وفيديو و OCR'; } },
  notes: { t: 'دفتر الملاحظات', icon: 'notebook', href: '#/notes', sub: function () { return toAr(S.notes.length) + ' ملاحظة'; } },
  exams: { t: 'الاختبارات', icon: 'exam', href: '#/exams', sub: function () { return toAr(S.exams.length) + ' اختبار'; } },
  plan: { t: 'المخطط الدراسي', icon: 'calendar', href: '#/plan', sub: function () { var open = S.plan.tasks.filter(function (t) { return !t.done; }).length; return toAr(open) + ' مهمة مفتوحة'; } },
  settings: { t: 'الإعدادات', icon: 'settings', href: '#/settings', sub: function () { return 'الوضع والبيانات والمفتاح'; } }
};
function greet() { var h = new Date().getHours(); return h < 12 ? 'صباح الخير' : (h < 17 ? 'طاب يومك' : 'مساء الخير'); }
function avgScore() {
  if (!S.attempts.length) return null;
  var t = S.attempts.reduce(function (a, b) { return a + (b.score / b.total) * 100; }, 0);
  return Math.round(t / S.attempts.length);
}
function weekHours() {
  var sat = startOfWeek(new Date()), end = addDays(sat, 7), m = 0;
  S.plan.sessions.forEach(function (s) {
    var d = parseISO(s.date);
    if (d >= sat && d < end) {
      var a = s.from.split(':'), b = s.to.split(':');
      m += (+b[0] * 60 + +b[1]) - (+a[0] * 60 + +a[1]);
    }
  });
  return Math.round(m / 6) / 10;
}
function viewHome() {
  var y = S.profile.yearId ? yearById(S.profile.yearId) : null;
  var subs = y ? (y.subjects || []).length : 0;
  var doneTasks = S.plan.tasks.filter(function (t) { return t.done; }).length;
  var totalTasks = S.plan.tasks.length;
  var pct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  var avg = avgScore();
  var h = '';
  h += '<div class="hero">' +
    '<div class="eyebrow">' + esc(y ? y.name : 'الجامعة القانونية الذكية') + '</div>' +
    '<div class="h1">' + greet() + '، ' + esc((S.profile.name || '').split(' ')[0]) + '</div>' +
    '<div class="sub">' + esc(arDate(iso(new Date())) + ' · ' + dayName(iso(new Date()))) + '</div>' +
    '<div class="hstats">' +
    '<div class="hstat"><b>' + toAr(subs) + '</b><span>مادة</span></div>' +
    '<div class="hstat"><b>' + toAr(S.notes.length) + '</b><span>ملاحظة</span></div>' +
    '<div class="hstat"><b>' + (avg == null ? '—' : toAr(avg) + '٪') + '</b><span>متوسط الاختبارات</span></div>' +
    '<div class="hstat"><b>' + toAr(weekHours()) + '</b><span>ساعة هذا الأسبوع</span></div>' +
    '</div>' +
    '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
    '<div class="tiny" style="margin-top:6px;color:var(--on-brand-2)">أنجزت ' + toAr(doneTasks) + ' من ' + toAr(totalTasks) + ' مهمة</div>' +
    '<div class="hero-actions"><button class="btn gold" data-act="go" data-href="#/plan">' + icon('calendar') + 'خطة اليوم</button>' +
    '<button class="btn" data-act="go" data-href="#/library">' + icon('search') + 'ابحث في المكتبة</button></div>' +
    '</div>';

  if (EDIT) h += '<div class="editbar mt16">' + icon('info') + '<span class="grow">رتّب الأقسام بالأسهم، وأخفِ ما لا تحتاجه.</span><button class="btn xs" data-act="edit-done">تم</button></div>';

  h += '<div class="sec-h"><h2>أقسامك</h2>' + (EDIT ? '' : '<button class="lnk" data-act="edit-start">تخصيص</button>') + '</div>';
  h += '<div class="grid cols2">';
  S.sections.filter(function (s) { return !s.hidden; }).forEach(function (s, idx, arr) {
    var m = SECTIONS[s.id]; if (!m) return;
    h += '<div class="seccard' + (EDIT ? ' editing' : '') + '"' + (EDIT ? '' : ' data-act="go" data-href="' + m.href + '" role="link" tabindex="0"') + '>' +
      '<div class="ic">' + icon(m.icon) + '</div>' +
      '<div class="grow"><b>' + m.t + '</b><span>' + m.sub() + '</span></div>' +
      (EDIT ? '<div class="move">' +
        '<button data-act="sec-up" data-id="' + s.id + '" aria-label="أعلى">' + icon('up') + '</button>' +
        '<button data-act="sec-down" data-id="' + s.id + '" aria-label="أسفل">' + icon('down') + '</button>' +
        '</div><button class="iconbtn" data-act="sec-hide" data-id="' + s.id + '" aria-label="إخفاء" style="width:30px;height:30px">' + icon('x') + '</button>' : '') +
      '</div>';
  });
  h += '</div>';
  var hidden = S.sections.filter(function (s) { return s.hidden; });
  if (hidden.length) {
    h += '<div class="card mt16"><div class="pad between"><span class="tiny">أقسام مخفية</span></div><div class="list">';
    hidden.forEach(function (s) {
      var m = SECTIONS[s.id]; if (!m) return;
      h += '<div class="item"><div class="ic sm">' + icon(m.icon) + '</div><div class="grow"><b>' + m.t + '</b></div><button class="btn xs" data-act="sec-show" data-id="' + s.id + '">إظهار</button></div>';
    });
    h += '</div></div>';
  }

  var lastNote = S.notes.slice().sort(function (a, b) { return (b.updatedAt || '').localeCompare(a.updatedAt || ''); })[0];
  if (lastNote) {
    h += '<div class="sec-h"><h2>أكمل من حيث توقفت</h2></div>';
    h += '<button class="card pad" style="width:100%;text-align:start" data-act="go" data-href="#/note/' + lastNote.id + '"><div class="row g12">' +
      '<div class="ic solid">' + icon('notebook') + '</div><div class="grow"><b style="font-size:13.8px">' + esc(lastNote.title) + '</b>' +
      '<div class="tiny">' + esc((subjectById(lastNote.subjectId) || { subject: { name: '' } }).subject.name) + ' · آخر تعديل ' + esc(arDate(lastNote.updatedAt.slice(0, 10))) + '</div></div>' +
      icon('fwd') + '</div></button>';
  }

  h += '<div class="sec-h"><h2>المرحلة التانية</h2><button class="lnk" data-act="go" data-href="#/phase2">التفاصيل</button></div>';
  h += '<div class="phase2"><div class="it">' + icon('clock') + '<span>التفريغ الصوتي و OCR وتحليل الكتب</span></div>' +
    '<div class="it">' + icon('users') + '<span>المجموعات الدراسية والسكرتير الجماعي</span></div>' +
    '<div class="it">' + icon('shield') + '<span>حساب ولي الأمر والتقارير الأسبوعية</span></div>' +
    '<div class="it">' + icon('phone') + '<span>المزامنة بين الأجهزة وتطبيقات الهاتف</span></div></div>';
  return { html: h, bar: bar({ brand: true, title: 'العقل القانوني', sub: 'THE LEGAL MIND', actions: '<button class="iconbtn" data-act="go" data-href="#/library" aria-label="بحث">' + icon('search') + '</button>' }), title: 'الرئيسية' };
}

function viewYears() {
  var h = '<div class="pagehead"><div class="grow"><div class="h1">الفرق الدراسية</div><div class="sub">أربع فرق، وكل فرقة فيها موادها ومجلداتها.</div></div>' +
    '<button class="btn sm primary" data-act="year-add">' + icon('plus') + 'فرقة</button></div>';
  h += '<div class="list card">';
  S.years.forEach(function (y) {
    var files = 0, notes = 0;
    (y.subjects || []).forEach(function (s) {
      notes += S.notes.filter(function (n) { return n.subjectId === s.id; }).length;
      (s.folders || []).forEach(function (f) { files += countFiles(f); });
    });
    h += '<div class="item"><button class="ic brand" data-act="go" data-href="#/year/' + y.id + '">' + icon('layers') + '</button>' +
      '<button class="grow" style="text-align:start;background:none" data-act="go" data-href="#/year/' + y.id + '"><b>' + esc(y.name) + '</b>' +
      '<span>' + toAr((y.subjects || []).length) + ' مادة · ' + toAr(files) + ' ملف · ' + toAr(notes) + ' ملاحظة</span></button>' +
      '<button class="iconbtn" data-act="year-edit" data-id="' + y.id + '" aria-label="تعديل">' + icon('edit') + '</button>' +
      '<button class="iconbtn" data-act="year-del" data-id="' + y.id + '" aria-label="حذف">' + icon('trash') + '</button></div>';
  });
  h += '</div>';
  h += '<div class="notice mt16">' + icon('info') + '<div>البنية ديناميكية: تقدر تضيف فرقة خامسة أو مرحلة دراسية جديدة، وتغيّر الأسماء، من غير ما تفقد بياناتك.</div></div>';
  return { html: h, bar: bar({ back: true, title: 'الفرق الدراسية' }), title: 'الفرق الدراسية' };
}

function viewYear(id) {
  var y = yearById(id);
  if (!y) return { html: '<div class="empty"><b>الفرقة غير موجودة</b></div>', bar: bar({ back: true, title: 'الفرقة' }) };
  var h = '<div class="pagehead"><div class="grow"><div class="h1">' + esc(y.name) + '</div><div class="sub">' + toAr((y.subjects || []).length) + ' مادة دراسية</div></div>' +
    '<button class="btn sm primary" data-act="sub-add" data-id="' + y.id + '">' + icon('plus') + 'مادة</button></div>';
  if (!(y.subjects || []).length) {
    h += '<div class="empty"><div class="ic">' + icon('layers') + '</div><b>لا توجد مواد بعد</b><p>أضف أول مادة في الفرقة، وابدأ ترفع محاضراتك وملفاتك.</p><button class="btn primary" data-act="sub-add" data-id="' + y.id + '">إضافة مادة</button></div>';
    return { html: h, bar: bar({ back: true, title: y.name }) };
  }
  h += '<div class="grid cols2">';
  y.subjects.forEach(function (s) {
    var files = 0; (s.folders || []).forEach(function (f) { files += countFiles(f); });
    var notes = S.notes.filter(function (n) { return n.subjectId === s.id; }).length;
    var exams = S.exams.filter(function (e) { return e.subjectId === s.id; }).length;
    h += '<div class="card pad" style="position:relative">' +
      '<button style="width:100%;text-align:start;background:none" data-act="go" data-href="#/subject/' + s.id + '">' +
      '<div class="row g8 mb8"><div class="ic solid">' + icon('book') + '</div><div class="grow"><b style="font-size:13.6px;display:block;line-height:1.45">' + esc(s.name) + '</b>' +
      '<span class="tiny">' + esc(s.doctor || 'بدون أستاذ محدد') + '</span></div></div>' +
      '<div class="row g8 wrap"><span class="badge">' + toAr(files) + ' ملف</span><span class="badge">' + toAr(notes) + ' ملاحظة</span>' + (exams ? '<span class="badge gold">' + toAr(exams) + ' اختبار</span>' : '') + '</div>' +
      '</button>' +
      '<div class="row g4 mt8"><button class="btn xs" data-act="sub-edit" data-id="' + s.id + '">' + icon('edit') + 'تعديل</button>' +
      '<button class="btn xs danger" data-act="sub-del" data-id="' + s.id + '">' + icon('trash') + 'حذف</button></div>' +
      '</div>';
  });
  h += '</div>';
  return { html: h, bar: bar({ back: true, title: y.name }), title: y.name };
}

function fileIcon(type, name) {
  var t = (type || '').toLowerCase(), n = (name || '').toLowerCase();
  if (t.indexOf('pdf') >= 0 || n.endsWith('.pdf')) return 'pdf';
  if (t.indexOf('image') >= 0 || /\.(png|jpe?g|gif|webp|bmp)$/.test(n)) return 'image';
  return 'file';
}
function fileListHTML(folder, subjectId) {
  var h = '';
  (folder.children || []).forEach(function (c) {
    h += '<div class="item"><div class="ic solid">' + icon('folder') + '</div>' +
      '<button class="grow" style="text-align:start;background:none" data-act="folder-open" data-id="' + c.id + '" data-sub="' + subjectId + '"><b>' + esc(c.name) + '</b>' +
      '<span>' + toAr(countFiles(c)) + ' عنصر</span></button>' +
      '<button class="iconbtn" data-act="folder-rename" data-id="' + c.id + '" aria-label="تسمية">' + icon('edit') + '</button>' +
      '<button class="iconbtn" data-act="folder-del" data-id="' + c.id + '" aria-label="حذف">' + icon('trash') + '</button></div>';
  });
  (folder.files || []).forEach(function (f) {
    h += '<div class="item"><div class="ic">' + icon(fileIcon(f.type, f.name)) + '</div>' +
      '<button class="grow" style="text-align:start;background:none" data-act="file-open" data-id="' + f.id + '"><b>' + esc(f.name) + '</b>' +
      '<span>' + bytes(f.size) + ' · ' + esc(arDate((f.addedAt || '').slice(0, 10))) + '</span></button>' +
      '<button class="iconbtn" data-act="file-del" data-id="' + f.id + '" aria-label="حذف">' + icon('trash') + '</button></div>';
  });
  if (!h) h = '<div class="empty" style="margin:14px"><div class="ic">' + icon('folder') + '</div><b>المجلد فاضي</b><p>ارفع ملفات من جهازك أو أنشئ مجلدًا فرعيًا.</p></div>';
  return h;
}
function viewSubject(id, q) {
  var r = subjectById(id);
  if (!r) return { html: '<div class="empty"><b>المادة غير موجودة</b></div>', bar: bar({ back: true, title: 'المادة' }) };
  var s = r.subject, y = r.year;
  var tab = q.tab || 'files';
  var root = { id: 'root', name: s.name, children: s.folders || [], files: s.rootFiles || [] };
  var cur = root, path = [root];
  if (q.folder) {
    var f = findFolder(root, q.folder);
    if (f) {
      cur = f;
      var chain = [];
      (function walk(n) { if (!n) return false; if (n.id === f.id) { chain.push(n); return true; } for (var i = 0; i < (n.children || []).length; i++) { if (walk(n.children[i])) { chain.push(n); return true; } } return false; })(root);
      path = chain.reverse();
    }
  }
  var h = '<div class="pagehead"><div class="grow"><div class="eyebrow">' + esc(y.name) + '</div><div class="h1">' + esc(s.name) + '</div>' +
    '<div class="sub">' + esc(s.doctor || '') + '</div></div>' +
    '<button class="iconbtn line" data-act="sub-edit" data-id="' + s.id + '" aria-label="تعديل المادة">' + icon('edit') + '</button></div>';
  h += '<div class="tabs"><button class="tab2' + (tab === 'files' ? ' on' : '') + '" data-act="sub-tab" data-id="' + s.id + '" data-tab="files">الملفات</button>' +
    '<button class="tab2' + (tab === 'notes' ? ' on' : '') + '" data-act="sub-tab" data-id="' + s.id + '" data-tab="notes">الملاحظات (' + toAr(S.notes.filter(function (n) { return n.subjectId === s.id; }).length) + ')</button>' +
    '<button class="tab2' + (tab === 'exams' ? ' on' : '') + '" data-act="sub-tab" data-id="' + s.id + '" data-tab="exams">الاختبارات</button></div>';

  if (tab === 'files') {
    if (q.folder) {
      h += '<div class="chips">' + path.map(function (p, i) {
        var last = i === path.length - 1;
        return '<button class="chip' + (last ? ' on' : '') + '" data-act="folder-open" data-id="' + p.id + '" data-sub="' + s.id + '">' + esc(i === 0 ? 'الرئيسية' : p.name) + '</button>';
      }).join('') + '</div>';
    }
    h += '<div class="card"><div class="list">' + fileListHTML(cur, s.id) + '</div></div>';
    h += '<div class="row g8 mt12"><button class="btn sm primary grow" data-act="file-pick" data-folder="' + cur.id + '" data-sub="' + s.id + '">' + icon('upload') + 'رفع ملفات</button>' +
      '<button class="btn sm grow" data-act="folder-add" data-folder="' + cur.id + '" data-sub="' + s.id + '">' + icon('folder') + 'مجلد جديد</button></div>';
    h += '<div class="drop mt12" id="dropzone" data-folder="' + cur.id + '" data-sub="' + s.id + '"><b>اسحب الملفات هنا</b><span>أو استخدم زر الرفع — PDF وصور ومستندات، والملفات تتخزن على جهازك.</span></div>';
  } else if (tab === 'notes') {
    var notes = S.notes.filter(function (n) { return n.subjectId === s.id; }).sort(function (a, b) { return (b.updatedAt || '').localeCompare(a.updatedAt || ''); });
    h += notes.length ? '<div class="list card">' + notes.map(function (n) {
      return '<button class="item" data-act="go" data-href="#/note/' + n.id + '"><div class="ic solid">' + icon('notebook') + '</div><div class="grow"><b>' + esc(n.title) + '</b><span>' + esc(arDate((n.updatedAt || '').slice(0, 10))) + ' · ' + toAr((n.body || '').length) + ' حرف</span></div>' + icon('fwd') + '</button>';
    }).join('') + '</div>' : '<div class="empty"><div class="ic">' + icon('notebook') + '</div><b>لا توجد ملاحظات</b><p>اكتب أول ملاحظة لهذه المادة، وتُحفظ تلقائيًا.</p></div>';
    h += '<button class="btn primary block mt12" data-act="note-new" data-sub="' + s.id + '">' + icon('plus') + 'ملاحظة جديدة</button>';
  } else {
    var exams = S.exams.filter(function (e) { return e.subjectId === s.id; });
    h += exams.length ? '<div class="list card">' + exams.map(function (e) {
      var best = S.attempts.filter(function (a) { return a.examId === e.id; }).sort(function (a, b) { return b.at - a.at; })[0];
      return '<button class="item" data-act="exam-open" data-id="' + e.id + '"><div class="ic solid">' + icon('exam') + '</div><div class="grow"><b>' + esc(e.title) + '</b><span>' + toAr(e.questions.length) + ' سؤال' + (best ? ' · آخر نتيجة ' + toAr(best.score) + '/' + toAr(best.total) : '') + '</span></div>' + icon('fwd') + '</button>';
    }).join('') + '</div>' : '<div class="empty"><div class="ic">' + icon('exam') + '</div><b>لا توجد اختبارات</b><p>أنشئ اختبارًا من أسئلة اختيار من متعدد على هذه المادة.</p></div>';
    h += '<button class="btn primary block mt12" data-act="exam-add" data-sub="' + s.id + '">' + icon('plus') + 'اختبار جديد</button>';
  }
  return { html: h, bar: bar({ back: true, title: s.name, sub: y.name }), title: s.name };
}

/* ------------------------------------------------------------
   8. library views
------------------------------------------------------------ */
var LIB = { sec: 'eg', cat: '', shown: 40 };
var SEARCH = { q: '', sec: 'eg', full: false, results: null, loading: false, progress: 0 };
var ALL = { loaded: false, loading: false, done: 0, total: 0 };
function cats(sec) {
  var m = {}, out = [];
  libIdx(sec).forEach(function (l) { var c = l.cat || 'أخرى'; if (!m[c]) { m[c] = 0; out.push(c); } m[c]++; });
  out.sort(function (a, b) { return m[b] - m[a]; });
  return out.map(function (c) { return { c: c, n: m[c] }; });
}
function lawNumberText(l) {
  if (l.number) return 'قانون ' + toAr(l.number) + (l.year ? ' / ' + toAr(l.year) : '');
  return l.year ? 'سنة ' + toAr(l.year) : '';
}
function viewLibrary(q) {
  var sec = q.sec || LIB.sec;
  LIB.sec = sec;
  var list = libIdx(sec);
  var h = '<div class="pagehead"><div class="grow"><div class="h1">المكتبة القانونية</div>' +
    '<div class="sub">' + toAr(LAW_INDEX.length) + ' قانون مصري · ' + toAr(TR_INDEX.length) + ' معاهدة · ' + toAr((window.COUNTRY_INDEX || []).length) + ' دولة</div></div>' +
    '<button class="iconbtn line" data-act="go" data-href="#/search" aria-label="بحث">' + icon('search') + '</button></div>';
  h += '<button class="searchbox" data-act="go" data-href="#/search" style="width:100%;text-align:start"><span>' + icon('search') + '</span><span style="flex:1;color:var(--muted);font-size:13.5px">ابحث باسم القانون أو رقم المادة أو بكلمة…</span></button>';
  h += '<div class="chips mt12">' +
    '<button class="chip' + (sec === 'eg' ? ' on' : '') + '" data-act="lib-sec" data-sec="eg">التشريعات <span class="n">' + toAr(LAW_INDEX.length) + '</span></button>' +
    '<button class="chip' + (sec === 'tr' ? ' on' : '') + '" data-act="lib-sec" data-sec="tr">المعاهدات <span class="n">' + toAr(TR_INDEX.length) + '</span></button>' +
    '<button class="chip' + (sec === 'co' ? ' on' : '') + '" data-act="lib-sec" data-sec="co">الدول <span class="n">' + toAr((window.COUNTRY_INDEX || []).length) + '</span></button>' +
    '</div>';

  if (sec === 'co') {
    h += '<div class="notice mb12">' + icon('info') + '<div>١٩٦ دولة و٣٧٨ قانونًا بنصوصها الكاملة (٢١٩٬٩٥٦ مادة). كل نص بيتحمّل لما تفتح الدولة، وبيظهر بمصدره وتاريخه.</div></div>';
    var cos = window.COUNTRY_INDEX || [];
    h += '<div class="card"><div class="list">' + cos.map(function (c) {
      var lw = c.laws || [];
      return '<button class="lawrow" data-act="go" data-href="#/country/' + c.code + '"><div class="num">' + esc(c.code) + '</div>' +
        '<div class="grow"><b>' + esc(c.name_ar) + '</b><div class="m"><span>' + toAr(lw.length) + ' قانون · ' + toAr(c.articles || 0) + ' مادة</span></div></div>' + icon('fwd') + '</button>';
    }).join('') + '</div></div>';
    return { html: h, bar: bar({ back: true, title: 'المكتبة' }), title: 'المكتبة' };
  }

  var cs = cats(sec);
  h += '<div class="chips">' + '<button class="chip' + (!LIB.cat ? ' on' : '') + '" data-act="lib-cat" data-cat="">الكل <span class="n">' + toAr(list.length) + '</span></button>' +
    cs.map(function (x) { return '<button class="chip' + (LIB.cat === x.c ? ' on' : '') + '" data-act="lib-cat" data-cat="' + esc(x.c) + '">' + esc(x.c) + ' <span class="n">' + toAr(x.n) + '</span></button>'; }).join('') + '</div>';

  var filtered = list.filter(function (l) { return !LIB.cat || l.cat === LIB.cat; });
  var favs = S.library.favs.filter(function (f) { return f.sec === sec; });
  if (favs.length) {
    h += '<div class="sec-h"><h2>المفضلة</h2><span class="tiny">' + toAr(favs.length) + '</span></div><div class="card"><div class="list">';
    favs.slice(0, 4).forEach(function (f) {
      h += '<button class="lawrow" data-act="go" data-href="#/article/' + f.sec + '/' + f.i + '/' + f.ai + '"><div class="num">' + icon('star') + '</div><div class="grow"><b>' + esc(f.label || '') + '</b><div class="m"><span>مفضلة</span></div></div></button>';
    });
    h += '</div></div>';
  }
  h += '<div class="sec-h"><h2>' + (LIB.cat ? esc(LIB.cat) : 'كل القوانين') + '</h2><span class="tiny">' + toAr(filtered.length) + ' نتيجة</span></div>';
  h += '<div class="card"><div class="list">';
  filtered.slice(0, LIB.shown).forEach(function (l) {
    var st = STATUS[l.status] || { t: '', c: '' };
    h += '<button class="lawrow" data-act="go" data-href="#/law/' + sec + '/' + l.i + '">' +
      '<div class="num">' + esc(l.number ? toAr(l.number) : toAr(l.i + 1)) + '</div>' +
      '<div class="grow"><b>' + esc(l.name) + '</b><div class="m">' +
      '<span>' + esc(lawNumberText(l)) + '</span>' +
      (l.articles ? '<span>· ' + toAr(l.articles) + ' مادة</span>' : '') +
      '<span class="badge ' + st.c + '">' + st.t + '</span>' +
      (l.hasText === false ? '<span class="badge">فهرس فقط</span>' : '') +
      '</div></div>' + icon('fwd') + '</button>';
  });
  h += '</div></div>';
  if (filtered.length > LIB.shown) h += '<button class="btn block mt12" data-act="lib-more">عرض المزيد (' + toAr(filtered.length - LIB.shown) + ')</button>';
  return { html: h, bar: bar({ back: true, title: 'المكتبة القانونية' }), title: 'المكتبة' };
}

function viewLaw(sec, i) {
  var l = lawMeta(sec, i);
  if (!l) return { html: '<div class="empty"><b>القانون غير موجود</b></div>', bar: bar({ back: true, title: 'قانون' }) };
  var st = STATUS[l.status] || { t: 'غير محدد', c: '' };
  var h = '<div class="pagehead"><div class="grow"><div class="eyebrow">' + esc(l.cat || '') + (l.number ? ' · قانون ' + toAr(l.number) : '') + '</div>' +
    '<div class="h1" style="font-size:21px">' + esc(l.name) + '</div>' +
    '<div class="row g6 wrap mt8">' + statusBadge(l.status) + (l.pages ? '<span class="badge">' + toAr(l.pages) + ' صفحة</span>' : '') +
    (l.articles ? '<span class="badge">' + toAr(l.articles) + ' مادة</span>' : '') + '</div></div></div>';
  h += '<dl class="lawmeta">' +
    '<div><dt>رقم القانون</dt><dd>' + esc(l.number || '—') + '</dd></div>' +
    '<div><dt>سنة الإصدار</dt><dd>' + esc(l.year ? toAr(l.year) : '—') + '</dd></div>' +
    '<div><dt>تاريخ النشر</dt><dd>' + esc(l.issued || '—') + '</dd></div>' +
    '<div><dt>آخر تعديل</dt><dd>' + esc(l.amend || '—') + '</dd></div>' +
    '</dl>';
  if (l.desc) h += '<div class="card pad mb12"><div class="tiny mb4">عن القانون</div><div class="body-sm" style="font-size:13px">' + esc(l.desc) + '</div></div>';
  h += '<div class="row g8 mb12"><button class="btn sm primary grow" data-act="law-read" data-sec="' + sec + '" data-i="' + i + '">' + icon('book') + 'قراءة المواد</button>' +
    '<button class="btn sm" data-act="law-insearch" data-sec="' + sec + '" data-i="' + i + '">' + icon('search') + 'بحث داخله</button></div>';
  h += '<div class="srcbox"><b>المصدر:</b> ' + (l.src ? '<a href="' + esc(l.src) + '" target="_blank" rel="noopener">' + esc(l.src.replace(/^https?:\/\//, '')) + '</a>' : 'غير محدد') +
    '<br><b>ملاحظات التحقق:</b> ' + toAr(l.notes || 0) + ' · <b>حالة النص:</b> ' + esc(st.t) + (l.repealed_by ? ' (' + esc(l.repealed_by) + ')' : '') +
    '<br><span class="tiny">حالة النص: ' + FOOT_STATUS + ' النص معروض كما ورد في المصدر.</span></div>';
  h += '<div class="sec-h"><h2>المواد</h2><span class="tiny" id="artcount">' + (l.articles ? toAr(l.articles) : '') + '</span></div>';
  h += '<div id="artbox"><div class="empty"><div class="ic">' + icon('book') + '</div><b>جارٍ تحميل المواد…</b></div></div>';
  return { html: h, bar: bar({ back: true, title: l.name.length > 28 ? l.name.slice(0, 28) + '…' : l.name, sub: l.cat || '' }), title: l.name, after: function () { renderArticles(sec, i, 60, ''); } };
}

var ARTS = { sec: null, i: null, shown: 60, q: '' };
function renderArticles(sec, i, shown, q) {
  var box = $('#artbox'); if (!box) return;
  loadDoc(sec, i).then(function (doc) {
    var arts = doc.articles || [];
    ARTS = { sec: sec, i: i, shown: shown || 60, q: q || '' };
    var qn = normAr(q || '');
    var list = arts;
    if (qn) {
      list = arts.filter(function (a) {
        return normAr(a.text).indexOf(qn) >= 0 || normAr(a.label || a.number).indexOf(qn) >= 0 || String(a.number) === String(q);
      });
    }
    var h = '';
    if (qn) h += '<div class="tiny mb8">' + toAr(list.length) + ' نتيجة داخل هذا القانون</div>';
    h += '<div class="card"><div class="list">';
    list.slice(0, ARTS.shown).forEach(function (a) {
      var idx = arts.indexOf(a);
      h += '<button class="artrow" data-act="go" data-href="#/article/' + sec + '/' + i + '/' + idx + '">' +
        '<span class="lb">' + esc(toAr(a.label || (a.number != null ? a.number : '—'))) + '</span>' +
        '<span class="tx">' + (a.heading ? '<span class="tiny" style="display:block;margin-bottom:2px">' + esc(a.heading) + '</span>' : '') +
        esc((a.text || '').length > 150 ? (a.text || '').slice(0, 150) + '…' : (a.text || '')) + '</span></button>';
    });
    h += '</div></div>';
    if (list.length > ARTS.shown) h += '<button class="btn block mt12" data-act="art-more">عرض المزيد (' + toAr(list.length - ARTS.shown) + ')</button>';
    box.innerHTML = h;
    var c = $('#artcount'); if (c) c.textContent = toAr(arts.length) + ' مادة';
  }).catch(function (e) {
    box.innerHTML = '<div class="empty"><b>تعذّر تحميل المواد</b><p>' + esc(e.message) + '</p></div>';
  });
}

function viewArticle(sec, i, ai) {
  return {
    html: '<div class="empty"><div class="ic">' + icon('book') + '</div><b>جارٍ تحميل المادة…</b></div>',
    bar: bar({ back: true, title: 'مادة' }), title: 'مادة',
    after: function () {
      loadDoc(sec, i).then(function (doc) {
        var l = lawMeta(sec, i), arts = doc.articles || [], a = arts[ai];
        if (!a) { $('#view').innerHTML = '<div class="empty"><b>المادة غير موجودة</b></div>'; return; }
        pushRecent(sec, i, ai, (l ? l.name : '') + ' — ' + artLabel(a, doc));
        var fav = isFav(sec, i, ai);
        var out = '<div class="pagehead"><div class="grow"><div class="eyebrow">' + esc(l ? l.name : '') + '</div>' +
          '<div class="h1">' + esc(artLabel(a, doc)) + '</div>' +
          '<div class="row g6 wrap mt8">' + statusBadge(l ? l.status : '') + (a.heading ? '<span class="badge">' + esc(a.heading.slice(0, 44)) + '</span>' : '') + '</div></div></div>';
        out += '<div class="article-text">' + esc(a.text || '').split(/\n+/).map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>';
        out += '<div class="row g8 mt12"><button class="btn sm grow" data-act="art-copy" data-sec="' + sec + '" data-i="' + i + '" data-ai="' + ai + '">' + icon('copy') + 'نسخ</button>' +
          '<button class="btn sm grow' + (fav ? ' gold' : '') + '" data-act="art-fav" data-sec="' + sec + '" data-i="' + i + '" data-ai="' + ai + '">' + icon('star') + (fav ? 'محفوظة' : 'مفضلة') + '</button>' +
          '<button class="btn sm grow" data-act="art-note" data-sec="' + sec + '" data-i="' + i + '" data-ai="' + ai + '">' + icon('notebook') + 'ملاحظة</button></div>';
        out += '<div class="srcbox mt12"><b>المصدر:</b> ' + esc(l ? l.name : '') + (l && l.src ? ' — <a href="' + esc(l.src) + '" target="_blank" rel="noopener">' + esc(l.src.replace(/^https?:\/\//, '')) + '</a>' : '') +
          '<br><b>آخر تعديل:</b> ' + esc((l && l.amend) || 'غير محدد') +
          '<br><span class="tiny">حالة النص: ' + FOOT_STATUS + ' النص التشريعي منفصل عن أي تفسير.</span></div>';
        out += '<div class="row g8 mt12">' +
          (ai > 0 ? '<button class="btn sm ghost grow" data-act="go" data-href="#/article/' + sec + '/' + i + '/' + (ai - 1) + '">' + icon('back') + 'السابقة</button>' : '') +
          (ai < arts.length - 1 ? '<button class="btn sm ghost grow" data-act="go" data-href="#/article/' + sec + '/' + i + '/' + (ai + 1) + '">التالية' + icon('fwd') + '</button>' : '') + '</div>';
        $('#view').innerHTML = out;
        $('#appbar').innerHTML = bar({ back: true, title: artLabel(a, doc), sub: (l ? l.name : '').slice(0, 34) });
        document.title = artLabel(a, doc) + ' — ' + (l ? l.name : '') + ' — THE LEGAL MIND';
      }).catch(function (e) {
        $('#view').innerHTML = '<div class="empty"><b>تعذّر تحميل المادة</b><p>' + esc(e.message) + '</p></div>';
      });
    }
  };
}

/* ---------- search ---------- */
function ensureAll(onTick) {
  if (ALL.loaded) return Promise.resolve();
  if (ALL.loading) return ALL.p;
  ALL.loading = true; ALL.done = 0; ALL.total = LAW_INDEX.length + TR_INDEX.length;
  var chain = Promise.resolve();
  ALL.p = new Promise(function (resolve) {
    LAW_INDEX.forEach(function (l, i) {
      chain = chain.then(function () {
        return loadDoc('eg', i).catch(function () { }).then(function () {
          ALL.done++;
          if (onTick && ALL.done % 5 === 0) onTick(ALL.done / ALL.total);
          if (ALL.done % 15 === 0) return new Promise(function (r) { setTimeout(r, 0); });
        });
      });
    });
    TR_INDEX.forEach(function (l, i) {
      chain = chain.then(function () {
        return loadDoc('tr', i).catch(function () { }).then(function () {
          ALL.done++;
          if (onTick && ALL.done % 5 === 0) onTick(ALL.done / ALL.total);
          if (ALL.done % 15 === 0) return new Promise(function (r) { setTimeout(r, 0); });
        });
      });
    });
    chain.then(function () { ALL.loaded = true; ALL.loading = false; resolve(); });
  });
  return ALL.p;
}
function doSearch() {
  var q = SEARCH.q.trim();
  if (!q) { SEARCH.results = []; render(); return; }
  var qn = normAr(q), num = /^\d+$/.test(q);
  var meta = [];
  ['eg', 'tr'].forEach(function (sec) {
    libIdx(sec).forEach(function (l) {
      var hay = normAr(l.name + ' ' + (l.desc || '') + ' ' + (l.sk || '') + ' ' + (l.number || '') + ' ' + (l.year || ''));
      if (hay.indexOf(qn) >= 0) meta.push({ type: 'law', sec: sec, i: l.i, law: l });
    });
  });
  (window.COUNTRY_INDEX || []).forEach(function (c) {
    (c.laws || []).forEach(function (l, li) {
      var hay = normAr((l.name || '') + ' ' + (l.name_en || '') + ' ' + (c.name_ar || '') + ' ' + (c.name_en || ''));
      if (hay.indexOf(qn) >= 0) meta.push({ type: 'claw', code: c.code, li: li, law: l, country: c });
    });
  });
  if (!SEARCH.full) { SEARCH.results = meta; render(); return; }
  SEARCH.loading = true; SEARCH.results = meta; render();
  ensureAll(function (p) {
    SEARCH.progress = p;
    var el = $('#sprogress i'); if (el) el.style.width = Math.round(p * 100) + '%';
    var pc = $('#spct'); if (pc) pc.textContent = Math.round(p * 100) + '٪';
  }).then(function () {
    var hits = [];
    ['eg', 'tr'].forEach(function (sec) {
      var cache = libCache(sec);
      libIdx(sec).forEach(function (l) {
        var doc = cache[l.i]; if (!doc || !doc.articles) return;
        doc.articles.forEach(function (a, ai) {
          var n = normAr(a.text);
          var ok = num ? (String(a.number) === q) : (n.indexOf(qn) >= 0);
          if (!ok) return;
          var score = 0, p = n.indexOf(qn);
          while (p >= 0 && score < 6) { score++; p = n.indexOf(qn, p + qn.length); }
          if (num) score = 10;
          hits.push({ type: 'art', sec: sec, i: l.i, ai: ai, law: l, art: a, score: score });
        });
      });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    SEARCH.results = hits.slice(0, 60).concat(meta.slice(0, 20));
    SEARCH.loading = false; SEARCH.progress = 1;
    render();
  }).catch(function () { SEARCH.loading = false; render(); });
}
function viewSearch(q) {
  if (q.q != null && q.q !== SEARCH.q) { SEARCH.q = q.q; SEARCH.results = null; }
  var h = '<div class="pagehead"><div class="grow"><div class="h1">بحث</div><div class="sub">باسم القانون، برقم المادة، أو بكلمة داخل النصوص.</div></div></div>';
  h += '<div class="searchbox"><span>' + icon('search') + '</span><input id="sq" type="search" placeholder="مثال: عقد البيع، ٤١٨، إثبات…" value="' + esc(SEARCH.q) + '" autocomplete="off" data-focus>' +
    (SEARCH.q ? '<button data-act="s-clear" aria-label="مسح">' + icon('x') + '</button>' : '') + '</div>';
  h += '<div class="row g8 mt12 wrap"><button class="btn sm primary" data-act="s-run">' + icon('search') + 'بحث</button>' +
    '<button class="chip' + (SEARCH.full ? ' on' : '') + '" data-act="s-full">' + (SEARCH.full ? '✓ ' : '') + 'بحث في النصوص كاملة</button></div>';
  h += '<div class="tiny mt8">الفهرس السريع يبحث في أسماء القوانين ووصفها. البحث في النصوص يحمّل نصوص المكتبة مرة واحدة (٢٢ م.ب) ويفضل على الكمبيوتر أو شبكة قوية.</div>';
  if (SEARCH.loading) h += '<div class="card pad mt16"><div class="row between mb8"><b style="font-size:13px">جارٍ تحميل نصوص المكتبة…</b><span class="tiny" id="spct">' + Math.round((SEARCH.progress || 0) * 100) + '٪</span></div><div class="bar" id="sprogress"><i style="width:' + Math.round((SEARCH.progress || 0) * 100) + '%"></i></div></div>';
  if (SEARCH.results) {
    var metas = SEARCH.results.filter(function (r) { return r.type === 'law'; });
    var arts = SEARCH.results.filter(function (r) { return r.type === 'art'; });
    h += '<div class="sec-h"><h2>النتائج</h2><span class="tiny">' + toAr(SEARCH.results.length) + '</span></div>';
    if (!SEARCH.results.length) {
      h += '<div class="empty"><div class="ic">' + icon('search') + '</div><b>لا نتائج</b><p>جرّب كلمة أقصر، أو رقم مادة، أو فعّل البحث في النصوص.</p></div>';
    } else {
      if (metas.length) {
        h += '<div class="tiny mb8">قوانين</div><div class="card mb12"><div class="list">';
        metas.forEach(function (r) {
          h += '<button class="lawrow" data-act="go" data-href="#/law/' + r.sec + '/' + r.i + '"><div class="num">' + esc(r.law.number ? toAr(r.law.number) : toAr(r.i + 1)) + '</div>' +
            '<div class="grow"><b>' + esc(r.law.name) + '</b><div class="m"><span>' + esc(lawNumberText(r.law)) + '</span>' + statusBadge(r.law.status) + '</div></div></button>';
        });
        h += '</div></div>';
      }
      var claws = SEARCH.results.filter(function (r) { return r.type === 'claw'; });
      if (claws.length) {
        h += '<div class="tiny mb8">قوانين الدول</div><div class="card mb12"><div class="list">';
        claws.slice(0, 15).forEach(function (r) {
          h += '<button class="lawrow" data-act="go" data-href="#/country/' + r.code + '/law/' + r.li + '"><div class="num">' + esc(r.code) + '</div>' +
            '<div class="grow"><b>' + esc(r.law.name || '') + '</b><div class="m"><span>' + esc(r.country.name_ar) + '</span>' +
            (r.law.articles_count ? '<span>· ' + toAr(r.law.articles_count) + ' مادة</span>' : '') + '</div></div></button>';
        });
        h += '</div></div>';
      }
      if (arts.length) {
        h += '<div class="tiny mb8">مواد</div><div class="card"><div class="list">';
        arts.forEach(function (r) {
          var t = r.art.text || '';
          h += '<button class="artrow" data-act="go" data-href="#/article/' + r.sec + '/' + r.i + '/' + r.ai + '">' +
            '<span class="lb">' + esc(toAr(r.art.label || r.art.number || '')) + '</span>' +
            '<span class="tx"><b style="display:block;font-size:11.5px;color:var(--gold);font-weight:600;margin-bottom:2px">' + esc(r.law.name) + '</b>' +
            esc(t.length > 170 ? t.slice(0, 170) + '…' : t) + '</span></button>';
        });
        h += '</div></div>';
      }
    }
  }
  return { html: h, bar: bar({ back: true, title: 'بحث' }), title: 'بحث' };
}

/* ------------------------------------------------------------
   9. notes
------------------------------------------------------------ */
function viewNotes() {
  var notes = S.notes.slice().sort(function (a, b) { return (b.updatedAt || '').localeCompare(a.updatedAt || ''); });
  var h = '<div class="pagehead"><div class="grow"><div class="h1">دفتر الملاحظات</div><div class="sub">' + toAr(notes.length) + ' ملاحظة · حفظ تلقائي على جهازك</div></div>' +
    '<button class="btn sm primary" data-act="note-new">' + icon('plus') + 'جديدة</button></div>';
  if (!notes.length) {
    h += '<div class="empty"><div class="ic">' + icon('notebook') + '</div><b>لا ملاحظات بعد</b><p>اكتب ملاحظة مرتبطة بمادة، وتُحفظ تلقائيًا كلما كتبت.</p><button class="btn primary" data-act="note-new">ملاحظة جديدة</button></div>';
  } else {
    h += '<div class="card"><div class="list">';
    notes.forEach(function (n) {
      var sr = subjectById(n.subjectId);
      h += '<button class="item" data-act="go" data-href="#/note/' + n.id + '"><div class="ic solid">' + icon('notebook') + '</div>' +
        '<div class="grow"><b>' + esc(n.title || 'بدون عنوان') + '</b><span>' + esc(sr ? sr.subject.name : 'عام') + ' · ' + esc(arDate((n.updatedAt || '').slice(0, 10))) + '</span></div>' + icon('fwd') + '</button>';
    });
    h += '</div></div>';
  }
  return { html: h, bar: bar({ back: true, title: 'الملاحظات' }), title: 'الملاحظات' };
}
function viewNote(id) {
  var n = noteById(id);
  if (!n) return { html: '<div class="empty"><b>الملاحظة غير موجودة</b></div>', bar: bar({ back: true, title: 'ملاحظة' }) };
  var sr = subjectById(n.subjectId);
  var h = '<div class="row between mb8"><span class="badge gold">' + esc(sr ? sr.subject.name : 'عام') + '</span>' +
    '<span class="tiny" id="saveState">محفوظة</span></div>';
  h += '<div class="note-edit"><input class="note-title" id="nTitle" value="' + esc(n.title) + '" placeholder="عنوان الملاحظة">' +
    '<textarea class="note-body" id="nBody" placeholder="اكتب هنا…">' + esc(n.body) + '</textarea></div>';
  h += '<div class="note-bar"><button class="tool" data-act="note-del" data-id="' + n.id + '" aria-label="حذف">' + icon('trash') + '</button>' +
    '<button class="tool" data-act="note-export" data-id="' + n.id + '" aria-label="تصدير">' + icon('download') + '</button>' +
    '<span class="tiny grow" id="nCount">' + toAr((n.body || '').length) + ' حرف</span>' +
    '<button class="btn xs primary" data-act="note-done" data-id="' + n.id + '">تم</button></div>';
  return {
    html: h, bar: bar({ back: true, title: 'ملاحظة', sub: sr ? sr.subject.name : '' }), title: n.title,
    after: function () {
      var t = $('#nTitle'), b = $('#nBody'), st = $('#saveState'), cnt = $('#nCount');
      var persist = debounce(function () {
        n.title = t.value.trim() || 'بدون عنوان';
        n.body = b.value;
        n.updatedAt = new Date().toISOString();
        save();
        if (st) st.textContent = 'حُفظت ' + new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      }, 600);
      function onInput() {
        if (st) st.textContent = '…يكتب';
        if (cnt) cnt.textContent = toAr(b.value.length) + ' حرف';
        persist();
      }
      t.addEventListener('input', onInput);
      b.addEventListener('input', onInput);
    }
  };
}

/* ------------------------------------------------------------
   10. exams
------------------------------------------------------------ */
function bestAttempt(examId) {
  return S.attempts.filter(function (x) { return x.examId === examId; }).sort(function (a, b) { return (b.score / b.total) - (a.score / a.total); })[0] || null;
}
function viewExams() {
  var h = '<div class="pagehead"><div class="grow"><div class="h1">الاختبارات</div><div class="sub">' + toAr(S.exams.length) + ' اختبار · ' + toAr(S.attempts.length) + ' محاولة</div></div>' +
    '<button class="btn sm primary" data-act="exam-add">' + icon('plus') + 'اختبار</button></div>';
  var avg = avgScore();
  h += '<div class="grid cols3 mb16"><div class="stat"><b>' + (avg == null ? '—' : toAr(avg) + '٪') + '</b><span>متوسط النتائج</span></div>' +
    '<div class="stat"><b>' + toAr(S.exams.reduce(function (a, e) { return a + e.questions.length; }, 0)) + '</b><span>سؤال متاح</span></div>' +
    '<div class="stat"><b>' + toAr(S.attempts.length) + '</b><span>محاولة</span></div></div>';
  if (!S.exams.length) {
    h += '<div class="empty"><div class="ic">' + icon('exam') + '</div><b>لا اختبارات بعد</b><p>أنشئ اختبار اختيار من متعدد وابدأ التدريب فورًا.</p><button class="btn primary" data-act="exam-add">إنشاء اختبار</button></div>';
  } else {
    h += '<div class="card"><div class="list">';
    S.exams.forEach(function (e) {
      var sr = subjectById(e.subjectId), best = bestAttempt(e.id);
      h += '<div class="item"><div class="ic solid">' + icon('exam') + '</div>' +
        '<button class="grow" style="text-align:start;background:none" data-act="exam-open" data-id="' + e.id + '"><b>' + esc(e.title) + '</b>' +
        '<span>' + esc(sr ? sr.subject.name : 'عام') + ' · ' + toAr(e.questions.length) + ' سؤال' + (best ? ' · أفضل ' + toAr(best.score) + '/' + toAr(best.total) : '') + '</span></button>' +
        '<button class="iconbtn" data-act="exam-edit" data-id="' + e.id + '" aria-label="تعديل">' + icon('edit') + '</button>' +
        '<button class="iconbtn" data-act="exam-del" data-id="' + e.id + '" aria-label="حذف">' + icon('trash') + '</button></div>';
    });
    h += '</div></div>';
  }
  if (S.attempts.length) {
    h += '<div class="sec-h"><h2>آخر النتائج</h2></div><div class="card"><div class="list">';
    S.attempts.slice().sort(function (a, b) { return b.at - a.at; }).slice(0, 5).forEach(function (a) {
      var e = examById(a.examId);
      h += '<button class="item" data-act="exam-result" data-id="' + a.examId + '" data-att="' + a.id + '"><div class="ic sm">' + icon('exam') + '</div>' +
        '<div class="grow"><b>' + esc(e ? e.title : 'اختبار') + '</b><span>' + esc(arDate(new Date(a.at).toISOString().slice(0, 10))) + '</span></div>' +
        '<span class="badge ' + (a.score / a.total >= .5 ? 'ok' : 'danger') + '">' + toAr(a.score) + '/' + toAr(a.total) + '</span></button>';
    });
    h += '</div></div>';
  }
  return { html: h, bar: bar({ back: true, title: 'الاختبارات' }), title: 'الاختبارات' };
}
function viewExamEdit(id) {
  var e = examById(id);
  if (!e) return { html: '<div class="empty"><b>الاختبار غير موجود</b></div>', bar: bar({ back: true, title: 'اختبار' }) };
  var sr = subjectById(e.subjectId);
  var h = '<div class="pagehead"><div class="grow"><div class="eyebrow">' + esc(sr ? sr.subject.name : 'عام') + '</div><div class="h1" style="font-size:20px">' + esc(e.title) + '</div>' +
    '<div class="sub">' + toAr(e.questions.length) + ' سؤال · تعديل مباشر</div></div></div>';
  h += '<div class="row g8 mb12"><button class="btn sm primary grow" data-act="exam-start" data-id="' + e.id + '">' + icon('play') + 'ابدأ الاختبار</button>' +
    '<button class="btn sm grow" data-act="q-add" data-id="' + e.id + '">' + icon('plus') + 'سؤال</button></div>';
  if (!e.questions.length) h += '<div class="empty"><b>لا أسئلة</b><p>أضف أول سؤال اختيار من متعدد.</p></div>';
  e.questions.forEach(function (q, qi) {
    h += '<div class="card pad mb12"><div class="row between mb8"><span class="badge">سؤال ' + toAr(qi + 1) + '</span>' +
      '<span class="row g4"><button class="iconbtn" style="width:30px;height:30px" data-act="q-edit" data-id="' + e.id + '" data-qi="' + qi + '" aria-label="تعديل">' + icon('edit') + '</button>' +
      '<button class="iconbtn" style="width:30px;height:30px" data-act="q-del" data-id="' + e.id + '" data-qi="' + qi + '" aria-label="حذف">' + icon('trash') + '</button></span></div>' +
      '<div style="font-size:13.8px;font-weight:600;line-height:1.65;margin-bottom:8px">' + esc(q.q) + '</div>';
    q.o.forEach(function (op, oi) {
      h += '<div class="row g6" style="padding:5px 0;font-size:12.5px;color:' + (oi === q.a ? 'var(--ok)' : 'var(--ink-2)') + '">' +
        (oi === q.a ? icon('check') : '<span class="dot" style="opacity:.3"></span>') + '<span>' + esc(op) + '</span></div>';
    });
    h += '</div>';
  });
  return { html: h, bar: bar({ back: true, title: 'تعديل الاختبار' }), title: e.title };
}
var RUN = null;
function viewExamRun(id) {
  var e = examById(id);
  if (!e || !e.questions.length) return { html: '<div class="empty"><b>الاختبار غير موجود</b></div>', bar: bar({ back: true, title: 'اختبار' }) };
  if (!RUN || RUN.id !== id) RUN = { id: id, idx: 0, answers: [] };
  var q = e.questions[RUN.idx], sel = RUN.answers[RUN.idx];
  var h = '<div class="qhead"><span class="badge gold">سؤال ' + toAr(RUN.idx + 1) + ' من ' + toAr(e.questions.length) + '</span><span class="sp"></span>' +
    '<button class="btn xs ghost" data-act="exam-quit" data-id="' + id + '">خروج</button></div>';
  h += '<div class="bar mb16"><i style="width:' + Math.round((RUN.idx / e.questions.length) * 100) + '%"></i></div>';
  h += '<div class="qtext">' + esc(q.q) + '</div>';
  q.o.forEach(function (op, oi) {
    h += '<button class="opt' + (sel === oi ? ' sel' : '') + '" data-act="exam-pick" data-oi="' + oi + '"><span class="k">' + ['أ', 'ب', 'ج', 'د'][oi] + '</span><span class="t">' + esc(op) + '</span></button>';
  });
  h += '<div class="row g8 mt16"><button class="btn ghost grow" data-act="exam-quit" data-id="' + id + '">إنهاء</button>' +
    '<button class="btn primary grow" data-act="exam-next" data-id="' + id + '"' + (sel == null ? ' disabled' : '') + '>' + (RUN.idx === e.questions.length - 1 ? 'تصحيح' : 'التالي') + icon('fwd') + '</button></div>';
  return { html: h, bar: bar({ back: true, title: e.title, sub: 'سؤال ' + toAr(RUN.idx + 1) }), title: e.title };
}
function finishExam(id) {
  var e = examById(id), score = 0;
  e.questions.forEach(function (q, i) { if (RUN.answers[i] === q.a) score++; });
  var att = { id: uid('att'), examId: id, score: score, total: e.questions.length, answers: RUN.answers.slice(), at: Date.now() };
  S.attempts.push(att); save(); RUN = null;
  go('#/exam-result/' + id + '/' + att.id);
}
function viewExamResult(id, attId) {
  var e = examById(id), att = S.attempts.filter(function (a) { return a.id === attId; })[0];
  if (!e || !att) return { html: '<div class="empty"><b>النتيجة غير موجودة</b></div>', bar: bar({ back: true, title: 'نتيجة' }) };
  var pct = Math.round((att.score / att.total) * 100);
  var h = '<div class="scorecard"><div class="ring" style="--p:' + pct + '"><div class="center"><b>' + toAr(pct) + '٪</b><small>' + toAr(att.score) + ' من ' + toAr(att.total) + '</small></div></div>' +
    '<div class="grow"><div class="h2">' + (pct >= 80 ? 'ممتاز' : pct >= 60 ? 'جيد' : pct >= 50 ? 'مقبول' : 'يحتاج مراجعة') + '</div>' +
    '<div class="sub">' + esc(e.title) + '</div><div class="tiny mt4">' + esc(arDate(new Date(att.at).toISOString().slice(0, 10))) + '</div></div></div>';
  h += '<div class="row g8 mt12"><button class="btn sm primary grow" data-act="exam-start" data-id="' + id + '">' + icon('play') + 'إعادة</button>' +
    '<button class="btn sm grow" data-act="exam-edit" data-id="' + id + '">' + icon('edit') + 'الأسئلة</button></div>';
  h += '<div class="sec-h"><h2>التصحيح المفصّل</h2></div>';
  e.questions.forEach(function (q, qi) {
    var ok = att.answers[qi] === q.a;
    h += '<div class="review"><div class="rh"><span class="badge ' + (ok ? 'ok' : 'danger') + '">' + (ok ? 'صحيح' : 'خطأ') + '</span>' +
      '<span class="tiny">سؤال ' + toAr(qi + 1) + '</span></div><div class="rb">' +
      '<b>' + esc(q.q) + '</b>' +
      '<div style="margin-top:8px">إجابتك: <b style="color:' + (ok ? 'var(--ok)' : 'var(--danger)') + '">' + esc(q.o[att.answers[qi]] || 'لم تُجب') + '</b></div>' +
      (ok ? '' : '<div>الإجابة الصحيحة: <b style="color:var(--ok)">' + esc(q.o[q.a]) + '</b></div>') +
      (q.e ? '<div class="tiny" style="margin-top:6px">' + esc(q.e) + '</div>' : '') +
      '</div></div>';
  });
  return { html: h, bar: bar({ back: true, title: 'النتيجة' }), title: 'نتيجة' };
}

/* ------------------------------------------------------------
   11. planner
------------------------------------------------------------ */
var PLAN_OFF = 0;
function viewPlan() {
  var base = addDays(startOfWeek(new Date()), PLAN_OFF * 7);
  var days = [];
  for (var i = 0; i < 7; i++) days.push(addDays(base, i));
  var wkSessions = S.plan.sessions.filter(function (s) {
    var d = parseISO(s.date); return d >= base && d < addDays(base, 7);
  });
  var mins = wkSessions.reduce(function (a, s) {
    var f = s.from.split(':'), t = s.to.split(':');
    return a + ((+t[0] * 60 + +t[1]) - (+f[0] * 60 + +f[1]));
  }, 0);
  var doneS = wkSessions.filter(function (s) { return s.done; }).length;
  var openTasks = S.plan.tasks.filter(function (t) { return !t.done; });
  var h = '<div class="pagehead"><div class="grow"><div class="h1">المخطط الدراسي</div><div class="sub">' + toAr(arDate(iso(base))) + ' — ' + toAr(arDate(iso(addDays(base, 6)))) + '</div></div>' +
    '<button class="btn sm primary" data-act="session-add" data-date="' + iso(days[0]) + '">' + icon('plus') + 'جلسة</button></div>';
  h += '<div class="grid cols3 mb12"><div class="stat"><b>' + toAr(Math.round(mins / 6) / 10) + '</b><span>ساعة هذا الأسبوع</span></div>' +
    '<div class="stat"><b>' + toAr(doneS) + ' من ' + toAr(wkSessions.length) + '</b><span>جلسات منجزة</span></div>' +
    '<div class="stat"><b>' + toAr(openTasks.length) + '</b><span>مهام مفتوحة</span></div></div>';
  h += '<div class="row between mb16"><button class="btn sm ghost" data-act="plan-prev">' + icon('back') + 'الأسبوع السابق</button>' +
    '<button class="btn sm ghost" data-act="plan-next">التالي' + icon('fwd') + '</button></div>';

  h += '<div class="plan-week">';
  days.forEach(function (d) {
    var ds = iso(d), list = wkSessions.filter(function (s) { return s.date === ds; }).sort(function (a, b) { return a.from.localeCompare(b.from); });
    var today = ds === iso(new Date());
    h += '<div class="plan-day' + (today ? ' today' : '') + '"><div class="dh"><b>' + dayName(ds) + (today ? ' · اليوم' : '') + '</b><span>' + toAr(arDate(ds)) + '</span></div>';
    if (!list.length) h += '<div class="slot"><span class="tm">—</span><span class="ti"><b style="color:var(--muted);font-weight:500">لا جلسات</b></span><button class="btn xs" data-act="session-add" data-date="' + ds + '">' + icon('plus') + '</button></div>';
    list.forEach(function (s) {
      var sr = subjectById(s.subjectId);
      h += '<div class="slot' + (s.done ? ' done' : '') + '"><span class="tm"><bdi dir="ltr">' + toAr(s.from) + ' – ' + toAr(s.to) + '</bdi></span>' +
        '<span class="ti"><b>' + esc(s.title) + '</b><span>' + esc(sr ? sr.subject.name : '') + '</span></span>' +
        '<button class="chk' + (s.done ? ' on' : '') + '" data-act="session-toggle" data-id="' + s.id + '" aria-label="إنجاز">' + icon('check') + '</button>' +
        '<button class="iconbtn" style="width:30px;height:30px" data-act="session-del" data-id="' + s.id + '" aria-label="حذف">' + icon('trash') + '</button></div>';
    });
    h += '</div>';
  });
  h += '</div>';

  h += '<div class="sec-h"><h2>المهام</h2><button class="lnk" data-act="task-add">إضافة مهمة</button></div>';
  if (!S.plan.tasks.length) h += '<div class="empty"><b>لا مهام</b><p>أضف مهامك اليومية وتابع إنجازها.</p></div>';
  else {
    h += '<div class="card"><div class="list">';
    S.plan.tasks.slice().sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0) || String(a.due).localeCompare(String(b.due)); }).forEach(function (t) {
      h += '<div class="item"><button class="chk' + (t.done ? ' on' : '') + '" data-act="task-toggle" data-id="' + t.id + '" aria-label="إنجاز">' + icon('check') + '</button>' +
        '<div class="grow"><b style="' + (t.done ? 'text-decoration:line-through;color:var(--muted)' : '') + '">' + esc(t.title) + '</b>' +
        '<span>' + (t.due ? 'الموعد ' + esc(arDate(t.due)) : '') + '</span></div>' +
        '<button class="iconbtn" style="width:30px;height:30px" data-act="task-del" data-id="' + t.id + '" aria-label="حذف">' + icon('trash') + '</button></div>';
    });
    h += '</div></div>';
  }
  return { html: h, bar: bar({ back: true, title: 'المخطط الدراسي' }), title: 'المخطط' };
}

/* ------------------------------------------------------------
   12. assistant (Gemini, BYOK)
------------------------------------------------------------ */
var AI = { busy: false, error: '', lastSources: [] };
function aiKey() { return (S.settings && S.settings.geminiKey || '').trim(); }
function viewAssistant() {
  var msgs = (S.assistant && S.assistant.messages) || [];
  var h = '<div class="pagehead"><div class="grow"><div class="h1">المساعد الذكي</div>' +
    '<div class="sub">يجيب من مكتبتك أولًا، ويظهر المصادر تحت كل إجابة.</div></div>' +
    '<button class="iconbtn line" data-act="ai-clear" aria-label="محادثة جديدة">' + icon('plus') + '</button></div>';
  if (!aiKey()) {
    h += '<div class="notice mb12">' + icon('info') + '<div><b>المساعد محتاج مفتاح Gemini.</b> المفتاح بيتخزن على جهازك بس، ومجاني من Google AI Studio. باقي التطبيق شغال عادي من غير مفتاح.<div class="mt8"><button class="btn xs primary" data-act="go" data-href="#/settings">إضافة المفتاح</button></div></div></div>';
  }
  if (AI.error) h += '<div class="notice mb12" style="background:var(--danger-soft)">' + icon('info') + '<div>' + esc(AI.error) + '</div></div>';
  h += '<div class="card"><div class="list" id="chat">';
  if (!msgs.length) {
    h += '<div class="pad"><div class="tiny mb8">أمثلة اسألها:</div>' +
      ['ما تعريف البيع في القانون المدني؟', 'الفرق بين الغلط والتدليس', 'اشرح المادة ١٤٨ مدني'].map(function (s) {
        return '<button class="chip" style="margin:0 0 6px 6px" data-act="ai-ask" data-q="' + esc(s) + '">' + esc(s) + '</button>';
      }).join('') + '</div>';
  }
  msgs.forEach(function (m) {
    if (m.role === 'user') {
      h += '<div style="padding:12px 14px;border-bottom:1px solid var(--line);display:flex;justify-content:flex-start"><div style="background:var(--brand);color:var(--on-brand);padding:9px 13px;border-radius:14px 14px 4px 14px;max-width:86%;font-size:13.5px;line-height:1.7">' + esc(m.text) + '</div></div>';
    } else {
      h += '<div style="padding:13px 14px;border-bottom:1px solid var(--line)">' +
        '<div class="row g8 mb8"><div class="ic sm solid">' + icon('sparkle') + '</div><b style="font-size:12px">المساعد</b>' + (m.model ? '<span class="tiny" dir="ltr" style="margin-inline-start:auto">' + esc(m.model) + '</span>' : '') + '</div>' +
        '<div class="body-sm" style="white-space:pre-wrap">' + esc(m.text) + '</div>' +
        (m.sources && m.sources.length ? '<div class="mt12"><div class="tiny mb4">المصادر</div>' + m.sources.map(function (s, si) {
          return '<button class="chip" style="margin:0 0 5px 5px" data-act="go" data-href="#/article/' + s.sec + '/' + s.i + '/' + s.ai + '">' + icon('book') + '[' + toAr(si + 1) + '] ' + esc(s.label) + '</button>';
        }).join('') + '</div>' : '') +
        '</div>';
    }
  });
  if (AI.busy) h += '<div class="pad row g8"><div class="ic sm solid">' + icon('sparkle') + '</div><span class="sub">يدوّر في مكتبتك ويكتب…</span></div>';
  h += '</div></div>';
  h += '<div class="searchbox mt12"><input id="aiq" placeholder="اسأل عن مسألة قانونية…" autocomplete="off"><button data-act="ai-send" aria-label="إرسال">' + icon('fwd') + '</button></div>';
  h += '<div class="tiny mt8">المساعد لا يخترع نصوصًا أو أرقام مواد. لو المعلومة مش في المصادر المتاحة يقول ذلك. راجع دائمًا النص الرسمي.</div>';
  return { html: h, bar: bar({ back: true, title: 'المساعد الذكي', sub: 'Gemini · مفتاحك' }), title: 'المساعد' };
}

var STOP = { 'في': 1, 'من': 1, 'على': 1, 'عن': 1, 'الى': 1, 'إلى': 1, 'ما': 1, 'هل': 1, 'هو': 1, 'هي': 1, 'التي': 1, 'الذي': 1, 'بين': 1, 'مع': 1, 'او': 1, 'أو': 1, 'و': 1, 'ثم': 1, 'قد': 1, 'لا': 1, 'ان': 1, 'أن': 1, 'كل': 1, 'هذا': 1, 'هذه': 1, 'ذلك': 1 };
function aiRetrieve(question, cb) {
  var qn = normAr(question);
  var terms = qn.split(/[^a-z0-9\u0621-\u064a]+/).filter(function (w) { return w.length > 2 && !STOP[w]; });
  var scored = LAW_INDEX.map(function (l) {
    var hay = normAr(l.name + ' ' + (l.desc || '') + ' ' + (l.sk || ''));
    var s = 0;
    terms.forEach(function (t) { if (hay.indexOf(t) >= 0) s += 2; });
    return { l: l, s: s };
  }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
  if (!scored.length) {
    ['131', '137', '58'].forEach(function (n) {
      LAW_INDEX.forEach(function (l) { if (String(l.number) === n) scored.push({ l: l, s: 1 }); });
    });
    scored = scored.slice(0, 2);
  }
  var out = [], chain = Promise.resolve();
  scored.forEach(function (x) {
    chain = chain.then(function () {
      return loadDoc('eg', x.l.i).then(function (doc) {
        var arts = doc.articles || [];
        var best = arts.map(function (a, ai) {
          var n = normAr(a.text), s = 0;
          terms.forEach(function (t) { if (n.indexOf(t) >= 0) s++; });
          return { a: a, ai: ai, s: s };
        }).filter(function (y) { return y.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
        best.forEach(function (b) {
          out.push({ sec: 'eg', i: x.l.i, ai: b.ai, law: x.l, art: b.a, label: x.l.name + ' — ' + artLabel(b.a, doc), text: b.a.text || '' });
        });
      }).catch(function () { });
    });
  });
  chain.then(function () {
    var noteHits = S.notes.map(function (n) {
      var s = 0; terms.forEach(function (t) { if (normAr(n.title + ' ' + n.body).indexOf(t) >= 0) s++; });
      return { n: n, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 2);
    cb(out.slice(0, 5), noteHits);
  });
}
var AI_MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-helium', 'gemini-4-hydrogen'];
function aiModelList() {
  var custom = ((S.settings && S.settings.geminiModel) || '').trim();
  var list = AI_MODELS.slice();
  if (custom) list = [custom].concat(list.filter(function (m) { return m !== custom; }));
  return list;
}
function isModelIssue(status, msg) {
  msg = msg || '';
  if (msg.indexOf('api key') >= 0 || msg.indexOf('api_key') >= 0) return false;
  var notAvail = msg.indexOf('not found') >= 0 || msg.indexOf('no longer available') >= 0 || msg.indexOf('not available') >= 0 ||
    msg.indexOf('not supported') >= 0 || msg.indexOf('unsupported') >= 0 || msg.indexOf('deprecated') >= 0 ||
    msg.indexOf('does not exist') >= 0 || msg.indexOf('unknown model') >= 0;
  if (status === 404) return true;
  if ((status === 400 || status === 403) && notAvail) return true;
  if (status === 429 && msg.indexOf('model') >= 0 && notAvail) return true;
  return false;
}
function aiGenerate(prompt, sys) {
  var models = aiModelList(), i = 0;
  function attempt() {
    if (i >= models.length) return Promise.reject({ code: 'nomodel' });
    var m = models[i++];
    return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent?key=' + encodeURIComponent(aiKey()), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sys }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 1024, topP: 0.9 }
      })
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j, model: m }; });
    }).then(function (res) {
      if (res.ok) {
        var txt = '';
        try { txt = res.j.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join(''); } catch (e) { }
        if (!txt) throw { code: 'empty', model: m };
        return { text: txt, model: m };
      }
      var msg = ((res.j && res.j.error && res.j.error.message) || '').toLowerCase();
      if (isModelIssue(res.status, msg)) return attempt();
      throw {
        code: (res.status === 400 || res.status === 403) ? 'auth' : (res.status === 429 ? 'quota' : 'http'),
        status: res.status, model: m
      };
    }, function () { throw { code: 'net', model: m }; });
  }
  return attempt();
}
function askAI(q) {
  q = (q || '').trim(); if (!q || AI.busy) return;
  if (!aiKey()) { AI.error = 'محتاج مفتاح Gemini الأول. من الإعدادات ← المساعد الذكي.'; render(); return; }
  AI.error = ''; AI.busy = true;
  S.assistant.messages.push({ role: 'user', text: q, at: Date.now() });
  save(); render();
  aiRetrieve(q, function (arts, notes) {
    var ctx = arts.map(function (a, i) {
      return '[' + (i + 1) + '] ' + a.law.name + ' — ' + artLabel(a.art, {}) + ':\n' + a.text;
    }).join('\n\n');
    if (notes.length) ctx += '\n\n[ملاحظات الطالب]\n' + notes.map(function (x) { return '• ' + x.n.title + ': ' + (x.n.body || '').slice(0, 600); }).join('\n');
    var sys = 'أنت مساعد دراسي في تطبيق «العقل القانوني» لطلاب الشريعة والقانون في مصر. ' +
      'قواعد ملزمة: (١) لا تختلق نصًا قانونيًا ولا رقم مادة ولا اسم مرجع ولا رقم صفحة. (٢) استخدم فقط ما في «السياق» المرفق، وإذا لم يكن فيه ما يجيب السؤال فقل بوضوح: «المعلومة مش موجودة في المصادر المتاحة عندي» واقترح ما يبحث عنه الطالب. ' +
      '(٣) افصل بوضوح بين النص القانوني (واذكر اسم القانون ورقم المادة بين قوسين) وبين التفسير أو الشرح. (٤) أشر إلى المصادر بأرقامها [١] [٢] كما وردت في السياق. ' +
      '(٥) اكتب بالعربية الفصحى المبسطة، وبنية قصيرة: الخلاصة، ثم النص، ثم الشرح. (٦) نبّه أن النص النهائي يُراجع على الجريدة الرسمية عند الاستشهاد، وأن سريان التشريع غير متحقق.';
    var prompt = 'السياق المتاح من مكتبة التطبيق وملاحظات الطالب:\n\n' + (ctx || '(لا يوجد سياق مطابق)') + '\n\nسؤال الطالب: ' + q;
    if (!navigator.onLine) {
      AI.busy = false;
      AI.error = 'مفيش اتصال بالإنترنت. المساعد محتاج نت، وباقي التطبيق شغال عادي.';
      render(); return;
    }
    aiGenerate(prompt, sys).then(function (res) {
      AI.busy = false;
      S.assistant.messages.push({
        role: 'assistant', text: res.text, at: Date.now(), model: res.model,
        sources: arts.map(function (a) { return { sec: a.sec, i: a.i, ai: a.ai, label: artLabel(a.art, {}) + ' · ' + a.law.name.slice(0, 40) }; })
      });
      save(); render();
    }).catch(function (e) {
      AI.busy = false;
      if (e.code === 'auth') AI.error = 'المفتاح غير صالح أو مش مفعّل. راجع المفتاح في الإعدادات.';
      else if (e.code === 'quota') AI.error = 'تجاوزت حد الاستخدام المجاني دلوقتي. جرّب بعد شوية.';
      else if (e.code === 'net') AI.error = 'تعذّر الوصول للخدمة. اتأكد من الاتصال بالإنترنت وجرّب تاني.';
      else if (e.code === 'nomodel') AI.error = 'مفيش موديل متاح بالاسم ده. جرّب اسم تاني في الإعدادات، أو سيب الخانة فاضية.';
      else if (e.code === 'empty') AI.error = 'النموذج رجّع رد فاضي. جرّب تصيغ السؤال تاني.';
      else AI.error = 'المساعد رجّع خطأ (' + (e.status || '') + '). جرّب تاني.';
      render();
    });
  });
}

/* ------------------------------------------------------------
   13. settings / phase 2 / onboarding
------------------------------------------------------------ */
function viewSettings() {
  var key = aiKey();
  var h = '<div class="pagehead"><div class="grow"><div class="h1">الإعدادات</div><div class="sub">بياناتك بتتخزن على جهازك. الملفات اللي تبعتها للمساعد أو للتفريغ بتروح لجوجل وقت الاستخدام بس.</div></div></div>';
  h += '<div class="card pad mb12"><div class="h3 mb8">المظهر</div><div class="seg" data-seg="theme">' +
    '<button class="' + (S.theme === 'light' ? 'on' : '') + '" data-act="theme-set" data-v="light">نهاري</button>' +
    '<button class="' + (S.theme === 'dark' ? 'on' : '') + '" data-act="theme-set" data-v="dark">ليلي</button></div>' +
    '<div class="h3 mb8 mt16">حجم الخط</div><div class="seg">' +
    [['small', 'صغير'], ['normal', 'عادي'], ['large', 'كبير']].map(function (x) {
      return '<button class="' + (fontName() === x[0] ? 'on' : '') + '" data-act="font-set" data-v="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div></div>';

  h += '<div class="card pad mb12"><div class="row between mb8"><div class="h3">المساعد الذكي</div><span class="badge ' + (key ? 'ok' : 'warn') + '">' + (key ? 'مفتاح محفوظ' : 'بدون مفتاح') + '</span></div>' +
    '<div class="field"><label for="gk">مفتاح Gemini API</label>' +
    '<input class="input" id="gk" dir="ltr" style="text-align:left" type="password" placeholder="AIza…" value="' + esc(key) + '" autocomplete="off" spellcheck="false">' +
    '<span class="hint">المفتاح بيتخزن على جهازك وبيتبعت لجوجل وقت السؤال بس. تجيبه مجانًا من <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:underline">Google AI Studio</a>.</span></div>' +
    '<div class="field"><label for="gm">الموديل (اختياري)</label>' +
    '<input class="input" id="gm" dir="ltr" style="text-align:left" placeholder="gemini-3.8-flash" value="' + esc((S.settings && S.settings.geminiModel) || '') + '" autocomplete="off" spellcheck="false">' +
    '<span class="hint">سيبها فاضية للافتراضي. لو الموديل مش متاح، التطبيق بيجرّب اللي بعده تلقائيًا: ' + AI_MODELS.map(esc).join(' ← ') + '.</span></div>' +
    '<div class="row g8"><button class="btn sm primary grow" data-act="key-save">حفظ</button>' +
    (key ? '<button class="btn sm danger" data-act="key-del">مسح المفتاح</button>' : '') + '</div>' +
    '<div class="tiny mt8">التطبيق كله شغال من غير مفتاح ومن غير نت؛ المساعد بس هو اللي بيحتاجه. الموديلات الافتراضية ليها استخدام مجاني بحدود — شوف حدود مشروعك في AI Studio.</div></div>';
  h += '<div class="card pad mb12"><div class="h3 mb8">البيانات</div>' +
    '<div class="row g8 wrap"><button class="btn sm grow" data-act="data-export">' + icon('download') + 'تصدير نسخة JSON</button>' +
    '<button class="btn sm grow" data-act="data-import">' + icon('upload') + 'استيراد نسخة</button></div>' +
    '<div class="tiny mt8">التصدير بيشمل المواد والمجلدات والملاحظات والاختبارات والمخطط والإعدادات. الملفات المرفوعة نفسها بتفضل على الجهاز.</div>' +
    '<button class="btn sm danger block mt12" data-act="data-clear">' + icon('trash') + 'مسح كل البيانات</button></div>';

  h += '<div class="card pad mb12"><div class="h3 mb8">التخزين</div>' +
    '<div class="row between tiny"><span>قاعدة البيانات المحلية</span><span>' + (DB_OK ? 'IndexedDB · متاحة' : 'localStorage فقط') + '</span></div>' +
    '<div class="row between tiny mt4"><span>الملفات المرفوعة</span><span id="usage">—</span></div>' +
    '<div class="row between tiny mt4"><span>المكتبة القانونية</span><span>' + toAr(LAW_INDEX.length + TR_INDEX.length) + ' مستند · ' + toAr(LAW_INDEX.reduce(function (a, l) { return a + (l.articles || 0); }, 0) + TR_INDEX.reduce(function (a, l) { return a + (l.articles || 0); }, 0)) + ' مادة</span></div></div>';

  h += '<div class="card pad"><div class="h3 mb8">عن التطبيق</div><div class="tiny" style="line-height:1.9">' +
    'THE LEGAL MIND — الجامعة القانونية الذكية · نسخة ١٫٠ (المرحلة الأولى)<br>' +
    'يعمل أوفلاين بالكامل: HTML/CSS/JS بدون أي مكتبة خارجية. التخزين IndexedDB مع بديل localStorage.<br>' +
    'نصوص القوانين من مصادرها المذكورة داخل كل قانون — راجع الجريدة الرسمية قبل الاستشهاد.<br>' +
    'المساعد الذكي هو الجزء الوحيد اللي بيحتاج إنترنت ومفتاح.</div></div>';
  return { html: h, bar: bar({ back: true, title: 'الإعدادات' }), title: 'الإعدادات' };
}
function fontName() {
  var f = S.fontSize || 15;
  return f <= 14 ? 'small' : (f >= 17 ? 'large' : 'normal');
}
function viewPhase2() {
  var items = [
    ['clock', 'مركز التفريغ والتحليل', 'تحويل المحاضرات الصوتية والفيديو إلى نص، و OCR للكتب والصور، وتلخيص واستخراج نقاط. محتاج خدمة تفريغ ودفع استخدام.'],
    ['users', 'المجموعات الدراسية والسكرتير', 'مجموعات، مشاركة ملفات، مهام جماعية، وتلخيص المناقشات. محتاج سيرفر ومزامنة.'],
    ['shield', 'حساب ولي الأمر', 'لوحة متابعة وتقارير أسبوعية. محتاج حساب منفصل وصلاحيات.'],
    ['phone', 'المزامنة والهاتف', 'مزامنة بين الأجهزة، تكامل واتساب/تيليجرام/التقويم، وضع التركيز. محتاج سيرفر وصلاحيات النظام.'],
    ['grid', 'النسخ الأصلية للمنصات', 'تطبيقات Android و iOS و Windows أصلية (Flutter) بدل الويب.'],
    ['sparkle', 'توسعات المساعد', 'بحث دلالي (embeddings) وفهرس متجهات داخل التطبيق.']
  ];
  var h = '<div class="pagehead"><div class="grow"><div class="h1">المرحلة التانية</div><div class="sub">اللي مش داخل النسخة دي، وليه.</div></div></div>';
  h += '<div class="notice mb16">' + icon('info') + '<div>النسخة الحالية (المرحلة الأولى) كاملة الوظائف في: الحساب، الفرق والمواد والمجلدات والملفات، المكتبة القانونية، الملاحظات، الاختبارات، المخطط، والمساعد بمفتاحك. اللي تحت محتاج سيرفر أو خدمات مدفوعة، ومسجل هنا بشفافية بدل أزرار شكلية.</div></div>';
  items.forEach(function (x) {
    h += '<div class="card pad mb12"><div class="row g10"><div class="ic solid">' + icon(x[0]) + '</div><div class="grow"><b style="font-size:13.8px;display:block">' + x[1] + '</b><div class="tiny mt4" style="line-height:1.75">' + x[2] + '</div></div></div></div>';
  });
  return { html: h, bar: bar({ back: true, title: 'المرحلة التانية' }), title: 'المرحلة التانية' };
}
function viewOnboard() {
  var h = '<div class="onboard"><div class="logo">' + icon('scale') + '</div>' +
    '<div class="eyebrow">THE LEGAL MIND</div>' +
    '<h1 class="mt8">الجامعة القانونية الذكية</h1>' +
    '<p class="lead">جامعتك ومكتبتك القانونية ودفترك واختباراتك في تطبيق واحد، شغال على جهازك من غير إنترنت.</p>' +
    '<div class="card pad mt24"><div class="field"><label for="obName">اسمك</label><input class="input" id="obName" placeholder="مثال: عمرو جمال" autocomplete="name" data-focus></div>' +
    '<div class="field"><label for="obCollege">الكلية</label><input class="input" id="obCollege" value="كلية الشريعة والقانون" ></div>' +
    '<div class="field"><label for="obYear">الفرقة</label><select class="select" id="obYear">' +
    S.years.map(function (y) { return '<option value="' + y.id + '">' + esc(y.name) + '</option>'; }).join('') + '</select></div>' +
    '<button class="btn primary block" data-act="onboard-done">ابدأ</button>' +
    '<div class="tiny center mt12">مفيش حساب ولا إيميل. بياناتك بتتخزن على جهازك بس، وتقدر تصدّرها في أي وقت.</div></div></div>';
  return { html: h, bar: '', title: 'البداية' };
}

/* ------------------------------------------------------------
   14. files (IndexedDB blobs)
------------------------------------------------------------ */
var MEMFILES = {};
function subjectRoot(s) {
  if (!s.folders) s.folders = [];
  if (!s.rootFiles) s.rootFiles = [];
  return { id: 'root', name: s.name, children: s.folders, files: s.rootFiles };
}
function saveBlob(id, file) {
  if (DB_OK) return idbPut('files', id, { id: id, name: file.name, type: file.type, size: file.size, blob: file }).catch(function () { MEMFILES[id] = file; });
  MEMFILES[id] = file;
  return Promise.resolve();
}
function getBlob(id) {
  if (MEMFILES[id]) return Promise.resolve(MEMFILES[id]);
  if (!DB_OK) return Promise.reject(new Error('الملف غير متاح'));
  return idbGet('files', id).then(function (r) {
    if (!r) throw new Error('الملف غير متاح');
    return r;
  });
}
function addFiles(fileList, folderId, subjectId) {
  var sr = subjectById(subjectId); if (!sr) return;
  var root = subjectRoot(sr.subject);
  var node = folderId === 'root' ? root : findFolder(root, folderId);
  if (!node) { toast('المجلد غير موجود'); return; }
  var arr = Array.prototype.slice.call(fileList || []);
  if (!arr.length) return;
  var chain = Promise.resolve();
  arr.forEach(function (f) {
    var id = uid('file');
    chain = chain.then(function () {
      return saveBlob(id, f).then(function () {
        node.files.push({ id: id, name: f.name, type: f.type, size: f.size, addedAt: new Date().toISOString() });
      });
    });
  });
  chain.then(function () {
    save();
    toast('تم رفع ' + toAr(arr.length) + ' ملف');
    render();
  });
}
function openPreview(id) {
  getBlob(id).then(function (rec) {
    var blob = rec.blob || rec, name = rec.name || 'ملف', type = rec.type || '';
    var url = URL.createObjectURL(blob);
    var body = '';
    if (type.indexOf('image') >= 0 || /\.(png|jpe?g|gif|webp|bmp)$/i.test(name)) body = '<img class="preview-img" src="' + url + '" alt="' + esc(name) + '">';
    else if (type.indexOf('pdf') >= 0 || /\.pdf$/i.test(name)) body = '<iframe class="preview-frame" src="' + url + '" title="' + esc(name) + '"></iframe><div class="tiny mt8">لو المعاينة مش ظاهرة (بعض متصفحات الموبايل)، افتح الملف في نافذة جديدة.</div>';
    else if (type.indexOf('text') >= 0 || /\.(txt|md|csv|json)$/i.test(name)) {
      blob.text().then(function (t) { var el = $('#pvText'); if (el) el.textContent = t.slice(0, 20000); });
      body = '<pre id="pvText" style="white-space:pre-wrap;font-size:12.5px;max-height:55vh;overflow:auto;background:var(--surface-2);padding:12px;border-radius:10px">…</pre>';
    } else body = '<div class="empty"><b>معاينة النوع ده مش مدعومة</b><p>تقدر تنزّله وتفتحه من جهازك.</p></div>';
    openSheet('<h3>' + esc(name) + '</h3><div class="tiny mb12">' + bytes(blob.size) + ' · ' + esc(type || 'ملف') + '</div>' + body +
      '<div class="row g8 mt12"><a class="btn sm grow" href="' + url + '" download="' + esc(name) + '">' + icon('download') + 'تنزيل</a>' +
      '<button class="btn sm ghost" data-act="close-modal">إغلاق</button></div>');
  }).catch(function (e) { toast(e.message || 'تعذّر فتح الملف'); });
}

/* ------------------------------------------------------------
   15. router
------------------------------------------------------------ */
function parseHash() {
  var h = (location.hash || '#/').replace(/^#/, '');
  var q = {}, qi = h.indexOf('?');
  if (qi >= 0) {
    h.slice(qi + 1).split('&').forEach(function (kv) {
      var p = kv.split('=');
      if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
    });
    h = h.slice(0, qi);
  }
  return { parts: h.split('/').filter(Boolean), q: q };
}
function applyTheme() {
  document.documentElement.setAttribute('data-theme', S.theme === 'dark' ? 'dark' : 'light');
  var m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', S.theme === 'dark' ? '#0A1218' : '#0E2A3C');
}
function applyFont() {
  document.body.style.fontSize = (S.fontSize || 15) + 'px';
}
function render() {
  if (!S) return;
  if (!S.profile) {
    var ob = viewOnboard();
    $('#view').innerHTML = ob.html;
    $('#appbar').innerHTML = ''; $('#appbar').className = 'appbar';
    $('#sidebar').innerHTML = ''; $('#tabbar').innerHTML = '';
    document.title = 'THE LEGAL MIND — البداية';
    return;
  }
  var r = parseHash(), p = r.parts, out;
  switch (p[0]) {
    case undefined: out = viewHome(); break;
    case 'years': out = viewYears(); break;
    case 'year': out = viewYear(p[1]); break;
    case 'subject': out = viewSubject(p[1], r.q); break;
    case 'library': out = viewLibrary(r.q); break;
    case 'law': out = viewLaw(p[1], +p[2]); break;
    case 'article': out = viewArticle(p[1], +p[2], +p[3]); break;
    case 'search': out = viewSearch(r.q); break;
    case 'country': out = p[2] === 'law' ? (p[4] != null ? viewCountryArticle(p[1], +p[3], +p[4]) : viewCountryLaw(p[1], +p[3])) : viewCountry(p[1]); break;
    case 'notes': out = viewNotes(); break;
    case 'note': out = viewNote(p[1]); break;
    case 'exams': out = viewExams(); break;
    case 'exam': out = viewExamRun(p[1]); break;
    case 'exam-edit': out = viewExamEdit(p[1]); break;
    case 'exam-result': out = viewExamResult(p[1], p[2]); break;
    case 'plan': out = viewPlan(); break;
    case 'assistant': out = viewAssistant(); break;
    case 'transcribe': out = viewTranscribe(); break;
    case 'settings': out = viewSettings(); break;
    case 'phase2': out = viewPhase2(); break;
    default: out = viewHome();
  }
  $('#view').innerHTML = out.html;
  $('#appbar').innerHTML = out.bar || bar({});
  $('#appbar').className = 'appbar';
  renderSidebar('/' + (p[0] || ''));
  renderTabbar('/' + (p[0] || ''));
  document.title = (out.title ? out.title + ' — ' : '') + 'THE LEGAL MIND';
  if (out.after) out.after();
  window.scrollTo(0, 0);
  var u = $('#usage');
  if (u && DB_OK) {
    try {
      if (navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then(function (e) { u.textContent = bytes(e.usage || 0); });
      }
    } catch (e) { }
  }
}


/* ------------------------------------------------------------
   15b. countries (نصوص الدول)
------------------------------------------------------------ */
var coCache = {}, coPend = {};
window.__CO_CHUNK = function (code, obj) {
  coCache[code] = obj.laws || [];
  if (coPend[code]) { coPend[code](coCache[code]); delete coPend[code]; }
};
function loadCo(code) {
  if (coCache[code]) return Promise.resolve(coCache[code]);
  return new Promise(function (res, rej) {
    coPend[code] = res;
    var sc = document.createElement('script');
    sc.src = 'data/co-' + code + '.js';
    sc.onerror = function () { delete coPend[code]; rej(new Error('تعذّر تحميل نصوص هذه الدولة')); };
    document.head.appendChild(sc);
  });
}
function countryByCode(code) {
  return (window.COUNTRY_INDEX || []).filter(function (x) { return x.code === code; })[0] || null;
}
function coLabel(a, law) {
  var t = (law && law.article_label) || 'Article {n}';
  var n = a && a.number != null ? a.number : '';
  return t.replace('{n}', n);
}
function viewCountry(code) {
  var c = countryByCode(code);
  if (!c) return { html: '<div class="empty"><b>الدولة غير موجودة</b></div>', bar: bar({ back: true, title: 'دولة' }) };
  var laws = c.laws || [];
  var h = '<div class="pagehead"><div class="grow"><div class="eyebrow">' + esc(c.code) + ' · ' + esc(c.name_en || '') + '</div>' +
    '<div class="h1">' + esc(c.name_ar) + '</div>' +
    '<div class="sub">' + toAr(laws.length) + ' قانون · ' + toAr(c.articles || 0) + ' مادة</div></div></div>';
  h += '<div class="list card">';
  laws.forEach(function (l, li) {
    h += '<button class="lawrow" data-act="go" data-href="#/country/' + code + '/law/' + li + '"><div class="num">' + toAr(li + 1) + '</div>' +
      '<div class="grow"><b>' + esc(l.name || '') + '</b><div class="m"><span>' + esc(String(l.year || '')) + '</span>' +
      (l.articles_count ? '<span>· ' + toAr(l.articles_count) + ' مادة</span>' : '') +
      '<span class="badge">' + esc(l.direction === 'ltr' ? 'النص الأصلي' : 'مترجم') + '</span></div></div>' + icon('fwd') + '</button>';
  });
  h += '</div>';
  h += '<div class="srcbox mt12"><b>المصدر:</b> ' + (c.portal_url ? '<a href="' + esc(c.portal_url) + '" target="_blank" rel="noopener">' + esc(c.portal_name || c.portal_url) + '</a>' : 'غير محدد') +
    '<br><b>ملاحظات:</b> ' + esc(c.notes || '—') +
    '<br><span class="tiny">' + FOOT_STATUS + ' النصوص كما وردت في مصادرها.</span></div>';
  return { html: h, bar: bar({ back: true, title: c.name_ar, sub: 'نصوص الدول' }), title: c.name_ar };
}
function viewCountryLaw(code, li) {
  var c = countryByCode(code);
  return {
    html: '<div class="empty"><div class="ic">' + icon('book') + '</div><b>جارٍ تحميل نصوص الدولة…</b></div>',
    bar: bar({ back: true, title: c ? c.name_ar : 'قانون' }), title: 'قانون',
    after: function () {
      loadCo(code).then(function (laws) {
        var l = laws[li];
        if (!l) { $('#view').innerHTML = '<div class="empty"><b>القانون غير موجود</b></div>'; return; }
        var h = '<div class="pagehead"><div class="grow"><div class="eyebrow">' + esc(c ? c.name_ar : '') + '</div>' +
          '<div class="h1" style="font-size:21px">' + esc(l.name || '') + '</div>' +
          (l.name_en ? '<div class="tiny" dir="ltr" style="text-align:start">' + esc(l.name_en) + '</div>' : '') +
          '<div class="row g6 wrap mt8"><span class="badge">' + toAr(l.articles_count || (l.articles || []).length) + ' مادة</span>' +
          (l.year ? '<span class="badge">' + toAr(l.year) + '</span>' : '') + '<span class="badge">' + esc(l.direction === 'ltr' ? 'النص الأصلي' : 'ترجمة') + '</span></div></div></div>';
        h += '<div class="srcbox mb12"><b>المصدر:</b> ' + (l.source_url ? '<a href="' + esc(l.source_url) + '" target="_blank" rel="noopener">' + esc(l.source_url.replace(/^https?:\/\//, '')) + '</a>' : 'غير محدد') +
          '<br><b>آخر تعديل:</b> ' + esc(l.last_amendment || '—') + '<br><span class="tiny">' + FOOT_STATUS + '</span></div>';
        h += '<div class="sec-h"><h2>المواد</h2><span class="tiny">' + toAr((l.articles || []).length) + '</span></div>';
        h += '<div class="card"><div class="list">';
        (l.articles || []).slice(0, 80).forEach(function (a, ai) {
          h += '<button class="artrow" data-act="go" data-href="#/country/' + code + '/law/' + li + '/' + ai + '">' +
            '<span class="lb">' + esc(coLabel(a, l)) + '</span>' +
            '<span class="tx"' + (l.direction === 'ltr' ? ' dir="ltr" style="text-align:left"' : '') + '>' +
            (a.heading ? '<span class="tiny" style="display:block;margin-bottom:2px">' + esc(a.heading) + '</span>' : '') +
            esc((a.text || '').length > 150 ? (a.text || '').slice(0, 150) + '…' : (a.text || '')) + '</span></button>';
        });
        h += '</div></div>';
        if ((l.articles || []).length > 80) h += '<div class="tiny mt8">معروض أول ٨٠ مادة من ' + toAr((l.articles || []).length) + '.</div>';
        $('#view').innerHTML = h;
        $('#appbar').innerHTML = bar({ back: true, title: (l.name || '').slice(0, 28), sub: c ? c.name_ar : '' });
      }).catch(function (e) {
        $('#view').innerHTML = '<div class="empty"><b>تعذّر تحميل النصوص</b><p>' + esc(e.message) + '</p></div>';
      });
    }
  };
}
function viewCountryArticle(code, li, ai) {
  return {
    html: '<div class="empty"><b>جارٍ تحميل المادة…</b></div>',
    bar: bar({ back: true, title: 'مادة' }), title: 'مادة',
    after: function () {
      loadCo(code).then(function (laws) {
        var l = laws[li], c = countryByCode(code);
        var a = l && (l.articles || [])[ai];
        if (!a) { $('#view').innerHTML = '<div class="empty"><b>المادة غير موجودة</b></div>'; return; }
        var ltr = l.direction === 'ltr';
        var h = '<div class="pagehead"><div class="grow"><div class="eyebrow">' + esc(l.name || '') + '</div>' +
          '<div class="h1">' + esc(coLabel(a, l)) + '</div>' +
          (a.heading ? '<div class="tiny">' + esc(a.heading) + '</div>' : '') + '</div></div>';
        h += '<div class="article-text"' + (ltr ? ' dir="ltr" style="text-align:left;font-family:var(--sans);font-size:16px;line-height:1.9"' : '') + '>' +
          esc(a.text || '').split(/\n+/).map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>';
        h += '<div class="srcbox mt12"><b>المصدر:</b> ' + (l.source_url ? '<a href="' + esc(l.source_url) + '" target="_blank" rel="noopener">' + esc(l.source_url.replace(/^https?:\/\//, '')) + '</a>' : 'غير محدد') +
          '<br><b>الدولة:</b> ' + esc(c ? c.name_ar : code) + ' · <b>آخر تعديل:</b> ' + esc(l.last_amendment || '—') +
          '<br><span class="tiny">حالة النص: ' + FOOT_STATUS + '</span></div>';
        h += '<div class="row g8 mt12">' +
          (ai > 0 ? '<button class="btn sm ghost grow" data-act="go" data-href="#/country/' + code + '/law/' + li + '/' + (ai - 1) + '">' + icon('back') + 'السابقة</button>' : '') +
          (ai < (l.articles || []).length - 1 ? '<button class="btn sm ghost grow" data-act="go" data-href="#/country/' + code + '/law/' + li + '/' + (ai + 1) + '">التالية' + icon('fwd') + '</button>' : '') + '</div>';
        $('#view').innerHTML = h;
        $('#appbar').innerHTML = bar({ back: true, title: coLabel(a, l), sub: (l.name || '').slice(0, 32) });
      }).catch(function (e) {
        $('#view').innerHTML = '<div class="empty"><b>تعذّر تحميل المادة</b><p>' + esc(e.message) + '</p></div>';
      });
    }
  };
}


/* ------------------------------------------------------------
   15c. transcription + OCR (Gemini)
------------------------------------------------------------ */
var TR = { busy: false, error: '', text: '', name: '', file: null, subject: '', model: '' };
function aiGenerateWith(parts, sys) {
  var models = aiModelList(), i = 0;
  function attempt() {
    if (i >= models.length) return Promise.reject({ code: 'nomodel' });
    var m = models[i++];
    return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent?key=' + encodeURIComponent(aiKey()), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sys }] },
        contents: [{ role: 'user', parts: parts }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 4096 }
      })
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j, model: m }; });
    }).then(function (res) {
      if (res.ok) {
        var txt = '';
        try { txt = res.j.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join(''); } catch (e) { }
        if (!txt) throw { code: 'empty', model: m };
        return { text: txt, model: m };
      }
      var msg = ((res.j && res.j.error && res.j.error.message) || '').toLowerCase();
      if (isModelIssue(res.status, msg)) return attempt();
      throw { code: (res.status === 400 || res.status === 403) ? 'auth' : (res.status === 429 ? 'quota' : 'http'), status: res.status };
    }, function () { throw { code: 'net', model: m }; });
  }
  return attempt();
}
function viewTranscribe() {
  var subs = allSubjects();
  var h = '<div class="pagehead"><div class="grow"><div class="h1">مركز التفريغ</div>' +
    '<div class="sub">صوت أو فيديو أو صورة أو PDF ← نص منظم، يتخزن في المادة.</div></div></div>';
  if (!aiKey()) {
    h += '<div class="notice mb12">' + icon('info') + '<div><b>محتاج مفتاح Gemini.</b> نفس المفتاح بتاع المساعد. <button class="btn xs primary" data-act="go" data-href="#/settings">الإعدادات</button></div></div>';
  }
  if (TR.error) h += '<div class="notice mb12" style="background:var(--danger-soft)">' + icon('info') + '<div>' + esc(TR.error) + '</div></div>';
  h += '<div class="card pad mb12"><div class="field"><label for="trSub">المادة</label><select class="select" id="trSub">' +
    subs.map(function (x) { return '<option value="' + x.subject.id + '"' + (TR.subject === x.subject.id ? ' selected' : '') + '>' + esc(x.subject.name) + '</option>'; }).join('') +
    '</select></div>';
  h += '<div class="drop" id="trDrop"><b>' + (TR.file ? esc(TR.file.name) : 'اختر ملفًا أو اسحبه هنا') + '</b>' +
    '<span>' + (TR.file ? bytes(TR.file.size) + ' · ' + esc(TR.file.type || 'ملف') : 'صوت، فيديو، صورة، أو PDF — حتى ٢٠ م.ب للطلب الواحد') + '</span></div>';
  h += '<div class="notice mt12" style="background:var(--warn-soft)">' + icon('info') + '<div>الملف بيتبعت لجوجل وقت التفريغ. على الخطة المجانية جوجل ممكن تستخدم المحتوى لتحسين خدماتها — متبعتش ملفات سرية أو فيها بيانات شخصية.</div></div>';
  h += '<div class="row g8 mt12"><button class="btn sm grow" data-act="tr-pick">' + icon('upload') + 'اختيار ملف</button>' +
    '<button class="btn sm primary grow" data-act="tr-run"' + (TR.busy || !TR.file ? ' disabled' : '') + '>' + icon('sparkle') + (TR.busy ? 'جارٍ التفريغ…' : 'تفريغ') + '</button></div>';
  h += '<div class="tiny mt8">الملف بيتبعت لجوجل وقت التفريغ بس، وبيرجع نص من غير أي إضافات. الملف نفسه مش بيتخزن في أي مكان تاني.</div></div>';
  if (TR.text) {
    h += '<div class="sec-h"><h2>النص المستخرج</h2><span class="tiny">' + (TR.model ? esc(TR.model) : 'قابل للتعديل') + '</span></div>';
    h += '<textarea class="textarea" id="trText" style="min-height:40vh;font-size:14.5px">' + esc(TR.text) + '</textarea>';
    h += '<div class="row g8 mt12"><button class="btn sm primary grow" data-act="tr-save">' + icon('notebook') + 'حفظ كملاحظة في المادة</button>' +
      '<button class="btn sm" data-act="tr-copy">' + icon('copy') + 'نسخ</button></div>';
  }
  return { html: h, bar: bar({ back: true, title: 'مركز التفريغ', sub: 'Gemini · مفتاحك' }), title: 'التفريغ' };
}
function trRun() {
  if (!aiKey()) { TR.error = 'محتاج مفتاح Gemini الأول من الإعدادات.'; render(); return; }
  if (!TR.file) { TR.error = 'اختر ملفًا الأول.'; render(); return; }
  if (!navigator.onLine) { TR.error = 'مفيش اتصال بالإنترنت. التفريغ محتاج نت.'; render(); return; }
  if (TR.file.size > 20 * 1024 * 1024) { TR.error = 'الملف أكبر من ٢٠ م.ب. قسّمه أو اضغطه الأول.'; render(); return; }
  var sub = $('#trSub'); if (sub) TR.subject = sub.value;
  TR.busy = true; TR.error = ''; TR.text = ''; render();
  var fr = new FileReader();
  fr.onload = function () {
    var b64 = String(fr.result).split(',')[1] || '';
    var mime = TR.file.type || 'application/octet-stream';
    var sys = 'أنت أداة تفريغ واستخراج نصوص. القواعد: (١) لا تضف أي معلومة غير موجودة في الملف ولا تشرح ولا تلخص. (٢) حافظ على ترتيب المحتوى وعناوينه. (٣) لو الملف صوت أو فيديو اكتب النص المنطوق بالعربية الفصحى مع الحفاظ على المصطلحات القانونية كما قيلت، وضع [غير مسموع] عند الغموض. (٤) لو صورة أو PDF استخرج النص كما هو مع الحفاظ على أرقام المواد والعناوين. (٥) لا تخترع أرقام مواد أو مراجع.';
    aiGenerateWith([
      { inlineData: { mimeType: mime, data: b64 } },
      { text: 'فرّغ/استخرج محتوى هذا الملف. ابدأ بسطر «نوع المصدر:» ثم النص.' }
    ], sys).then(function (res) {
      TR.busy = false; TR.text = res.text; TR.model = res.model; render();
    }).catch(function (e) {
      TR.busy = false;
      if (e.code === 'auth') TR.error = 'المفتاح غير صالح أو مش مفعّل.';
      else if (e.code === 'quota') TR.error = 'تجاوزت حد الاستخدام المجاني دلوقتي.';
      else if (e.code === 'net') TR.error = 'تعذّر الاتصال بالخدمة.';
      else if (e.code === 'nomodel') TR.error = 'مفيش موديل متاح. راجع اسم الموديل في الإعدادات.';
      else TR.error = 'التفريغ فشل (' + (e.status || '') + '). جرّب ملف أصغر.';
      render();
    });
  };
  fr.onerror = function () { TR.busy = false; TR.error = 'تعذّر قراءة الملف من الجهاز.'; render(); };
  fr.readAsDataURL(TR.file);
}

/* ------------------------------------------------------------
   16. actions
------------------------------------------------------------ */
function attr(el, k) { return el.getAttribute('data-' + k) || ''; }
function onClick(e) {
  var t = e.target.closest ? e.target.closest('[data-act]') : null;
  if (!t) return;
  var act = attr(t, 'act'), id = attr(t, 'id'), sub = attr(t, 'sub');
  var m = $('#modal-root');
  switch (act) {
    case 'go': go(attr(t, 'href')); break;
    case 'back': if (history.length > 1) history.back(); else go('#/'); break;
    case 'close-modal': closeModal(); break;
    case 'form-ok': if (m._onOk) m._onOk(); break;
    case 'confirm-ok': if (m._onOk) m._onOk(); break;
    case 'theme':
      S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); render(); break;
    case 'theme-set': S.theme = attr(t, 'v'); save(); applyTheme(); render(); break;
    case 'font-set':
      S.fontSize = attr(t, 'v') === 'small' ? 14 : (attr(t, 'v') === 'large' ? 17 : 15);
      save(); applyFont(); render(); break;
    case 'more':
      openSheet('<h3>المزيد</h3><div class="list mt12">' +
        [['notes', 'الملاحظات', 'notebook', '#/notes'], ['exams', 'الاختبارات', 'exam', '#/exams'], ['plan', 'المخطط الدراسي', 'calendar', '#/plan'],
        ['settings', 'الإعدادات', 'settings', '#/settings'], ['phase2', 'المرحلة التانية', 'clock', '#/phase2']].map(function (x) {
          return '<button class="item" data-act="go" data-href="' + x[3] + '"><div class="ic">' + icon(x[2]) + '</div><div class="grow"><b>' + x[1] + '</b></div>' + icon('fwd') + '</button>';
        }).join('') + '</div>');
      break;
    case 'onboard-done': {
      var nm = ($('#obName') || {}).value || '';
      if (!nm.trim()) { toast('اكتب اسمك'); if ($('#obName')) $('#obName').focus(); break; }
      S.profile = { name: nm.trim(), college: ($('#obCollege') || {}).value || '', yearId: ($('#obYear') || {}).value || S.years[2].id, createdAt: new Date().toISOString() };
      save(); go('#/'); render(); break;
    }
    case 'edit-start': EDIT = true; render(); break;
    case 'edit-done': EDIT = false; render(); break;
    case 'sec-up': case 'sec-down': {
      var i = S.sections.findIndex(function (x) { return x.id === id; });
      var j = act === 'sec-up' ? i - 1 : i + 1;
      if (i >= 0 && j >= 0 && j < S.sections.length) { var tmp = S.sections[i]; S.sections[i] = S.sections[j]; S.sections[j] = tmp; save(); render(); }
      break;
    }
    case 'sec-hide': S.sections.forEach(function (x) { if (x.id === id) x.hidden = true; }); save(); render(); break;
    case 'sec-show': S.sections.forEach(function (x) { if (x.id === id) x.hidden = false; }); save(); render(); break;
    /* years */
    case 'year-add':
      openForm({ title: 'إضافة فرقة', fields: [{ k: 'name', label: 'اسم الفرقة', placeholder: 'مثال: الفرقة الخامسة', required: true }], onOk: function (v) { S.years.push({ id: uid('yr'), name: v.name, subjects: [] }); save(); render(); } });
      break;
    case 'year-edit': {
      var y = yearById(id); if (!y) break;
      openForm({ title: 'تعديل الفرقة', fields: [{ k: 'name', label: 'اسم الفرقة', value: y.name, required: true }], onOk: function (v) { y.name = v.name; save(); render(); } });
      break;
    }
    case 'year-del': {
      var yd = yearById(id); if (!yd) break;
      confirmBox('حذف ' + yd.name + '؟', 'هتتحذف المواد والمجلدات التابعة ليها من التطبيق. الملاحظات والاختبارات المرتبطة مش هتتحذف.', 'حذف', function () {
        S.years = S.years.filter(function (x) { return x.id !== id; }); save(); render();
      }, true);
      break;
    }
    /* subjects */
    case 'sub-add': {
      var yid = id;
      openForm({ title: 'إضافة مادة', fields: [{ k: 'name', label: 'اسم المادة', required: true, placeholder: 'مثال: القانون المدني — عقد البيع' }, { k: 'doctor', label: 'الأستاذ (اختياري)' }], onOk: function (v) {
        var yy = yearById(yid); if (!yy) return;
        yy.subjects.push({ id: uid('sub'), name: v.name, doctor: v.doctor, folders: [], rootFiles: [], createdAt: new Date().toISOString() });
        save(); render();
      } });
      break;
    }
    case 'sub-edit': {
      var sr = subjectById(id); if (!sr) break;
      openForm({ title: 'تعديل المادة', fields: [{ k: 'name', label: 'اسم المادة', value: sr.subject.name, required: true }, { k: 'doctor', label: 'الأستاذ', value: sr.subject.doctor || '' }], onOk: function (v) { sr.subject.name = v.name; sr.subject.doctor = v.doctor; save(); render(); } });
      break;
    }
    case 'sub-del': {
      var sd = subjectById(id); if (!sd) break;
      confirmBox('حذف ' + sd.subject.name + '؟', 'هتتحذف مجلداتها وملفاتها من قائمة المادة.', 'حذف', function () {
        sd.year.subjects = sd.year.subjects.filter(function (x) { return x.id !== id; }); save(); render();
      }, true);
      break;
    }
    case 'sub-tab': go('#/subject/' + id + '?tab=' + attr(t, 'tab')); break;
    /* folders + files */
    case 'folder-open': go('#/subject/' + sub + (id === 'root' ? '' : '?folder=' + id)); break;
    case 'folder-add': {
      var fsr = subjectById(sub); if (!fsr) break;
      var froot = subjectRoot(fsr.subject);
      var parent = attr(t, 'folder') === 'root' ? froot : findFolder(froot, attr(t, 'folder'));
      openForm({ title: 'مجلد جديد', fields: [{ k: 'name', label: 'اسم المجلد', required: true, placeholder: 'مثال: محاضرات الفصل الأول' }], onOk: function (v) {
        if (!parent.children) parent.children = [];
        parent.children.push({ id: uid('fld'), name: v.name, children: [], files: [] });
        save(); render();
      } });
      break;
    }
    case 'folder-rename': {
      var found = null, sref = null;
      S.years.forEach(function (y) { (y.subjects || []).forEach(function (s) { var r = findFolderParent(subjectRoot(s), id, null); if (r) { found = r; sref = s; } }); });
      if (!found) break;
      openForm({ title: 'تسمية المجلد', fields: [{ k: 'name', label: 'الاسم', value: found.node.name, required: true }], onOk: function (v) { found.node.name = v.name; save(); render(); } });
      break;
    }
    case 'folder-del': {
      var f2 = null;
      S.years.forEach(function (y) { (y.subjects || []).forEach(function (s) { var r = findFolderParent(subjectRoot(s), id, null); if (r) f2 = r; }); });
      if (!f2) break;
      confirmBox('حذف المجلد؟', 'هيتحذف المجلد وكل اللي جواه من قائمة المادة.', 'حذف', function () {
        if (f2.parent) f2.parent.children = f2.parent.children.filter(function (c) { return c.id !== id; });
        else { S.years.forEach(function (y) { (y.subjects || []).forEach(function (s) { s.folders = (s.folders || []).filter(function (c) { return c.id !== id; }); }); }); }
        save(); render();
      }, true);
      break;
    }
    case 'file-pick': {
      var inp = $('#fileInput');
      inp._ctx = { folder: attr(t, 'folder'), sub: attr(t, 'sub') };
      inp.value = ''; inp.click();
      break;
    }
    case 'file-open': openPreview(id); break;
    case 'file-del': {
      confirmBox('حذف الملف؟', 'هيتحذف من قائمة المادة على جهازك.', 'حذف', function () {
        S.years.forEach(function (y) {
          (y.subjects || []).forEach(function (s) {
            (s.rootFiles || []).forEach(function (f, i) { if (f.id === id) s.rootFiles.splice(i, 1); });
            (s.folders || []).forEach(function walk(fo) {
              fo.files = (fo.files || []).filter(function (f) { return f.id !== id; });
              (fo.children || []).forEach(walk);
            });
          });
        });
        if (DB_OK) idbDel('files', id).catch(function () { });
        delete MEMFILES[id];
        save(); render();
      }, true);
      break;
    }
    /* library */
    case 'lib-sec': LIB.sec = attr(t, 'sec'); LIB.cat = ''; LIB.shown = 40; go('#/library?sec=' + LIB.sec); break;
    case 'lib-cat': LIB.cat = attr(t, 'cat'); LIB.shown = 40; render(); break;
    case 'lib-more': LIB.shown += 60; render(); break;
    case 'law-read': go('#/article/' + attr(t, 'sec') + '/' + attr(t, 'i') + '/0'); break;
    case 'law-insearch': {
      var sec = attr(t, 'sec'), ii = +attr(t, 'i');
      openForm({ title: 'بحث داخل القانون', desc: 'اكتب كلمة أو رقم مادة.', fields: [{ k: 'q', label: 'كلمة البحث', required: true }], onOk: function (v) { renderArticles(sec, ii, 60, v.q); } });
      break;
    }
    case 'art-more': renderArticles(ARTS.sec, ARTS.i, ARTS.shown + 80, ARTS.q); break;
    case 'art-copy': {
      var sel = window.getSelection(); sel.removeAllRanges();
      var el = $('.article-text');
      if (el) {
        var range = document.createRange(); range.selectNodeContents(el); sel.addRange(range);
        try { document.execCommand('copy'); toast('تم نسخ النص'); } catch (e) { toast('تعذّر النسخ'); }
        sel.removeAllRanges();
      }
      break;
    }
    case 'art-fav': {
      var lbl = ($('.pagehead .h1') || {}).textContent || '';
      toggleFav(attr(t, 'sec'), +attr(t, 'i'), +attr(t, 'ai'), lbl + ' — ' + (($('.eyebrow') || {}).textContent || ''));
      render(); break;
    }
    case 'art-note': {
      var nsec = attr(t, 'sec'), ni = +attr(t, 'i'), nai = +attr(t, 'ai');
      loadDoc(nsec, ni).then(function (doc) {
        var a = doc.articles[nai], l = lawMeta(nsec, ni);
        openForm({
          title: 'ملاحظة على المادة', desc: 'هتتحفظ في دفتر الملاحظات.',
          fields: [{ k: 'title', label: 'العنوان', value: artLabel(a, doc) + ' — ' + (l ? l.name : '').slice(0, 30), required: true },
          { k: 'body', label: 'الملاحظة', type: 'textarea', value: 'المادة ' + (a.label || a.number) + ' من ' + (l ? l.name : '') + ':\n' + (a.text || '') + '\n\n', rows: 6 }],
          onOk: function (v) {
            var subj = (subjectById(S.profile.yearId) ? null : null);
            var first = allSubjects()[0];
            S.notes.push({ id: uid('note'), title: v.title, body: v.body, subjectId: first ? first.subject.id : '', yearId: first ? first.year.id : '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), source: { sec: nsec, i: ni, ai: nai } });
            save(); toast('اتحفظت في الملاحظات');
          }
        });
      });
      break;
    }
    case 'country-open': {
      var code = attr(t, 'code');
      var c = (window.COUNTRY_INDEX || []).filter(function (x) { return x.code === code; })[0];
      if (!c) break;
      openSheet('<h3>' + esc(c.name_ar) + '</h3><div class="tiny mb12">' + esc(c.name_en || '') + ' · ' + toAr((c.laws || []).length) + ' قانون</div>' +
        '<div class="list card">' + (c.laws || []).map(function (l) {
          return '<div class="item"><div class="ic sm">' + icon('book') + '</div><div class="grow"><b>' + esc(l.name || '') + '</b><span>' + esc(String(l.year || '')) + (l.articles_count ? ' · ' + toAr(l.articles_count) + ' مادة' : '') + '</span></div></div>';
        }).join('') + '</div>' +
        '<div class="notice mt12">' + icon('info') + '<div>نص الدستور/القانون الكامل مش مضمّن في النسخة دي. المصدر الرسمي: ' + (c.portal_url ? '<a href="' + esc(c.portal_url) + '" target="_blank" rel="noopener" style="color:var(--gold)">' + esc(c.portal_name || c.portal_url) + '</a>' : 'غير متاح') + '</div></div>' +
        '<button class="btn ghost block mt12" data-act="close-modal">إغلاق</button>');
      break;
    }
    case 's-run': { var qv = $('#sq'); if (qv) SEARCH.q = qv.value; SEARCH.results = null; doSearch(); break; }
    case 's-full': SEARCH.full = !SEARCH.full; SEARCH.results = null; if (SEARCH.q) doSearch(); else render(); break;
    case 's-clear': SEARCH.q = ''; SEARCH.results = null; render(); break;
    /* notes */
    case 'note-new': {
      var subs = allSubjects();
      if (!subs.length) { toast('أضف مادة الأول'); break; }
      openForm({
        title: 'ملاحظة جديدة',
        fields: [{ k: 'title', label: 'العنوان', placeholder: 'مثال: شروط صحة البيع', required: true },
        { k: 'subject', label: 'المادة', type: 'select', value: sub || (S.profile.yearId && (yearById(S.profile.yearId) || {}).subjects[0] || {}).id, options: subs.map(function (x) { return { v: x.subject.id, t: x.year.name + ' — ' + x.subject.name }; }) }],
        onOk: function (v) {
          var now = new Date().toISOString();
          var n = { id: uid('note'), title: v.title, body: '', subjectId: v.subject, createdAt: now, updatedAt: now };
          S.notes.push(n); save(); go('#/note/' + n.id);
        }
      });
      break;
    }
    case 'note-del': {
      confirmBox('حذف الملاحظة؟', 'لا يمكن الرجوع بعد الحذف.', 'حذف', function () {
        S.notes = S.notes.filter(function (n) { return n.id !== id; }); save(); go('#/notes');
      }, true);
      break;
    }
    case 'note-export': {
      var nn = noteById(id); if (!nn) break;
      var b = new Blob([nn.title + '\n\n' + nn.body], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (nn.title || 'note') + '.txt'; a.click();
      break;
    }
    case 'note-done': go('#/notes'); break;
    /* exams */
    case 'exam-add': {
      var subs2 = allSubjects();
      if (!subs2.length) { toast('أضف مادة الأول'); break; }
      openForm({
        title: 'اختبار جديد',
        fields: [{ k: 'title', label: 'عنوان الاختبار', placeholder: 'مثال: مراجعة عقد البيع', required: true },
        { k: 'subject', label: 'المادة', type: 'select', value: sub || (S.profile.yearId && (yearById(S.profile.yearId) || {}).subjects[0] || {}).id, options: subs2.map(function (x) { return { v: x.subject.id, t: x.year.name + ' — ' + x.subject.name }; }) }],
        onOk: function (v) {
          var sr2 = subjectById(v.subject);
          var e = { id: uid('exam'), title: v.title, subjectId: v.subject, yearId: sr2 ? sr2.year.id : '', questions: [], createdAt: new Date().toISOString() };
          S.exams.push(e); save(); go('#/exam-edit/' + e.id);
        }
      });
      break;
    }
    case 'exam-open': go('#/exam/' + id); break;
    case 'exam-edit': go('#/exam-edit/' + id); break;
    case 'exam-del': {
      confirmBox('حذف الاختبار؟', 'هتتحذف أسئلته ونتائجه.', 'حذف', function () {
        S.exams = S.exams.filter(function (x) { return x.id !== id; });
        S.attempts = S.attempts.filter(function (x) { return x.examId !== id; });
        save(); render();
      }, true);
      break;
    }
    case 'q-add': {
      var ex = examById(id); if (!ex) break;
      openForm({
        title: 'سؤال جديد',
        fields: [{ k: 'q', label: 'نص السؤال', type: 'textarea', rows: 3, required: true },
        { k: 'o1', label: 'الاختيار أ', required: true }, { k: 'o2', label: 'الاختيار ب', required: true },
        { k: 'o3', label: 'الاختيار ج', required: true }, { k: 'o4', label: 'الاختيار د', required: true },
        { k: 'a', label: 'الإجابة الصحيحة', type: 'select', value: '0', options: [{ v: '0', t: 'أ' }, { v: '1', t: 'ب' }, { v: '2', t: 'ج' }, { v: '3', t: 'د' }] },
        { k: 'e', label: 'شرح الإجابة (اختياري)', type: 'textarea', rows: 2 }],
        onOk: function (v) {
          ex.questions.push({ q: v.q, o: [v.o1, v.o2, v.o3, v.o4], a: +v.a, e: v.e });
          save(); render();
        }
      });
      break;
    }
    case 'q-edit': {
      var ex2 = examById(id), qi = +attr(t, 'qi'); if (!ex2 || !ex2.questions[qi]) break;
      var qq = ex2.questions[qi];
      openForm({
        title: 'تعديل السؤال',
        fields: [{ k: 'q', label: 'نص السؤال', type: 'textarea', rows: 3, value: qq.q, required: true },
        { k: 'o1', label: 'الاختيار أ', value: qq.o[0], required: true }, { k: 'o2', label: 'الاختيار ب', value: qq.o[1], required: true },
        { k: 'o3', label: 'الاختيار ج', value: qq.o[2], required: true }, { k: 'o4', label: 'الاختيار د', value: qq.o[3], required: true },
        { k: 'a', label: 'الإجابة الصحيحة', type: 'select', value: String(qq.a), options: [{ v: '0', t: 'أ' }, { v: '1', t: 'ب' }, { v: '2', t: 'ج' }, { v: '3', t: 'د' }] },
        { k: 'e', label: 'الشرح', type: 'textarea', rows: 2, value: qq.e || '' }],
        onOk: function (v) { qq.q = v.q; qq.o = [v.o1, v.o2, v.o3, v.o4]; qq.a = +v.a; qq.e = v.e; save(); render(); }
      });
      break;
    }
    case 'q-del': {
      var ex3 = examById(id), qi2 = +attr(t, 'qi'); if (!ex3) break;
      confirmBox('حذف السؤال؟', '', 'حذف', function () { ex3.questions.splice(qi2, 1); save(); render(); }, true);
      break;
    }
    case 'exam-start': RUN = { id: id, idx: 0, answers: [] }; go('#/exam/' + id); break;
    case 'exam-pick': if (RUN) { RUN.answers[RUN.idx] = +attr(t, 'oi'); render(); } break;
    case 'exam-next': {
      var exr = examById(id); if (!exr || !RUN) break;
      if (RUN.idx < exr.questions.length - 1) { RUN.idx++; render(); }
      else finishExam(id);
      break;
    }
    case 'exam-quit': RUN = null; go('#/exams'); break;
    case 'exam-result': go('#/exam-result/' + id + '/' + attr(t, 'att')); break;
    /* plan */
    case 'plan-prev': PLAN_OFF--; render(); break;
    case 'plan-next': PLAN_OFF++; render(); break;
    case 'session-add': {
      var subs3 = allSubjects();
      if (!subs3.length) { toast('أضف مادة الأول'); break; }
      openForm({
        title: 'جلسة دراسة',
        fields: [{ k: 'title', label: 'عنوان الجلسة', placeholder: 'مثال: مراجعة الفصل الأول', required: true },
        { k: 'subject', label: 'المادة', type: 'select', options: subs3.map(function (x) { return { v: x.subject.id, t: x.subject.name }; }) },
        { k: 'date', label: 'التاريخ', type: 'date', value: attr(t, 'date') || iso(new Date()), required: true },
        { k: 'from', label: 'من', type: 'time', value: '17:00', required: true },
        { k: 'to', label: 'إلى', type: 'time', value: '18:30', required: true }],
        onOk: function (v) {
          if (v.to <= v.from) { toast('وقت النهاية لازم يكون بعد البداية'); return false; }
          S.plan.sessions.push({ id: uid('ss'), title: v.title, subjectId: v.subject, date: v.date, from: v.from, to: v.to, done: false });
          save(); render();
        }
      });
      break;
    }
    case 'session-toggle': S.plan.sessions.forEach(function (s) { if (s.id === id) s.done = !s.done; }); save(); render(); break;
    case 'session-del': S.plan.sessions = S.plan.sessions.filter(function (s) { return s.id !== id; }); save(); render(); break;
    case 'task-add':
      openForm({ title: 'مهمة جديدة', fields: [{ k: 'title', label: 'المهمة', required: true, placeholder: 'مثال: حل ٢٠ سؤال' }, { k: 'due', label: 'الموعد', type: 'date', value: iso(new Date()) }], onOk: function (v) { S.plan.tasks.push({ id: uid('tk'), title: v.title, due: v.due, done: false }); save(); render(); } });
      break;
    case 'task-toggle': S.plan.tasks.forEach(function (x) { if (x.id === id) x.done = !x.done; }); save(); render(); break;
    case 'task-del': S.plan.tasks = S.plan.tasks.filter(function (x) { return x.id !== id; }); save(); render(); break;
    /* assistant */
    case 'ai-send': { var ai = $('#aiq'); askAI(ai ? ai.value : ''); if (ai) ai.value = ''; break; }
    case 'ai-ask': askAI(attr(t, 'q')); break;
    case 'tr-pick': { var ti = $('#trInput'); ti.value = ''; ti.click(); break; }
    case 'tr-run': trRun(); break;
    case 'tr-save': {
      var tt = $('#trText'); var body = tt ? tt.value : TR.text;
      var subj = TR.subject || (allSubjects()[0] || {}).subject;
      var sid = subj ? subj.id : '';
      var sr3 = subjectById(sid);
      var now = new Date().toISOString();
      S.notes.push({ id: uid('note'), title: 'تفريغ: ' + (TR.file ? TR.file.name : 'ملف'), body: body, subjectId: sid, yearId: sr3 ? sr3.year.id : '', createdAt: now, updatedAt: now });
      save(); toast('اتحفظت كملاحظة في المادة'); go('#/notes');
      break;
    }
    case 'tr-copy': {
      var tv = $('#trText'); if (tv) { tv.select(); try { document.execCommand('copy'); toast('تم النسخ'); } catch (e) { } }
      break;
    }
    case 'ai-clear': confirmBox('محادثة جديدة؟', 'هتتحذف الرسائل السابقة من الشاشة.', 'مسح', function () { S.assistant.messages = []; AI.error = ''; save(); render(); }, true); break;
    /* settings */
    case 'key-save': {
      var k = ($('#gk') || {}).value || '';
      var gm = ($('#gm') || {}).value || '';
      if (!S.settings) S.settings = {};
      S.settings.geminiKey = k.trim();
      S.settings.geminiModel = gm.trim();
      save(); AI.error = ''; toast(k.trim() ? 'تم الحفظ على جهازك' : 'تم مسح المفتاح'); render();
      break;
    }
    case 'key-del': if (S.settings) S.settings.geminiKey = ''; save(); AI.error = ''; render(); break;
    case 'data-export': exportData(); break;
    case 'data-import': { var ii2 = $('#importInput'); ii2.value = ''; ii2.click(); break; }
    case 'data-clear':
      confirmBox('مسح كل البيانات؟', 'هتتحذف المواد والملفات والملاحظات والاختبارات والمخطط. مفيش رجوع إلا لو عندك نسخة مصدّرة.', 'مسح الكل', function () {
        var key = (S.settings || {}).geminiKey || '';
        S = defaultState(); S.settings = { geminiKey: key }; S.profile = null;
        saveNow();
        if (DB_OK) { idbPut('kv', 'state', S).catch(function () { }); try { indexedDB.deleteDatabase('legalmind'); } catch (e) { } }
        try { localStorage.removeItem(LS); } catch (e) { }
        location.hash = '#/'; render();
      }, true);
      break;
  }
}
function exportData() {
  var data = { app: 'THE LEGAL MIND', version: 1, exportedAt: new Date().toISOString(), state: S };
  var b = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = 'legal-mind-backup-' + iso(new Date()) + '.json';
  a.click();
  toast('تم تصدير النسخة');
}
function importData(file) {
  var r = new FileReader();
  r.onload = function () {
    try {
      var j = JSON.parse(r.result);
      var st = j.state || j;
      if (!st || !st.years || !st.sections) throw new Error('ملف غير صالح');
      S = st; migrate(); saveNow(); applyTheme(); applyFont();
      toast('تم استيراد النسخة'); go('#/'); render();
    } catch (e) { toast('تعذّر قراءة الملف: ' + e.message); }
  };
  r.readAsText(file);
}

/* ------------------------------------------------------------
   17. init
------------------------------------------------------------ */
function migrate() {
  if (!S.sections || !S.sections.length) S.sections = defaultState().sections;
  ['transcribe'].forEach(function (sid) { if (!S.sections.some(function (x) { return x.id === sid; })) S.sections.splice(Math.min(4, S.sections.length), 0, { id: sid, hidden: false }); });
  if (!S.settings) S.settings = { geminiKey: '' };
  if (!S.assistant) S.assistant = { messages: [] };
  if (!S.library) S.library = { favs: [], recent: [] };
  if (!S.plan) S.plan = { sessions: [], tasks: [] };
  ['notes', 'exams', 'attempts', 'years'].forEach(function (k) { if (!Array.isArray(S[k])) S[k] = []; });
  S.years.forEach(function (y) { if (!Array.isArray(y.subjects)) y.subjects = []; });
  if (!S.theme) S.theme = 'light';
  if (!S.fontSize) S.fontSize = 15;
}
function boot() {
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { }
  openDB().then(function (db) {
    DB = db; DB_OK = true;
    return idbGet('kv', 'state').then(function (st) { return st || saved; }).catch(function () { return saved; });
  }).catch(function () {
    DB_OK = false;
    return saved;
  }).then(function (st) {
    S = st || defaultState();
    migrate();
    applyTheme(); applyFont();
    if (!st) saveNow();
    render();
  });
}
document.addEventListener('click', onClick);
window.addEventListener('hashchange', function () { closeModal(); render(); });
window.addEventListener('scroll', function () {
  var ab = $('#appbar'); if (ab) ab.classList.toggle('scrolled', window.scrollY > 6);
}, { passive: true });
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Enter') return;
  if (e.target && e.target.id === 'sq') { e.preventDefault(); SEARCH.q = e.target.value; SEARCH.results = null; doSearch(); }
  if (e.target && e.target.id === 'aiq') { e.preventDefault(); var v = e.target.value; e.target.value = ''; askAI(v); }
});
document.addEventListener('dragover', function (e) {
  var dz = e.target.closest && e.target.closest('#dropzone');
  if (dz) { e.preventDefault(); dz.classList.add('hot'); }
});
document.addEventListener('dragleave', function (e) {
  var dz = e.target.closest && e.target.closest('#dropzone');
  if (dz) dz.classList.remove('hot');
});
document.addEventListener('drop', function (e) {
  var dz = e.target.closest && e.target.closest('#dropzone');
  if (!dz) return;
  e.preventDefault(); dz.classList.remove('hot');
  addFiles(e.dataTransfer.files, dz.getAttribute('data-folder'), dz.getAttribute('data-sub'));
});
window.addEventListener('online', function () { if (AI.error) { AI.error = ''; render(); } });

var fileInput = document.createElement('input');
fileInput.type = 'file'; fileInput.multiple = true; fileInput.id = 'fileInput'; fileInput.style.display = 'none';
fileInput.addEventListener('change', function () {
  var c = fileInput._ctx || {};
  addFiles(fileInput.files, c.folder || 'root', c.sub);
});
document.body.appendChild(fileInput);

var trInput = document.createElement('input');
trInput.type = 'file'; trInput.id = 'trInput';
trInput.accept = 'audio/*,video/*,image/*,application/pdf';
trInput.style.display = 'none';
trInput.addEventListener('change', function () {
  if (trInput.files && trInput.files[0]) { TR.file = trInput.files[0]; TR.error = ''; TR.text = ''; render(); }
});
document.body.appendChild(trInput);

var importInput = document.createElement('input');
importInput.type = 'file'; importInput.accept = '.json,application/json'; importInput.id = 'importInput'; importInput.style.display = 'none';
importInput.addEventListener('change', function () { if (importInput.files[0]) importData(importInput.files[0]); });
document.body.appendChild(importInput);

if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  navigator.serviceWorker.register('sw.js').catch(function () { });
}
boot();
})();
