/* 王品鮮控｜食材智慧盤點系統（展示版）
   純前端：資料存在瀏覽器 localStorage，重新整理不會不見，可按「重設展示資料」還原 */

const STORE_KEY = 'freshstock-demo-v1';
const SESSION_KEY = 'freshstock-session';

const STORES = [
  '王品牛排 台北中山店', '西堤牛排 台中公益店', '聚 日式鍋物 高雄夢時代店',
  '陶板屋 新竹巨城店', '原燒 台南西門店'
];

const WASTE_REASONS = ['超過效期', '品質不良', '備料過多', '掉落污染', '客人退餐'];

/* ---------- 小工具 ---------- */
const $ = (sel) => document.querySelector(sel);
const DAY = 86400000;
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = (n) => new Date(today0().getTime() + n * DAY);
const iso = (d) => { const z = new Date(d); return `${z.getFullYear()}-${String(z.getMonth() + 1).padStart(2, '0')}-${String(z.getDate()).padStart(2, '0')}`; };
const show = (s) => s.replaceAll('-', '/');
const daysLeft = (dateStr) => Math.round((new Date(dateStr + 'T00:00:00') - today0()) / DAY);
const money = (n) => 'NT$ ' + Math.round(n).toLocaleString('zh-TW');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const round1 = (n) => Math.round(n * 10) / 10;

function store(get, value) {
  try {
    if (get) return JSON.parse(localStorage.getItem(STORE_KEY));
    localStorage.setItem(STORE_KEY, JSON.stringify(value));
  } catch (e) { return null; }
}
function session(value) {
  try {
    if (value === undefined) return JSON.parse(localStorage.getItem(SESSION_KEY));
    if (value === null) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(value));
  } catch (e) { return null; }
}

/* ---------- 展示資料 ---------- */
function seed() {
  const items = [
    { id: 'i1', name: '美國肋眼牛排', cat: '肉品', unit: '片', price: 320, safety: 20, use: 18, shelf: 5 },
    { id: 'i2', name: '紐西蘭菲力', cat: '肉品', unit: '片', price: 380, safety: 15, use: 12, shelf: 5 },
    { id: 'i3', name: '豬里肌', cat: '肉品', unit: '公斤', price: 210, safety: 4, use: 3, shelf: 4 },
    { id: 'i4', name: '去骨雞腿', cat: '肉品', unit: '公斤', price: 160, safety: 5, use: 4, shelf: 3 },
    { id: 'i5', name: '挪威鮭魚', cat: '海鮮', unit: '公斤', price: 650, safety: 3, use: 2.5, shelf: 3 },
    { id: 'i6', name: '白蝦', cat: '海鮮', unit: '公斤', price: 420, safety: 3, use: 2, shelf: 4 },
    { id: 'i7', name: '鮮奶油', cat: '乳製品', unit: '瓶', price: 95, safety: 6, use: 4, shelf: 7 },
    { id: 'i8', name: '無鹽奶油', cat: '乳製品', unit: '塊', price: 120, safety: 4, use: 2, shelf: 30 },
    { id: 'i9', name: '雞蛋', cat: '乳製品', unit: '顆', price: 6, safety: 60, use: 50, shelf: 14 },
    { id: 'i10', name: '洋蔥', cat: '蔬果', unit: '公斤', price: 35, safety: 5, use: 4, shelf: 10 },
    { id: 'i11', name: '馬鈴薯', cat: '蔬果', unit: '公斤', price: 40, safety: 6, use: 5, shelf: 14 },
    { id: 'i12', name: '蘿蔓生菜', cat: '蔬果', unit: '公斤', price: 90, safety: 3, use: 2.5, shelf: 3 },
    { id: 'i13', name: '牛番茄', cat: '蔬果', unit: '公斤', price: 70, safety: 3, use: 2, shelf: 5 },
    { id: 'i14', name: '蘑菇', cat: '蔬果', unit: '公斤', price: 180, safety: 2, use: 1.5, shelf: 4 },
    { id: 'i15', name: '法國麵包', cat: '其他', unit: '條', price: 45, safety: 15, use: 12, shelf: 2 },
    { id: 'i16', name: '濃湯湯底', cat: '其他', unit: '包', price: 150, safety: 5, use: 3, shelf: 20 },
  ];
  // [品項, 數量, 距今幾天到期, 幾天前進貨]
  const raw = [
    ['i1', 12, 1, 4], ['i1', 30, 4, 1], ['i2', 8, 0, 5], ['i2', 18, 4, 1],
    ['i3', 2, -1, 5], ['i3', 4, 3, 1], ['i4', 6, 2, 1], ['i5', 1.5, 1, 2], ['i5', 3, 3, 0],
    ['i6', 2, 2, 2], ['i7', 3, 1, 6], ['i7', 8, 6, 1], ['i8', 6, 25, 5], ['i9', 40, 5, 9], ['i9', 90, 13, 1],
    ['i10', 8, 7, 3], ['i11', 9, 10, 4], ['i12', 1.5, 0, 3], ['i12', 3, 2, 1], ['i13', 2, 1, 4], ['i13', 3, 4, 1],
    ['i14', 1, 2, 2], ['i15', 10, 1, 1], ['i16', 7, 18, 2],
  ];
  const batches = raw.map(([itemId, qty, exp, rec], k) => ({
    id: 'b' + (k + 1), itemId, qty, expiry: iso(addDays(exp)), received: iso(addDays(-rec)),
    lot: 'L' + iso(addDays(-rec)).replaceAll('-', '').slice(2) + '-' + String(k + 1).padStart(2, '0'),
  }));
  const wasteRaw = [
    [6, 'i12', 1.2, '超過效期'], [6, 'i15', 4, '超過效期'], [5, 'i5', 0.8, '品質不良'], [5, 'i1', 3, '備料過多'],
    [4, 'i13', 1.5, '超過效期'], [4, 'i9', 6, '掉落污染'], [3, 'i7', 2, '超過效期'], [3, 'i2', 2, '客人退餐'],
    [2, 'i14', 0.6, '品質不良'], [2, 'i12', 0.8, '超過效期'], [1, 'i1', 2, '備料過多'], [1, 'i15', 3, '超過效期'],
    [0, 'i6', 0.5, '品質不良'],
  ];
  const waste = wasteRaw.map(([ago, itemId, qty, reason], k) => {
    const it = items.find((x) => x.id === itemId);
    return { id: 'w' + (k + 1), date: iso(addDays(-ago)), itemId, qty, reason, cost: qty * it.price, by: '展示資料' };
  });
  const counts = [
    { id: 'c1', date: iso(addDays(-3)), by: '展示資料', items: 16, diffs: 3 },
    { id: 'c2', date: iso(addDays(-1)), by: '展示資料', items: 16, diffs: 2 },
  ];
  return { items, batches, waste, counts, receipts: [], seq: 100 };
}

let state = store(true) || seed();
let user = session();
let currentView = 'home';
const save = () => store(false, state);
const nextId = (p) => p + (++state.seq);

/* ---------- 計算 ---------- */
const itemOf = (id) => state.items.find((i) => i.id === id);
const batchesOf = (id) => state.batches.filter((b) => b.itemId === id && b.qty > 0)
  .sort((a, b) => a.expiry.localeCompare(b.expiry));
const stockOf = (id) => round1(batchesOf(id).reduce((s, b) => s + b.qty, 0));
const usableOf = (id) => round1(batchesOf(id).filter((b) => daysLeft(b.expiry) >= 0).reduce((s, b) => s + b.qty, 0));

function statusBadge(dateStr) {
  const d = daysLeft(dateStr);
  if (d < 0) return `<span class="badge expired">已過期 ${-d} 天</span>`;
  if (d === 0) return `<span class="badge expired">今天到期</span>`;
  if (d <= 2) return `<span class="badge soon">剩 ${d} 天</span>`;
  return `<span class="badge ok">剩 ${d} 天</span>`;
}

// 依先進先出，從最早到期的批次扣除
function deductFIFO(itemId, qty) {
  let left = qty;
  for (const b of batchesOf(itemId)) {
    if (left <= 0) break;
    const take = Math.min(b.qty, left);
    b.qty = round1(b.qty - take);
    left = round1(left - take);
  }
  state.batches = state.batches.filter((b) => b.qty > 0);
}

function toast(msg, warn) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (warn ? ' warn' : '');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.className = 'toast' + (warn ? ' warn' : ''); }, 2400);
}

/* ---------- 頁面：首頁 ---------- */
const greet = () => { const h = new Date().getHours(); return h < 11 ? '早安' : h < 18 ? '午安' : '晚安'; };
function viewHome() {
  const soon = state.batches.filter((b) => b.qty > 0 && daysLeft(b.expiry) <= 2)
    .sort((a, b) => a.expiry.localeCompare(b.expiry));
  const expired = soon.filter((b) => daysLeft(b.expiry) < 0);
  const low = state.items.filter((i) => usableOf(i.id) < i.safety);
  const weekWaste = state.waste.filter((w) => daysLeft(w.date) >= -6);
  const weekCost = weekWaste.reduce((s, w) => s + w.cost, 0);

  const soonRows = soon.map((b) => {
    const it = itemOf(b.itemId);
    const first = batchesOf(b.itemId)[0]?.id === b.id;
    return `<tr>
      <td>${esc(it.name)}${first ? '<span class="fifo">← 先用這批</span>' : ''}</td>
      <td>${esc(b.lot)}</td><td class="num">${b.qty} ${esc(it.unit)}</td>
      <td>${show(b.expiry)}</td><td>${statusBadge(b.expiry)}</td>
      <td>${daysLeft(b.expiry) < 0
        ? `<button class="btn danger small" onclick="quickWaste('${b.id}')">登記報廢</button>`
        : '<span class="hint">建議做成當日特餐</span>'}</td></tr>`;
  }).join('');

  const lowRows = low.map((i) => `<tr><td>${esc(i.name)}</td>
    <td class="num">${usableOf(i.id)} ${esc(i.unit)}</td><td class="num">${i.safety} ${esc(i.unit)}</td></tr>`).join('');

  return `
  <div class="page-title"><div><h1>${greet()}，${esc(user.name)}</h1>
    <p>${esc(user.store)}｜今天是 ${show(iso(today0()))}</p></div></div>
  <div class="kpis">
    <div class="kpi green"><div class="label">食材品項</div><div class="num">${state.items.length}<span class="unit">項</span></div></div>
    <div class="kpi orange"><div class="label">兩天內到期</div><div class="num">${soon.length - expired.length}<span class="unit">批</span></div></div>
    <div class="kpi red"><div class="label">已過期待處理</div><div class="num">${expired.length}<span class="unit">批</span></div></div>
    <div class="kpi brown"><div class="label">低於安全庫存</div><div class="num">${low.length}<span class="unit">項</span></div></div>
    <div class="kpi red"><div class="label">近 7 天報廢金額</div><div class="num" style="font-size:26px">${money(weekCost)}</div></div>
  </div>
  <div class="card">
    <h2>⏰ 即期食材提醒（依到期日排序，先進先出）</h2>
    <div class="table-wrap"><table>
      <tr><th>食材</th><th>批號</th><th class="num">數量</th><th>到期日</th><th>狀態</th><th>建議處理</th></tr>
      ${soonRows || '<tr><td colspan="6" class="empty">目前沒有即期食材 👍</td></tr>'}
    </table></div>
  </div>
  <div class="grid2">
    <div class="card"><h2>📦 低於安全庫存</h2>
      <div class="table-wrap"><table><tr><th>食材</th><th class="num">可用庫存</th><th class="num">安全庫存</th></tr>
      ${lowRows || '<tr><td colspan="3" class="empty">庫存都很充足</td></tr>'}</table></div>
      ${low.length ? `<p style="margin-top:12px"><button class="btn orange small" onclick="go('order')">前往叫貨建議 →</button></p>` : ''}
    </div>
    <div class="card"><h2>📝 最近盤點紀錄</h2>
      <div class="table-wrap"><table><tr><th>日期</th><th>盤點人員</th><th class="num">品項</th><th class="num">有差異</th></tr>
      ${state.counts.slice().reverse().slice(0, 5).map((c) => `<tr><td>${show(c.date)}</td><td>${esc(c.by)}</td>
        <td class="num">${c.items}</td><td class="num">${c.diffs}</td></tr>`).join('')}
      </table></div>
    </div>
  </div>`;
}

window.quickWaste = function (batchId) {
  const b = state.batches.find((x) => x.id === batchId);
  if (!b) return;
  const it = itemOf(b.itemId);
  state.waste.push({ id: nextId('w'), date: iso(today0()), itemId: it.id, qty: b.qty, reason: '超過效期', cost: b.qty * it.price, by: user.name });
  b.qty = 0;
  state.batches = state.batches.filter((x) => x.qty > 0);
  save(); render();
  toast(`已登記報廢：${it.name}`);
};

/* ---------- 頁面：盤點 ---------- */
let countFilter = { cat: '全部', q: '' };
function viewCount() {
  const cats = ['全部', ...new Set(state.items.map((i) => i.cat))];
  const list = state.items.filter((i) => (countFilter.cat === '全部' || i.cat === countFilter.cat) && i.name.includes(countFilter.q));
  const rows = list.map((i) => {
    const sys = stockOf(i.id);
    const first = batchesOf(i.id)[0];
    return `<tr>
      <td><b>${esc(i.name)}</b></td><td><span class="badge cat">${esc(i.cat)}</span></td>
      <td>${first ? statusBadge(first.expiry) : '<span class="hint">無庫存</span>'}</td>
      <td class="num">${sys}</td>
      <td class="num"><input type="number" min="0" step="0.1" data-item="${i.id}" data-sys="${sys}" placeholder="${sys}"></td>
      <td>${esc(i.unit)}</td><td class="num" id="diff-${i.id}">—</td></tr>`;
  }).join('');
  return `
  <div class="page-title"><div><h1>食材盤點</h1><p>輸入實際清點的數量，系統自動算出差異</p></div></div>
  <div class="card">
    <div class="toolbar no-print">
      <select id="catSel">${cats.map((c) => `<option ${c === countFilter.cat ? 'selected' : ''}>${c}</option>`).join('')}</select>
      <input id="searchInp" type="text" placeholder="搜尋食材名稱" value="${esc(countFilter.q)}">
      <button class="btn ghost small" id="fillSame">全部帶入系統數量</button>
    </div>
    <div class="table-wrap"><table>
      <tr><th>食材</th><th>分類</th><th>最早到期</th><th class="num">系統數量</th><th class="num">實際數量</th><th>單位</th><th class="num">差異</th></tr>
      ${rows || '<tr><td colspan="7" class="empty">找不到符合的食材</td></tr>'}
    </table></div>
    <p class="tip" style="margin-top:14px">小提醒：數量比系統少時，會從「最早到期」的批次扣除（先進先出）。</p>
    <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn primary" id="submitCount">完成盤點並送出</button></div>
  </div>`;
}
function bindCount() {
  $('#catSel').onchange = (e) => { countFilter.cat = e.target.value; render(); };
  $('#searchInp').oninput = (e) => { countFilter.q = e.target.value.trim(); clearTimeout(bindCount.t); bindCount.t = setTimeout(() => { render(); const s = $('#searchInp'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }, 300); };
  const update = (inp) => {
    const cell = $('#diff-' + inp.dataset.item);
    if (inp.value === '') { cell.textContent = '—'; cell.className = 'num'; return; }
    const d = round1(Number(inp.value) - Number(inp.dataset.sys));
    cell.textContent = d > 0 ? '+' + d : String(d);
    cell.className = 'num ' + (d > 0 ? 'diff-plus' : d < 0 ? 'diff-minus' : '');
  };
  document.querySelectorAll('input[data-item]').forEach((inp) => { inp.oninput = () => update(inp); });
  $('#fillSame').onclick = () => document.querySelectorAll('input[data-item]').forEach((inp) => { inp.value = inp.dataset.sys; update(inp); });
  $('#submitCount').onclick = () => {
    const inputs = [...document.querySelectorAll('input[data-item]')].filter((i) => i.value !== '');
    if (!inputs.length) return toast('請先輸入至少一項實際數量', true);
    let diffs = 0;
    inputs.forEach((inp) => {
      const id = inp.dataset.item;
      const d = round1(Number(inp.value) - stockOf(id));
      if (d === 0) return;
      diffs++;
      if (d < 0) deductFIFO(id, -d);
      else {
        const last = batchesOf(id).at(-1);
        if (last) last.qty = round1(last.qty + d);
        else state.batches.push({ id: nextId('b'), itemId: id, qty: d, expiry: iso(addDays(itemOf(id).shelf)), received: iso(today0()), lot: '盤盈' });
      }
    });
    state.counts.push({ id: nextId('c'), date: iso(today0()), by: user.name, items: inputs.length, diffs });
    save(); render();
    toast(`盤點完成！共 ${inputs.length} 項，其中 ${diffs} 項有差異`);
  };
}

/* ---------- 頁面：進貨 ---------- */
let lastLabel = null;
function viewReceive() {
  const opts = state.items.map((i) => `<option value="${i.id}">${esc(i.name)}（${esc(i.unit)}）</option>`).join('');
  const rec = state.receipts.slice().reverse().slice(0, 6).map((r) => {
    const it = itemOf(r.itemId);
    return `<tr><td>${show(r.date)}</td><td>${esc(it.name)}</td><td class="num">${r.qty} ${esc(it.unit)}</td><td>${esc(r.lot)}</td><td>${show(r.expiry)}</td></tr>`;
  }).join('');
  const lb = lastLabel ? (() => {
    const it = itemOf(lastLabel.itemId);
    return `<div class="label-preview"><div class="name">${esc(it.name)}</div>
      <div class="row"><span>數量</span><b>${lastLabel.qty} ${esc(it.unit)}</b></div>
      <div class="row"><span>進貨日</span><b>${show(lastLabel.received)}</b></div>
      <div class="row"><span>有效期限</span><b style="color:var(--red)">${show(lastLabel.expiry)}</b></div>
      <div class="barcode"></div><div class="barcode-text">${esc(lastLabel.lot)}</div></div>
      <p style="margin-top:12px"><button class="btn ghost small" onclick="window.print()">列印標籤</button></p>`;
  })() : '<p class="empty">登記進貨後，這裡會出現效期標籤</p>';
  return `
  <div class="page-title"><div><h1>進貨登記</h1><p>中央廚房送貨到門市時登記，系統自動產生批號與效期標籤</p></div></div>
  <div class="grid2">
    <div class="card"><h2>🚚 新增進貨</h2>
      <div class="grid-form">
        <label>食材<select id="rItem">${opts}</select></label>
        <label>數量<input id="rQty" type="number" min="0.1" step="0.1" value="10"></label>
        <label>有效期限<input id="rExp" type="date"></label>
      </div>
      <p style="margin-top:16px"><button class="btn primary" id="rSubmit">確認入庫</button></p>
    </div>
    <div class="card"><h2>🏷️ 效期標籤預覽</h2>${lb}</div>
  </div>
  <div class="card"><h2>📋 最近進貨</h2><div class="table-wrap"><table>
    <tr><th>日期</th><th>食材</th><th class="num">數量</th><th>批號</th><th>有效期限</th></tr>
    ${rec || '<tr><td colspan="5" class="empty">今天還沒有進貨紀錄</td></tr>'}</table></div></div>`;
}
function bindReceive() {
  const setExp = () => { $('#rExp').value = iso(addDays(itemOf($('#rItem').value).shelf)); };
  setExp();
  $('#rItem').onchange = setExp;
  $('#rSubmit').onclick = () => {
    const itemId = $('#rItem').value, qty = round1(Number($('#rQty').value)), expiry = $('#rExp').value;
    if (!(qty > 0)) return toast('請輸入正確的數量', true);
    if (!expiry || daysLeft(expiry) < 0) return toast('有效期限不能早於今天', true);
    const lot = 'L' + iso(today0()).replaceAll('-', '').slice(2) + '-' + (state.seq + 1);
    const b = { id: nextId('b'), itemId, qty, expiry, received: iso(today0()), lot };
    state.batches.push(b);
    state.receipts.push({ date: b.received, itemId, qty, lot, expiry });
    lastLabel = b;
    save(); render();
    toast(`已入庫：${itemOf(itemId).name} ${qty} ${itemOf(itemId).unit}`);
  };
}

/* ---------- 頁面：報廢 ---------- */
function viewWaste() {
  const opts = state.items.filter((i) => stockOf(i.id) > 0).map((i) => `<option value="${i.id}">${esc(i.name)}</option>`).join('');
  const rows = state.waste.slice().reverse().slice(0, 8).map((w) => {
    const it = itemOf(w.itemId);
    return `<tr><td>${show(w.date)}</td><td>${esc(it.name)}</td><td class="num">${w.qty} ${esc(it.unit)}</td>
      <td><span class="badge cat">${esc(w.reason)}</span></td><td class="num">${money(w.cost)}</td><td>${esc(w.by)}</td></tr>`;
  }).join('');
  return `
  <div class="page-title"><div><h1>報廢登記</h1><p>記錄報廢「數量」也記錄「原因」，總部才知道浪費從哪裡來</p></div></div>
  <div class="card"><h2>🗑️ 新增報廢</h2>
    <div class="grid-form">
      <label>食材<select id="wItem">${opts}</select></label>
      <label>批次<select id="wBatch"></select></label>
      <label>數量<input id="wQty" type="number" min="0.1" step="0.1"></label>
      <label>原因<select id="wReason">${WASTE_REASONS.map((r) => `<option>${r}</option>`).join('')}</select></label>
    </div>
    <p style="margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
      <button class="btn danger" id="wSubmit">確認報廢</button><span id="wCost" class="hint"></span></p>
  </div>
  <div class="card"><h2>📋 報廢紀錄</h2><div class="table-wrap"><table>
    <tr><th>日期</th><th>食材</th><th class="num">數量</th><th>原因</th><th class="num">損失金額</th><th>登記人</th></tr>
    ${rows || '<tr><td colspan="6" class="empty">沒有報廢紀錄</td></tr>'}</table></div></div>`;
}
function bindWaste() {
  if (!$('#wItem').value) return;
  const fillBatch = () => {
    const bs = batchesOf($('#wItem').value);
    $('#wBatch').innerHTML = bs.map((b) => `<option value="${b.id}">${esc(b.lot)}｜${b.qty}｜到期 ${show(b.expiry)}</option>`).join('');
    const b = bs[0];
    $('#wQty').value = b ? b.qty : '';
    if (b && daysLeft(b.expiry) < 0) $('#wReason').value = '超過效期';
    cost();
  };
  const cost = () => {
    const it = itemOf($('#wItem').value), q = Number($('#wQty').value) || 0;
    $('#wCost').textContent = `預估損失：${money(q * it.price)}`;
  };
  $('#wItem').onchange = fillBatch;
  $('#wBatch').onchange = () => { const b = state.batches.find((x) => x.id === $('#wBatch').value); $('#wQty').value = b.qty; cost(); };
  $('#wQty').oninput = cost;
  fillBatch();
  $('#wSubmit').onclick = () => {
    const b = state.batches.find((x) => x.id === $('#wBatch').value);
    const q = round1(Number($('#wQty').value));
    if (!b || !(q > 0)) return toast('請輸入正確的數量', true);
    if (q > b.qty) return toast(`這個批次只剩 ${b.qty}`, true);
    const it = itemOf(b.itemId);
    b.qty = round1(b.qty - q);
    state.batches = state.batches.filter((x) => x.qty > 0);
    state.waste.push({ id: nextId('w'), date: iso(today0()), itemId: it.id, qty: q, reason: $('#wReason').value, cost: q * it.price, by: user.name });
    save(); render();
    toast(`已登記報廢：${it.name} ${q} ${it.unit}`);
  };
}

/* ---------- 頁面：叫貨建議 ---------- */
let leadDays = 2;
function viewOrder() {
  const rows = state.items.map((i) => {
    const usable = usableOf(i.id);
    const need = Math.max(0, Math.ceil(i.use * leadDays + i.safety - usable));
    return { i, usable, need };
  });
  const total = rows.reduce((s, r) => s + r.need * r.i.price, 0);
  return `
  <div class="page-title"><div><h1>叫貨建議</h1><p>建議叫貨量 ＝ 每日平均用量 × 天數 ＋ 安全庫存 － 目前可用庫存</p></div>
    <div class="no-print" style="display:flex;gap:10px;align-items:center">
      <label style="flex-direction:row;align-items:center">要準備幾天的量
        <select id="leadSel">${[1, 2, 3, 4, 5].map((d) => `<option ${d === leadDays ? 'selected' : ''} value="${d}">${d} 天</option>`).join('')}</select></label>
    </div></div>
  <div class="card"><h2>🧾 叫貨單（${esc(user.store)}）</h2>
    <div class="table-wrap"><table>
      <tr><th>食材</th><th class="num">可用庫存</th><th class="num">每日用量</th><th class="num">安全庫存</th><th class="num">建議叫貨</th><th class="num">金額</th></tr>
      ${rows.map(({ i, usable, need }) => `<tr><td>${esc(i.name)}</td><td class="num">${usable} ${esc(i.unit)}</td>
        <td class="num">${i.use}</td><td class="num">${i.safety}</td>
        <td class="num">${need ? `<b style="color:var(--orange)">${need} ${esc(i.unit)}</b>` : '<span class="hint">不用叫</span>'}</td>
        <td class="num">${need ? money(need * i.price) : '—'}</td></tr>`).join('')}
    </table></div>
    <p style="text-align:right;font-size:18px;margin:16px 0 0">預估叫貨金額：<b style="color:var(--green)">${money(total)}</b></p>
    <div class="no-print" style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px">
      <button class="btn ghost" onclick="window.print()">列印叫貨單</button>
      <button class="btn primary" id="sendOrder">送出給中央廚房</button></div>
  </div>`;
}
function bindOrder() {
  $('#leadSel').onchange = (e) => { leadDays = Number(e.target.value); render(); };
  $('#sendOrder').onclick = () => toast('叫貨單已送出給萬鮮中央廚房 ✔');
}

/* ---------- 頁面：報表 ---------- */
function viewReport() {
  const week = state.waste.filter((w) => daysLeft(w.date) >= -6);
  const cost = week.reduce((s, w) => s + w.cost, 0);
  const byReason = WASTE_REASONS.map((r) => ({ k: r, v: week.filter((w) => w.reason === r).reduce((s, w) => s + w.cost, 0) }))
    .sort((a, b) => b.v - a.v);
  const itemMap = {};
  week.forEach((w) => { itemMap[w.itemId] = (itemMap[w.itemId] || 0) + w.cost; });
  const byItem = Object.entries(itemMap).map(([id, v]) => ({ k: itemOf(id).name, v })).sort((a, b) => b.v - a.v).slice(0, 5);
  const days = [...Array(7)].map((_, k) => {
    const d = iso(addDays(k - 6));
    return { d: d.slice(5).replace('-', '/'), v: state.waste.filter((w) => w.date === d).reduce((s, w) => s + w.cost, 0) };
  });
  const maxR = Math.max(1, ...byReason.map((x) => x.v));
  const maxI = Math.max(1, ...byItem.map((x) => x.v));
  const maxD = Math.max(1, ...days.map((x) => x.v));
  const stockValue = state.batches.reduce((s, b) => s + b.qty * itemOf(b.itemId).price, 0);
  const top = byReason[0];
  const hbars = (arr, max, color) => arr.map((x) => `<div class="hbar"><span>${esc(x.k)}</span>
    <div class="track"><div class="fill" style="width:${(x.v / max) * 100}%;${color ? 'background:' + color : ''}"></div></div>
    <span class="val">${money(x.v)}</span></div>`).join('');
  return `
  <div class="page-title"><div><h1>報表分析</h1><p>近 7 天食材浪費狀況，給店長與品牌主管參考</p></div></div>
  <div class="kpis">
    <div class="kpi red"><div class="label">近 7 天報廢金額</div><div class="num" style="font-size:26px">${money(cost)}</div></div>
    <div class="kpi orange"><div class="label">報廢次數</div><div class="num">${week.length}<span class="unit">次</span></div></div>
    <div class="kpi green"><div class="label">目前庫存價值</div><div class="num" style="font-size:26px">${money(stockValue)}</div></div>
    <div class="kpi brown"><div class="label">盤點次數</div><div class="num">${state.counts.length}<span class="unit">次</span></div></div>
  </div>
  <div class="card"><h2>📈 每日報廢金額</h2>
    <div class="vbars">${days.map((x) => `<div class="vbar"><span class="v">${x.v ? Math.round(x.v) : ''}</span>
      <div class="col" style="height:${(x.v / maxD) * 75}%"></div><span class="d">${x.d}</span></div>`).join('')}</div></div>
  <div class="grid2">
    <div class="card"><h2>🔍 報廢原因</h2>${hbars(byReason, maxR)}</div>
    <div class="card"><h2>🥩 報廢金額前五名</h2>${hbars(byItem, maxI, 'var(--red)') || '<p class="empty">沒有資料</p>'}</div>
  </div>
  ${top && top.v ? `<div class="tip">💡 系統建議：最主要的浪費原因是「${esc(top.k)}」。${top.k === '超過效期'
    ? '請落實先進先出，並參考叫貨建議減少一次叫太多。' : top.k === '備料過多'
    ? '請依每日來客數調整備料量。' : '請加強驗收與保存流程。'}</div>` : ''}`;
}

/* ---------- 切換頁面 ---------- */
const VIEWS = {
  home: [viewHome],
  count: [viewCount, bindCount],
  receive: [viewReceive, bindReceive],
  waste: [viewWaste, bindWaste],
  order: [viewOrder, bindOrder],
  report: [viewReport],
};
function render() {
  const [v, bind] = VIEWS[currentView];
  $('#view').innerHTML = v();
  if (bind) bind();
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.view === currentView));
}
window.go = function (name) { currentView = name; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); };

/* ---------- 登入 / 登出 ---------- */
function enter() {
  $('#login').classList.add('hidden');
  $('#app').classList.remove('hidden');
  $('#whoStore').textContent = '🏠 ' + user.store;
  $('#whoName').textContent = '👤 ' + user.name + '（' + user.role + '）';
  render();
}
$('#loginStore').innerHTML = STORES.map((s) => `<option>${s}</option>`).join('');
$('#loginBtn').onclick = () => {
  const name = $('#loginName').value.trim();
  if (!name) return toast('請輸入員工姓名', true);
  user = { name, store: $('#loginStore').value, role: $('#loginRole').value };
  session(user);
  enter();
};
$('#logoutBtn').onclick = () => {
  session(null); user = null;
  $('#app').classList.add('hidden');
  $('#login').classList.remove('hidden');
};
$('#resetBtn').onclick = () => {
  if (!confirm('確定要還原成一開始的展示資料嗎？')) return;
  state = seed(); lastLabel = null; save(); render();
  toast('已還原展示資料');
};
document.querySelectorAll('#tabs button').forEach((b) => { b.onclick = () => go(b.dataset.view); });

if (user) enter();
