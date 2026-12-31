/* TIN HỌC THPT – ứng dụng học sinh */
var $ = function (s, g) { return (g || document).querySelector(s); }, $$ = function (s, g) { return Array.prototype.slice.call((g || document).querySelectorAll(s)); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
/* Chữ thường, bọc các thẻ HTML nằm trong câu bằng <code> */
var chu = function (s) {
  return String(s).split(/(<\/?[a-zA-Z!][^<>]*>|<!--.*?-->)/).map(function (x, i) { return i % 2 ? '<code>' + esc(x) + '</code>' : esc(x); }).join('')
    .replace(/<\/code><code>/g, '').replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<b>$1</b>');
};
var CHIMUC = null;
var MUC = ['', 'Biết', 'Hiểu', 'Vận dụng'];
var Q = {}, THEOBAI = {}, CH = {}, BAICH = {};
/* NDM: danh mục nội dung giáo viên tải lên; NDG: phần ruột đã tải về, theo mã */
var NDM = KHO.lay('ndm', []), NDG = {}, GOC = { ch: CHUONG, bai: BAI, cau: CAUHOI, de: DETHI };
/* Dựng lại toàn bộ chương, bài, câu hỏi = nội dung có sẵn + nội dung giáo viên tải lên */
function napKho() {
  Q = {}; THEOBAI = {}; CH = {}; BAICH = {}; CHIMUC = null;
  CHUONG = GOC.ch.map(function (c) { return { id: c.id, k: c.k, ten: c.ten, ng: c.ng, dh: c.dh, bai: c.bai.slice() }; }); BAI = Object.assign({}, GOC.bai); CAUHOI = GOC.cau.slice(); DETHI = GOC.de.slice();
  NDM.filter(function (m) { return m.tt === 'hien'; }).forEach(function (m) {
    var g = NDG[m.id] || { b: [], goal: [], q: [], cho: 1 }, c = CHUONG.filter(function (x) { return x.id === m.ch; })[0], b;
    if (!c) { c = { id: m.ch, k: m.k, ten: m.chTen, dh: '', bai: [] }; var vt = 0; CHUONG.forEach(function (x, i) { if (x.k <= m.k) vt = i + 1; }); CHUONG.splice(vt, 0, c); }
    if (m.bai && BAI[m.bai]) { b = m.bai; var L = BAI[b]; BAI[b] = Object.assign({}, L, { goal: L.goal.concat(g.goal), b: L.b.concat(g.b.length ? [['h', m.ten]] : [], g.b) }); }
    else { b = m.k + '.' + m.id; c.bai.push(b); BAI[b] = { id: b, ten: m.ten, goal: g.goal, b: g.b, cards: [], cho: g.cho, moi: 1 }; }
    var ds = g.q.map(function (q) { return Object.assign({}, q, { l: b }); }); CAUHOI = CAUHOI.concat(ds);
    if (m.de && ds.length) DETHI.push({ id: 'de-' + m.id, ten: m.ten, ng: 'Đề của giáo viên', k: m.k, phut: m.de, q: ds.filter(function (q) { return q.k === 'mc'; }).concat(ds.filter(function (q) { return q.k === 'tf'; })).map(function (q) { return q.id; }) });
  });
  CAUHOI.forEach(function (q) { Q[q.id] = q; (THEOBAI[q.l] = THEOBAI[q.l] || []).push(q); });
  CHUONG.forEach(function (c) { CH[c.id] = c; c.bai.forEach(function (b) { BAICH[b] = c.id; }); });
}
/* Tải phần ruột còn thiếu, lần lượt từng nội dung để máy chủ không quá tải */
function taiNoiDung(ds) {
  NDM = ds || []; KHO.dat('ndm', NDM); var moi = 0, c = Promise.resolve(), the = THE;
  NDM.forEach(function (m) {
    c = c.then(function () {
      if (NDG[m.id] && NDG[m.id].pb === m.pb) return;
      return KHOLON.lay(m.id).then(function (x) {
        if (x && x.pb === m.pb) { NDG[m.id] = x; moi++; return; }
        if (!the || THE !== the) return;
        return goi('noiDung', { the: the, id: m.id }).then(function (r) { if (!r.ok) return; try { var g = JSON.parse(r.goi); g.pb = r.pb; NDG[m.id] = g; KHOLON.dat(m.id, g); moi++; } catch (e) {} });
      });
    });
  });
  return c.then(function () { napKho(); if (moi && ND && /^#?(trang-chu|lo-trinh|on-tap|chuong-.*|thi-thu|luyen-tap|bai-\d+-gv.*)?$/.test(location.hash)) { var y = scrollY; ve(); window.scrollTo(0, y); } });
}

/* ---------- Hình vẽ ---------- */
var IC = {
  nha: '<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="#ff9d5c"/><path d="M1.500 12 12 2.500 22.500 12" fill="none" stroke="#d9433a" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>',
  duong: '<path d="M6 21c0-5 12-4 12-9S7 8 7 3" fill="none" stroke="#35b4f7" stroke-width="4" stroke-linecap="round"/><circle cx="6" cy="20.500" r="2.500" fill="#1f9d63"/><path d="M7 1v7l6-3z" fill="#d9433a"/>',
  sach: '<path d="M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-2H3z" fill="#1f9d63"/><path d="M21 4h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-2h6z" fill="#5fd29b"/>',
  but: '<rect x="4" y="2.500" width="16" height="19" rx="3" fill="#35b4f7"/><path d="m8 9 1.700 1.700L13 7.500M8 15.500l1.700 1.700L13 14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.500 9H17M15.500 15.500H17" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  dongho: '<circle cx="12" cy="13" r="9" fill="#ffc72e"/><circle cx="12" cy="13" r="6" fill="#fff"/><path d="M12 9.500V13l2.500 1.800M9.500 1.800h5" fill="none" stroke="#123a5a" stroke-width="2" stroke-linecap="round"/>',
  bieudo: '<rect x="3" y="12" width="4.500" height="9" rx="1.500" fill="#1f9d63"/><rect x="9.750" y="7" width="4.500" height="14" rx="1.500" fill="#ffc72e"/><rect x="16.500" y="3" width="4.500" height="18" rx="1.500" fill="#d9433a"/>',
  lai: '<path d="M20 12a8 8 0 1 1-2.500-5.800" fill="none" stroke="#d9433a" stroke-width="3" stroke-linecap="round"/><path d="M21 2.500V9h-6.500z" fill="#d9433a"/>',
  cup: '<path d="M6 3h12v6a6 6 0 0 1-12 0z" fill="#ffc72e"/><path d="M6 5H2.500c0 4 1.500 6 4.500 6M18 5h3.500c0 4-1.500 6-4.500 6" fill="none" stroke="#d99a00" stroke-width="2"/><path d="M10.500 14h3v4h-3z" fill="#d99a00"/><rect x="7" y="18" width="10" height="3.500" rx="1.200" fill="#123a5a"/>',
  bong: '<path d="M3 5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-5 5v-5H6a3 3 0 0 1-3-3z" fill="#0f86cc"/><circle cx="8.500" cy="9" r="1.500" fill="#fff"/><circle cx="15.500" cy="9" r="1.500" fill="#fff"/>',
  nguoi: '<circle cx="12" cy="7.500" r="4.500" fill="#ff9d5c"/><path d="M3 21.500c0-5 4-8 9-8s9 3 9 8z" fill="#0f86cc"/>',
  lua: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z" fill="#ff7a45"/><path d="M12 13c1 2 2.500 2.500 2.500 4.500a2.500 2.500 0 0 1-5 0C9.500 16 11.500 15 12 13z" fill="#ffc72e"/>',
  sao: '<path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z" fill="#ffc72e" stroke="#d99a00" stroke-width="1"/>',
  tich: '<path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  vm: '<path d="M6 22V3" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M8 3.500h12l-3.500 4.500 3.500 4.500H8z" fill="#fff"/>'
};
var ic = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>'; };
/* Robot Bit: nhân vật riêng của website */
var bit = function (mat) {
  var m = { vui: '<path d="M47 60q13 13 26 0" fill="none" stroke="#7df0c0" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="47" r="5.500" fill="#7df0c0"/><circle cx="74" cy="47" r="5.500" fill="#7df0c0"/>', nghi: '<path d="M50 63h20" stroke="#ffd76a" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="46" r="5.500" fill="#ffd76a"/><circle cx="76" cy="44" r="5.500" fill="#ffd76a"/>' }[mat || 'vui'];
  return '<svg class="bit" viewBox="0 0 120 140" aria-hidden="true"><path d="M60 22V9" stroke="#0a6197" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="8" r="7" fill="#ffc72e"/><rect x="17" y="21" width="86" height="64" rx="21" fill="#fff" stroke="#0a6197" stroke-width="5"/><rect x="28" y="32" width="64" height="42" rx="13" fill="#0f2f4a"/>' + m + '<rect x="8" y="42" width="9" height="22" rx="4.500" fill="#ffc72e"/><rect x="103" y="42" width="9" height="22" rx="4.500" fill="#ffc72e"/><path d="M34 104 17 92M86 104l17-15" stroke="#0a6197" stroke-width="8" stroke-linecap="round"/><rect x="33" y="88" width="54" height="38" rx="14" fill="#0f86cc" stroke="#0a6197" stroke-width="5"/><path d="m52 100-7 7 7 7M68 100l7 7-7 7" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M47 127v9M73 127v9" stroke="#0a6197" stroke-width="8" stroke-linecap="round"/></svg>';
};
function tranhMoDau() {
  var n = [[92, 372, '10', '#fff', 1], [212, 318, '11', '#fff', 1], [318, 236, '12', '#ffc72e', 0]];
  return '<svg class="tranh" viewBox="0 0 520 430" role="img" aria-label="Con đường học tập đi qua lớp 10, lớp 11, lớp 12 tới lá cờ, robot Bit đứng bên đường"><circle cx="430" cy="82" r="46" fill="#ffc72e"/><g fill="#fff"><path d="M40 98a22 22 0 0 1 40-13 18 18 0 0 1 30 13z"/><path d="M212 58a20 20 0 0 1 37-11 17 17 0 0 1 28 11z" opacity=".85"/></g><path d="M-900 330H0q130-70 260-10t260-60t900 0v190H-900z" fill="#1a93d6"/><path d="M-900 390H0q150-70 290-20t230-50t900 20v110H-900z" fill="#0f75b3"/><path d="M40 430C60 340 170 380 212 318s90-20 118-82 90-20 112-90" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/><path d="M40 430C60 340 170 380 212 318s90-20 118-82 90-20 112-90" fill="none" stroke="#9fdcff" stroke-width="5" stroke-dasharray="2 17" stroke-linecap="round"/><path d="M442 150V74" stroke="#123a5a" stroke-width="6" stroke-linecap="round"/><path d="M445 76h52l-14 17 14 17h-52z" fill="#d9433a"/>' +
    n.map(function (x) { return '<ellipse cx="' + x[0] + '" cy="' + (x[1] + 9) + '" rx="35" ry="31" fill="' + (x[4] ? '#b5dcf3' : '#d99a00') + '"/><ellipse cx="' + x[0] + '" cy="' + x[1] + '" rx="35" ry="31" fill="' + x[3] + '"/><text x="' + x[0] + '" y="' + (x[1] + 11) + '" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="700" font-size="30" fill="#123a5a">' + x[2] + '</text>'; }).join('') +
    '<g transform="translate(352 232) scale(1.3)">' + bit().replace(/<svg[^>]*>|<\/svg>/g, '') + '</g></svg>';
}
/* ---------- Trạng thái ---------- */
var ND = KHO.lay('nd', null), THE = KHO.lay('the', null), CFG = KHO.lay('cfg', {}), P = { q: {}, l: {}, d: {} }, KQ = [], LOP = '12', PHIEN = null, THI = null, henDB = 0;
var khoaTD = function () { return 'td_' + (ND ? ND.u : ''); };
function luuP() { KHO.dat(khoaTD(), P); clearTimeout(henDB); henDB = setTimeout(dongBo, 5000); }
function xpTong() { var s = 0; for (var k in P.d) s += P.d[k]; return s; }
function xpTuan() { var t = tuanNay(), s = 0; for (var k in P.d) if (k >= t) s += P.d[k]; return s; }
function chuoiNgay() { var i = P.d[ngayVN(0)] ? 0 : 1, n = 0; while (P.d[ngayVN(i)]) { n++; i++; } return n; }
function congXP(n) { var k = ngayVN(0); P.d[k] = (P.d[k] || 0) + n; luuP(); }
function ghiCau(q, dung) {
  if (!Q[q.id]) { if (dung) congXP(5); return; }
  var x = P.q[q.id] || [0, 0, 0], lanDau = !x[0]; x = [x[0] + (dung ? 1 : 0), x[1] + (dung ? 0 : 1), dung ? 1 : 0]; P.q[q.id] = x;
  if (dung) congXP(lanDau ? 10 : 3); else luuP();
}
var tenC = function (c) { return c.ng || c.ten; };
function hien(c) { if ((CFG.an || []).indexOf(c.id) >= 0) return false; var dh = CFG.dh || 'ICT'; return !c.dh || dh === 'ALL' || c.dh === dh; }
function chuongLop(k) { return CHUONG.filter(function (c) { return c.k === k && hien(c); }); }
function cauBai(b) { return (THEOBAI[b] || []).filter(function (q) { return q.k !== 'es'; }); }
function tkBai(b) { var r = { lam: 0, dung: 0, tong: 0, r: 0, w: 0 }; cauBai(b).forEach(function (q) { r.tong++; var x = P.q[q.id]; if (x) { r.lam++; r.dung += x[2]; r.r += x[0]; r.w += x[1]; } }); r.pt = Math.round(100 * (0.3 * (P.l[b] ? 1 : 0) + 0.7 * Math.min(1, r.dung / Math.min(10, r.tong || 1)))); return r; }
function tkCh(id) { var r = { lam: 0, dung: 0, tong: 0, r: 0, w: 0, pt: 0 }; CH[id].bai.forEach(function (b) { var x = tkBai(b); r.lam += x.lam; r.dung += x.dung; r.tong += x.tong; r.r += x.r; r.w += x.w; r.pt += x.pt; }); r.pt = Math.round(r.pt / CH[id].bai.length); return r; }
function ptLop(k) { var c = chuongLop(k), s = 0, n = 0; c.forEach(function (x) { x.bai.forEach(function (b) { s += tkBai(b).pt; n++; }); }); return n ? Math.round(s / n) : 0; }
function baiKe(k) { var a = []; chuongLop(k).forEach(function (c) { a = a.concat(c.bai); }); for (var i = 0; i < a.length; i++) if (tkBai(a[i]).pt < 100) return a[i]; return a[0]; }
function yeu() { return CHUONG.filter(hien).map(function (c) { var t = tkCh(c.id); return { c: c, n: t.r + t.w, tl: t.r + t.w ? Math.round(100 * t.r / (t.r + t.w)) : 0 }; }).filter(function (x) { return x.n >= 5 && x.tl < 80; }).sort(function (a, b) { return a.tl - b.tl; }); }
function cauSai() { return Object.keys(P.q).filter(function (i) { return Q[i] && !P.q[i][2] && BAICH[Q[i].l] && hien(CH[BAICH[Q[i].l]]); }).map(function (i) { return Q[i]; }); }
function tomTat() { var c = {}, soCau = 0, soDung = 0, soBai = 0; CHUONG.forEach(function (x) { var t = tkCh(x.id); if (t.r + t.w) c[x.id] = [t.r, t.r + t.w]; soCau += t.r + t.w; soDung += t.r; x.bai.forEach(function (b) { if (tkBai(b).pt >= 100) soBai++; }); }); return { xp: xpTong(), xpTuan: xpTuan(), tuan: tuanNay(), chuoi: chuoiNgay(), soCau: soCau, soDung: soDung, soBai: soBai, chuong: c }; }
function dongBo() {
  if (!THE) return Promise.resolve();
  clearTimeout(henDB);
  var cho = KHO.lay('cho_' + ND.u, []), chuoi = Promise.resolve(), u = ND.u;
  cho.forEach(function (b) { chuoi = chuoi.then(function () { return goi('nop', { the: THE, bai: b }).then(function (r) { if (r.ok) KHO.dat('cho_' + u, KHO.lay('cho_' + u, []).filter(function (x) { return x.ma !== b.ma; })); }); }); });
  return chuoi.then(function () { return goi('dongBo', { the: THE, tienDo: P, tk: tomTat() }); }).then(function (r) {
    if (r.ok) { P = thGop(r.tienDo, P); KHO.dat(khoaTD(), P); } else if (r.ma === 'phien') { bao('Phiên đăng nhập đã hết, em đăng nhập lại nhé.'); raNgoai(true); }
  });
}
function bao(t) { var b = $('#bao'); b.textContent = t; b.hidden = false; clearTimeout(bao.h); bao.h = setTimeout(function () { b.hidden = true; }, 3200); }
function hop(html) { var n = $('#lop-hop'); n.innerHTML = '<div class="nen"><div class="hop" role="dialog" aria-modal="true">' + html + '</div></div>'; var f = $('button,input', n); if (f) f.focus(); return n; }
function dongHop() { $('#lop-hop').innerHTML = ''; }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') dongHop(); });
function nhanGoi(r) {
  ND = r.toi; CFG = r.cauHinh || {}; KQ = r.ketQua || []; if (r.the) { THE = r.the; KHO.dat('the', THE); }
  KHO.dat('nd', ND); KHO.dat('cfg', CFG); NDM = r.noiDung || []; napKho(); P = thGop(r.tienDo, KHO.lay(khoaTD(), {})); KHO.dat(khoaTD(), P); KHO.dat('kq_' + ND.u, KQ);
  var m = String(ND.lop).match(/^1[0-2]/); LOP = KHO.lay('lop_' + ND.u, m ? m[0] : '12'); taiNoiDung(NDM);
}
function raNgoai(khongGoi) { var t = THE; var xong = function () { ND = THE = null; KHO.bo('nd'); KHO.bo('the'); P = { q: {}, l: {}, d: {} }; KQ = []; PHIEN = THI = null; location.hash = ''; ve(); }; if (khongGoi || !t) return xong(); dongBo().then(function () { return goi('ra', { the: t }); }).then(xong); }

/* ---------- Khung ---------- */
var MENU = [['trang-chu', 'nha', 'Trang chủ'], ['lo-trinh', 'duong', 'Lộ trình'], ['on-tap', 'sach', 'Ôn tập'], ['luyen-tap', 'but', 'Luyện tập'], ['thi-thu', 'dongho', 'Thi thử'], ['thong-ke', 'bieudo', 'Thống kê'], ['cau-sai', 'lai', 'Câu làm sai'], ['xep-hang', 'cup', 'Xếp hạng'], ['tro-li', 'bong', 'Trợ lí Bit'], ['tai-khoan', 'nguoi', 'Tài khoản']];
function veMenu(r) {
  $('#ben').innerHTML = '<a class="hieu" href="#trang-chu">' + bit() + '<span>Tin học<br>THPT</span></a>' + MENU.map(function (m) { return '<a class="mn' + (r === m[0] ? ' chon' : '') + '" href="#' + m[0] + '"' + (r === m[0] ? ' aria-current="page"' : '') + '>' + ic(m[1]) + m[2] + '</a>'; }).join('') + '<div class="day nho mo">' + esc(CAUHINH.tenTruong) + '</div>';
  $('#duoi').innerHTML = [MENU[0], MENU[1], MENU[3], MENU[4], ['them', 'nguoi', 'Thêm']].map(function (m, i) { return '<a class="' + (r === m[0] || i === 4 && ['thong-ke', 'cau-sai', 'xep-hang', 'tro-li', 'tai-khoan', 'on-tap'].indexOf(r) >= 0 ? 'chon' : '') + '" href="#' + m[0] + '">' + ic(m[1]) + ['Trang chủ', 'Lộ trình', 'Luyện tập', 'Thi thử', 'Thêm'][i] + '</a>'; }).join('');
}
function soLieu() { return '<div class="so"><span title="Số ngày học liên tiếp">' + ic('lua') + chuoiNgay() + ' ngày</span><span title="Tổng điểm">' + ic('sao') + xpTong() + ' điểm</span></div>'; }
function tabLop() { return '<div class="tab" role="group" aria-label="Chọn lớp">' + ['10', '11', '12'].map(function (k) { return '<button data-lop="' + k + '" aria-label="Lớp ' + k + '" aria-pressed="' + (LOP === k) + '"><span>Lớp </span>' + k + '</button>'; }).join('') + '</div>'; }
function noiTabLop(f) { $$('[data-lop]').forEach(function (b) { b.onclick = function () { LOP = b.dataset.lop; KHO.dat('lop_' + ND.u, LOP); f(); }; }); }
function than(h) { $('#chinh').innerHTML = h; }
var thanh = function (p, c) { return '<div class="thanh ' + (c || '') + '" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p + '%"></i></div>'; };

function ve() {
  dongHop();
  var h = decodeURIComponent(location.hash.slice(1));
  var gv = h === 'giao-vien', thuB = $('#thu');
  thuB.hidden = !THU || (!!ND && !gv); thuB.textContent = 'Bản dùng thử, dữ liệu chỉ lưu trên máy này';
  document.body.classList.remove('an-duoi');
  if (gv) { $('#ben').hidden = $('#duoi').hidden = true; $('#khung').style.display = 'block'; return veGiaoVien(); }
  if (!ND) { $('#ben').hidden = $('#duoi').hidden = true; $('#khung').style.display = 'block'; return veMoDau(); }
  $('#ben').hidden = $('#duoi').hidden = false; $('#khung').style.display = '';
  var r = h || 'trang-chu', m;
  if (r !== 'lam-bai') PHIEN = null;
  if (r !== 'thi' && window.nhipThi) { clearInterval(nhipThi); nhipThi = null; }
  veMenu(/^bai-/.test(r) ? 'lo-trinh' : /^chuong-/.test(r) ? 'on-tap' : r === 'lam-bai' ? 'luyen-tap' : r === 'thi' ? 'thi-thu' : r);
  if (r === 'lam-bai' && PHIEN) veLam();
  else if (r === 'thi' && THI) veThi();
  else if ((m = r.match(/^bai-(\d+)-(\w+)$/)) && BAI[m[1] + '.' + m[2]]) veBai(m[1] + '.' + m[2]);
  else if ((m = r.match(/^chuong-(.+)$/)) && CH[m[1]]) veChuong(m[1]);
  else ({ 'trang-chu': veNha, 'lo-trinh': veLoTrinh, 'on-tap': veOnTap, 'luyen-tap': veLuyen, 'thi-thu': veThiThu, 'thong-ke': veThongKe, 'cau-sai': veCauSai, 'xep-hang': veXepHang, 'tro-li': veTroLi, 'tai-khoan': veTaiKhoan, them: veThem }[r] || veNha)();
  window.scrollTo(0, 0);
}
var link = function (b) { return '#bai-' + b.replace('.', '-'); };

/* ---------- Trang mở đầu và đăng nhập ---------- */
function veMoDau() {
  var so = CAUHOI.length, tf = CAUHOI.filter(function (q) { return q.k === 'tf'; }).length, bai = Object.keys(BAI).length;
  than('<section class="mo-dau"><div><div class="trai"><h1>Chinh phục Tin học THPT!</h1><p style="margin-top:12px">Học mỗi ngày, tiến bộ mỗi ngày.</p><div class="the-vao"><form id="fv"><div><label for="u">Tên đăng nhập</label><input id="u" autocomplete="username" autocapitalize="none" required></div><div><label for="mk">Mật khẩu</label><input id="mk" type="password" autocomplete="current-password" required></div><p class="loi" id="lv" role="alert"></p><button class="nut">Vào học</button></form>' +
    (THU ? '<p class="nho mo" style="margin:14px 0 8px">Tài khoản mẫu: hs01, mật khẩu 123456</p><button class="nut vang" id="thuNgay" style="width:100%">Học thử ngay</button>' : '<p class="nho mo" style="margin:14px 0 0">Tài khoản do giáo viên cấp. Quên mật khẩu thì hỏi giáo viên để được cấp lại.</p>') + '</div></div>' + tranhMoDau() + '</div></section>' +
    '<section class="rong"><div class="cot3"><div><h3>' + bai + ' bài học</h3><p>Lí thuyết ngắn gọn theo SGK, thẻ ghi nhớ và khung chạy thử mã HTML ngay trên trang.</p></div><div><h3>' + so.toLocaleString('vi-VN') + ' câu hỏi</h3><p>Trắc nghiệm, ' + tf + ' câu đúng sai bốn ý và câu tự luận có gợi ý, chia theo bài và mức độ.</p></div><div><h3>Lưu lại quá trình học</h3><p>Tiến độ, câu làm sai, điểm thi được lưu theo tài khoản. Đổi máy vẫn học tiếp được.</p></div></div><p style="margin-top:26px"><a class="nut phu" href="#giao-vien">Trang giáo viên</a></p><p class="nho mo">' + esc(CAUHINH.tenTruong) + '</p></section>');
  var vao = function (u, mk) { $('#lv').textContent = 'Đang đăng nhập…'; goi('vao', { u: u, mk: mk }).then(function (r) { if (!r.ok) { $('#lv').textContent = r.loi; return; } nhanGoi(r); location.hash = 'trang-chu'; ve(); if (r.doiMk) bao('Em nên đổi mật khẩu ở mục Tài khoản.'); }); };
  $('#fv').onsubmit = function (e) { e.preventDefault(); vao($('#u').value, $('#mk').value); };
  if (THU) $('#thuNgay').onclick = function () { vao('hs01', '123456'); };
}

/* ---------- Trang chủ ---------- */
function veNha() {
  var b = baiKe(LOP), y = yeu().slice(0, 3), hn = P.d[ngayVN(0)] || 0, mt = 50, ten = ND.hoTen.replace(/\s*\(mẫu\)/, '').split(' ').pop(), sai = cauSai().length;
  than('<div class="rong"><div class="dau"><h1>Chào ' + esc(ten) + '!</h1>' + soLieu() + '</div>' +
    '<section class="tiep"><div><h2>' + esc(BAI[b].ten) + '</h2>' + thanh(ptLop(LOP)) + '<p class="nho dam">Lớp ' + LOP + ': xong ' + ptLop(LOP) + '% · Hôm nay ' + hn + '/' + mt + ' điểm</p><a class="nut vang" href="' + link(b) + '">Học tiếp</a></div>' + bit() + '</section>' +
    '<div class="o4"><a href="#on-tap" style="--n:#e2f7ec">' + ic('sach') + '<b>Ôn tập</b></a><a href="#luyen-tap" style="--n:#e3f4ff">' + ic('but') + '<b>Luyện tập</b></a><a href="#thi-thu" style="--n:#fff3cf">' + ic('dongho') + '<b>Thi thử</b></a><a href="#cau-sai" style="--n:#ffe9e6">' + ic('lai') + '<b>Câu sai' + (sai ? ' (' + sai + ')' : '') + '</b></a></div>' +
    (y.length ? '<section class="can"><h2>Cần ôn thêm</h2>' + y.map(function (x) { return '<div class="dong"><div><b>' + esc(tenC(x.c)) + '</b><div class="nho mo">Lớp ' + x.c.k + ' · đúng ' + x.tl + '%</div></div><button class="nut be" data-yeu="' + x.c.id + '">Luyện</button></div>'; }).join('') + '</section>' : '') +
    '<section><div class="hang giua"><h2>Các chương</h2>' + tabLop() + '</div>' + dsChuong() + '</section></div>');
  noiTabLop(veNha); noiYeu();
}
/* Danh sách chương dùng chung cho Trang chủ và Ôn tập: cả dòng là một liên kết */
function dsChuong() { return chuongLop(LOP).map(function (c) { var t = tkCh(c.id); return '<a class="dong ch" href="#chuong-' + c.id + '"><div><b>' + esc(tenC(c)) + '</b><span class="nho mo">' + t.lam + '/' + t.tong + ' câu</span>' + thanh(t.pt, 'x') + '</div><b class="pt">' + t.pt + '%</b></a>'; }).join(''); }
function noiYeu() { $$('[data-yeu]').forEach(function (b) { b.onclick = function () { luyen(locUuTien(cauChuong(b.dataset.yeu)).slice(0, 10), tenC(CH[b.dataset.yeu])); }; }); }
function cauChuong(id) { var a = []; CH[id].bai.forEach(function (b) { a = a.concat(cauBai(b)); }); return a; }
/* Ưu tiên: câu sai, câu chưa làm, rồi câu đã đúng */
function locUuTien(ds) { return tron(ds).sort(function (a, b) { var f = function (q) { var x = P.q[q.id]; return !x ? 1 : x[2] ? 2 : 0; }; return f(a) - f(b); }); }

/* ---------- Lộ trình ---------- */
var MAU = [['#0f86cc', '#0a6197'], ['#1f9d63', '#13754a'], ['#d9603a', '#a94425'], ['#a8549e', '#7f3b77'], ['#148a93', '#0c666d'], ['#c2487a', '#93315a'], ['#4d74c9', '#365598']];
function veLoTrinh() {
  var ke = baiKe(LOP);
  than('<div class="rong"><div class="dau"><h1>Lộ trình</h1>' + tabLop() + '</div>' + chuongLop(LOP).map(function (c, i) {
    var m = MAU[i % MAU.length], X = [18, 78, 128, 78], n = c.bai.length + 1, d = '';
    for (var j = 0; j < n; j++) { var x = X[j % 4] + 35, y = j * 98 + 49; d += j ? 'C' + (X[(j - 1) % 4] + 35) + ' ' + (y - 40) + ' ' + x + ' ' + (y - 58) + ' ' + x + ' ' + y : 'M' + x + ' ' + y; }
    return '<section class="chuong" style="--m:' + m[0] + ';--md:' + m[1] + '"><div class="bang"><div><h3>' + esc(tenC(c)) + '</h3><span>' + c.bai.length + ' bài · ' + tkCh(c.id).pt + '%</span></div><a class="nut phu be" href="#chuong-' + c.id + '">Ôn</a></div><div class="duong"><svg><path d="' + d + '" fill="none" stroke="#dbeaf4" stroke-width="12" stroke-linecap="round"/></svg>' +
      c.bai.map(function (b, j) { var t = tkBai(b); return '<a class="nutb ' + (t.pt >= 100 ? 'xong' : t.pt || b === ke ? '' : 'chua') + (b === ke ? ' ke' : '') + '" style="--x:' + X[j % 4] + 'px" href="' + link(b) + '"><span class="tr">' + (t.pt >= 100 ? ic('tich') : j + 1) + '</span><span><b>' + esc(BAI[b].ten) + '</b><small>' + (t.pt >= 100 ? 'Đã xong' : t.pt ? t.pt + '%' : b === ke ? 'Học tiếp ở đây' : cauBai(b).length + ' câu hỏi') + (BAI[b].moi ? ' · Bài mới' : '') + '</small></span></a>'; }).join('') +
      '<button class="nutb" style="--x:' + X[(n - 1) % 4] + 'px;border:0;background:none;cursor:pointer;text-align:left;padding:0" data-kt="' + c.id + '"><span class="tr" style="border-radius:20px">' + ic('vm') + '</span><span><b>Kiểm tra chương</b><small>12 câu, 20 phút</small></span></button></div></section>';
  }).join('') + '</div>');
  noiTabLop(veLoTrinh); noiKT();
}
function noiKT() { $$('[data-kt]').forEach(function (b) { b.onclick = function () { var a = tron(cauChuong(b.dataset.kt)); batDauThi({ de: 'ch-' + b.dataset.kt, ten: 'Kiểm tra: ' + tenC(CH[b.dataset.kt]), phut: 20, q: a.filter(function (q) { return q.k === 'mc'; }).slice(0, 10).concat(a.filter(function (q) { return q.k === 'tf'; }).slice(0, 2)).map(function (q) { return q.id; }) }); }; }); }

/* ---------- Bài học ---------- */
function khoiLT(b) {
  return b.map(function (x) {
    if (x[0] === 'h') return '<h2>' + esc(x[1]) + '</h2>';
    if (x[0] === 'p') return '<p class="p">' + chu(x[1]) + '</p>';
    if (x[0] === 'n') return '<div class="nhacho"><b>Ghi nhớ.</b> ' + chu(x[1]) + '</div>';
    if (x[0] === 'w') return '<div class="luuy"><b>Lưu ý.</b> ' + chu(x[1]) + '</div>';
    if (x[0] === 'l') return '<ul>' + x[1].map(function (o) { return '<li>' + chu(o) + '</li>'; }).join('') + '</ul>';
    if (x[0] === 'i') return anh(x[1]);
    if (x[0] === 'c') return '<pre>' + esc(x[1]) + '</pre>';
    if (x[0] === 't') return '<div class="cuon"><table><tr>' + x[1][0].map(function (o) { return '<th>' + chu(o) + '</th>'; }).join('') + '</tr>' + x[1].slice(1).map(function (r) { return '<tr>' + r.map(function (o) { return '<td>' + chu(o) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    if (x[0] === 'x') return '<p class="nho mo" style="margin:12px 0 0">Sửa mã rồi xem kết quả hiện ngay.</p><div class="thuma"><textarea aria-label="Mã HTML" spellcheck="false">' + esc(x[1]) + '</textarea><iframe title="Kết quả" sandbox=""></iframe></div>';
    return '';
  }).join('');
}
function veBai(b) {
  var L = BAI[b], c = CH[BAICH[b]], t = tkBai(b), ds = cauBai(b), es = (THEOBAI[b] || []).filter(function (q) { return q.k === 'es'; }), i = c.bai.indexOf(b), sau = c.bai[i + 1];
  var the = L.cards.length ? L.cards : ds.filter(function (q) { return q.k === 'mc' && q.v === 1 && q.s.length === 1 && q.s[0].t.length < 110 && /\?$/.test(q.s[0].t) && !/nào (sau|dưới)|KHÔNG|SAI|phát biểu/i.test(q.s[0].t); }).slice(0, 6).map(function (q) { return [q.s[0].t, q.o[q.a]]; });
  than('<div class="rong bai"><a class="lui" href="#chuong-' + c.id + '">' + esc(tenC(c)) + '</a><h1>' + esc(L.ten) + '</h1><div class="hang tt">' + thanh(t.pt, 'x') + '<span class="nho mo">đúng ' + t.dung + '/' + t.tong + ' câu</span></div>' +
    '<div class="hang"><button class="nut" data-luyen>Luyện 10 câu</button>' + (the.length ? '<a class="nut phu" href="#" data-toi="the">Thẻ ghi nhớ</a>' : '') + (es.length ? '<a class="nut phu" href="#" data-toi="tl">Tự luận</a>' : '') + '</div>' +
    (L.cho ? '<p class="nhacho">Đang tải nội dung bài học…</p>' : '') + (L.goal.length ? '<details class="mt"><summary>Mục tiêu bài học</summary><ul>' + L.goal.map(function (g) { return '<li>' + chu(g) + '</li>'; }).join('') + '</ul></details>' : '') + khoiLT(L.b) +
    (the.length ? '<h2 id="the">Thẻ ghi nhớ</h2><div class="lat">' + the.map(function (x, j) { return '<button data-the="' + j + '">' + chu(x[0]) + '</button>'; }).join('') + '</div>' : '') +
    (es.length ? '<h2 id="tl">Tự luận</h2>' + es.map(function (q, j) { return '<div class="muc-d"><div class="de" style="font-size:17px">' + deBai(q) + '</div><label for="tl' + j + '">Bài làm của em</label><textarea id="tl' + j + '" data-tl="' + q.id + '"></textarea><details style="margin-top:10px"><summary class="dam" style="cursor:pointer;min-height:44px;padding-top:9px">Xem gợi ý đáp án</summary>' + doan(q.g) + '</details></div>'; }).join('') : '') +
    '<div class="hang" style="margin-top:32px">' + (P.l[b] ? '' : '<button class="nut vang" id="doc">Đã đọc xong (+15)</button>') + '<button class="nut" data-luyen>Luyện 10 câu</button>' + (sau ? '<a class="nut phu" href="' + link(sau) + '">Bài tiếp theo</a>' : '') + '</div></div>');
  $$('[data-luyen]').forEach(function (n) { n.onclick = function () { luyen(locUuTien(ds).slice(0, 10), L.ten); }; });
  $$('[data-toi]').forEach(function (n) { n.onclick = function (e) { e.preventDefault(); $('#' + n.dataset.toi).scrollIntoView({ behavior: 'smooth' }); }; });
  $$('[data-the]').forEach(function (n) { n.onclick = function () { var x = the[n.dataset.the], l = n.classList.toggle('lung'); n.innerHTML = chu(x[l ? 1 : 0]); }; });
  if ($('#doc')) $('#doc').onclick = function () { P.l[b] = 1; congXP(15); bao('Đã ghi nhận. Giờ luyện vài câu nhé!'); var y = scrollY; veBai(b); window.scrollTo(0, y); };
  $$('.thuma').forEach(function (n) { var a = $('textarea', n), f = $('iframe', n), g = function () { f.srcdoc = a.value; }; a.oninput = g; g(); });
  var nh = KHO.lay('tl_' + ND.u, {}); $$('[data-tl]').forEach(function (a) { a.value = nh[a.dataset.tl] || ''; a.oninput = function () { nh[a.dataset.tl] = a.value; KHO.dat('tl_' + ND.u, nh); }; });
}
var anh = function (u) { return /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+\/=]+$/.test(u) ? '<p><img class="hinh" alt="Hình trong bài" src="' + u + '"></p>' : ''; };
function doan(s) { return s.map(function (x) { return x.i ? anh(x.i) : x.c != null ? '<pre>' + esc(x.c) + '</pre>' : '<p>' + chu(x.t) + '</p>'; }).join(''); }
function deDai(q) { return q.s.reduce(function (n, x) { return n + (x.t || '').length; }, 0) > 160 ? ' dai' : ''; }
function deBai(q) { return doan(q.s); }

/* ---------- Ôn tập chương ---------- */
function veOnTap() { than('<div class="rong"><div class="dau"><h1>Ôn tập</h1>' + tabLop() + '</div>' + dsChuong() + '</div>'); noiTabLop(veOnTap); }
function veChuong(id) {
  var c = CH[id], t = tkCh(id), ds = cauChuong(id);
  var nho = []; c.bai.forEach(function (b) { BAI[b].b.forEach(function (x) { if (x[0] === 'n' || x[0] === 'w') nho.push(x[1]); }); });
  than('<div class="rong"><a class="lui" href="#on-tap">Lớp ' + c.k + '</a><h1>' + esc(tenC(c)) + '</h1><div class="hang tt">' + thanh(t.pt, 'x') + '<span class="nho mo">' + t.lam + '/' + t.tong + ' câu</span></div><div class="hang doi"><button class="nut" id="on">Ôn 15 câu</button><button class="nut vang" data-kt="' + id + '">Kiểm tra</button></div><div class="cot2"><section>' + c.bai.map(function (b) { var x = tkBai(b); return '<div class="dong"><div><a href="' + link(b) + '"><b>' + esc(BAI[b].ten) + '</b></a><div class="nho mo">đúng ' + x.dung + '/' + x.tong + ' câu</div></div><button class="nut phu be" data-b="' + b + '">Luyện</button></div>'; }).join('') + '</section><section>' + (nho.length ? '<h2>Ghi nhớ</h2>' + nho.slice(0, 8).map(function (x) { return '<div class="nhacho">' + chu(x) + '</div>'; }).join('') : '') + '</section></div></div>');
  $('#on').onclick = function () { luyen(locUuTien(ds).slice(0, 15), tenC(c)); };
  $$('[data-b]').forEach(function (n) { n.onclick = function () { luyen(locUuTien(cauBai(n.dataset.b)).slice(0, 10), BAI[n.dataset.b].ten); }; }); noiKT();
}

/* ---------- Luyện tập ---------- */
function veLuyen() {
  var L = KHO.lay('loc', { ch: '', k: '', v: '', tt: '', n: '10' });
  var sel = function (id, nhan, o) { return '<div><label for="' + id + '">' + nhan + '</label><select id="' + id + '">' + o.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (L[id] === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></div>'; };
  than('<div class="rong"><div class="dau"><h1>Luyện tập</h1>' + tabLop() + '</div><div class="loc">' + sel('ch', 'Chương', [['', 'Tất cả các chương']].concat(chuongLop(LOP).map(function (c) { return [c.id, tenC(c)]; }))) + sel('k', 'Dạng câu', [['', 'Cả hai dạng'], ['mc', 'Nhiều lựa chọn'], ['tf', 'Đúng sai 4 ý']]) + sel('v', 'Mức độ', [['', 'Mọi mức'], ['1', 'Biết'], ['2', 'Hiểu'], ['3', 'Vận dụng']]) + sel('tt', 'Trạng thái', [['', 'Tất cả'], ['moi', 'Chưa làm'], ['sai', 'Làm sai']]) + sel('n', 'Số câu', [['5', '5 câu'], ['10', '10 câu'], ['20', '20 câu'], ['40', '40 câu']]) + '</div><div class="hang"><button class="nut" id="bd">Bắt đầu</button><span id="so" class="mo"></span></div><h2 style="margin:30px 0 12px">Tạo 5 câu mới theo dạng</h2><div class="goiy">' + SINH.map(function (s) { return '<button class="nut phu be" data-sinh="' + s.id + '">' + esc(s.ten) + '</button>'; }).join('') + '</div></div>');
  var ds = [], tinh = function () {
    ['ch', 'k', 'v', 'tt', 'n'].forEach(function (i) { L[i] = $('#' + i).value; }); KHO.dat('loc', L); ds = [];
    chuongLop(LOP).forEach(function (c) { if (!L.ch || L.ch === c.id) ds = ds.concat(cauChuong(c.id)); });
    ds = ds.filter(function (q) { var x = P.q[q.id]; return (!L.k || q.k === L.k) && (!L.v || q.v === +L.v) && (!L.tt || (L.tt === 'moi' ? !x : x && !x[2])); });
    $('#so').textContent = ds.length + ' câu'; $('#bd').disabled = !ds.length;
  };
  $$('.loc select').forEach(function (s) { s.onchange = tinh; }); tinh();
  $('#bd').onclick = function () { luyen(locUuTien(ds).slice(0, +L.n), 'Luyện tập lớp ' + LOP); };
  noiSinh(); noiTabLop(veLuyen);
}
function noiSinh() { $$('[data-sinh]').forEach(function (b) { b.onclick = function () { sinhBai(b.dataset.sinh); }; }); }
function sinhBai(id) { var s = SINH.filter(function (x) { return x.id === id; })[0], a = []; for (var i = 0; i < 5; i++) a.push(s.tao()); luyen(a, s.ten, function () { sinhBai(id); }); }
function luyen(ds, ten, lai) {
  if (!ds.length) return bao('Chưa có câu phù hợp.');
  PHIEN = { ds: ds, ten: ten, i: 0, dung: 0, xp0: xpTong(), sai: [], ve: location.hash || '#trang-chu', lai: lai };
  if (PHIEN.ve === '#lam-bai') PHIEN.ve = '#luyen-tap';
  if (location.hash === '#lam-bai') veLam(); else location.hash = 'lam-bai';
}
var CAI = 'ABCD';
function veLam() {
  var S = PHIEN, q = S.ds[S.i]; document.body.classList.add('an-duoi');
  if (!q) return veKet();
  var tt = q.k === 'mc' ? tron([0, 1, 2, 3]) : null, tl = q.k === 'mc' ? null : [null, null, null, null];
  than('<div class="lam"><div class="tren"><button class="x-dong" aria-label="Thoát luyện tập">✕</button>' + thanh(100 * S.i / S.ds.length) + '<b>' + (S.i + 1) + '/' + S.ds.length + '</b></div><p class="nho mo tenb">' + esc(BAI[q.l].ten) + ' · ' + MUC[q.v] + '</p><div class="de' + deDai(q) + '">' + deBai(q) + '</div>' +
    (tt ? '<div class="pa">' + tt.map(function (o, j) { return '<button data-o="' + o + '" aria-pressed="false"><i>' + CAI[j] + '</i><span>' + esc(q.o[o]) + '</span></button>'; }).join('') + '</div>' : yDS(q, tl)) + '</div><div class="chan"><div><div class="giai"></div><button class="nut" id="kt" disabled>Kiểm tra</button></div></div>');
  $('.x-dong').onclick = function () { location.hash = S.ve; };
  var kt = $('#kt');
  if (tt) $$('.pa button').forEach(function (b) { b.onclick = function () { tl = +b.dataset.o; $$('.pa button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); kt.disabled = false; }; });
  else noiDS(function (y, v) { tl[y] = v; kt.disabled = tl.indexOf(null) >= 0; });
  kt.onclick = function () {
    var d = tt ? tl === q.a : tl.every(function (x, j) { return x === q.a[j]; }), soY = tt ? 0 : tl.filter(function (x, j) { return x === q.a[j]; }).length;
    ghiCau(q, d); if (d) S.dung++; else S.sai.push(q);
    $$('.pa button').forEach(function (b) { b.disabled = true; if (+b.dataset.o === q.a) b.classList.add('d'); else if (+b.dataset.o === tl) b.classList.add('s'); });
    $$('.y').forEach(function (n, j) { n.classList.add(tl[j] === q.a[j] ? 'd' : 's'); $$('button', n).forEach(function (b) { b.disabled = true; }); });
    var g = tt ? 'Đáp án: ' + q.o[q.a] : 'Đáp án: ' + q.a.map(function (x, j) { return 'abcd'[j] + ') ' + (x ? 'Đúng' : 'Sai'); }).join(', ');
    $('.chan').classList.add(d ? 'd' : 's');
    $('.giai').innerHTML = '<b class="kq">' + (d ? 'Chính xác!' : tt ? 'Chưa đúng' : 'Em đúng ' + soY + '/4 ý') + '</b>' + (d ? '' : '<div class="dam">' + chu(g) + '</div>') + (q.e ? '<div>' + chu(q.e) + '</div>' : '') + (d ? '' : '<a href="' + link(q.l) + '" target="_blank" rel="noopener">Xem lại lí thuyết</a>');
    kt.outerHTML = '<button class="nut" id="tiep">Tiếp tục</button>'; $('#tiep').focus(); $('#tiep').onclick = function () { S.i++; veLam(); window.scrollTo(0, 0); };
  };
}
function yDS(q, tl) { return q.i.map(function (y, j) { return '<div class="y" data-y="' + j + '"><div><b>' + 'abcd'[j] + ')</b> ' + chu(y) + '</div><div class="ds"><button data-v="1" aria-pressed="' + (tl[j] === 1) + '">Đúng</button><button data-v="0" aria-pressed="' + (tl[j] === 0) + '">Sai</button></div></div>'; }).join(''); }
function noiDS(f) { $$('.y').forEach(function (n) { $$('button', n).forEach(function (b) { b.onclick = function () { $$('button', n).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); f(+n.dataset.y, +b.dataset.v); }; }); }); }
function veKet() {
  var S = PHIEN, n = S.ds.length, p = Math.round(100 * S.dung / n), bai = {}; S.sai.forEach(function (q) { bai[q.l] = 1; });
  than('<div class="lam ket">' + bit(p >= 50 ? 'vui' : 'nghi') + '<h1>' + (p >= 80 ? 'Xuất sắc!' : p >= 50 ? 'Làm tốt lắm!' : 'Cố thêm chút nữa nhé!') + '</h1><p class="diem">' + S.dung + '/' + n + '</p><p>' + esc(S.ten) + ' · đúng ' + p + '% · +' + (xpTong() - S.xp0) + ' điểm</p>' +
    (S.sai.length ? '<p>Nên đọc lại: ' + Object.keys(bai).slice(0, 4).map(function (b) { return '<a href="' + link(b) + '">' + esc(BAI[b].ten) + '</a>'; }).join('; ') + '</p>' : '') + '<div class="hang" style="justify-content:center;margin-top:20px">' + (S.sai.length ? '<button class="nut vang" id="ls">Làm lại ' + S.sai.length + ' câu sai</button>' : '') + (S.lai ? '<button class="nut" id="ll">5 câu mới</button>' : '') + '<a class="nut phu" href="' + S.ve + '">Quay lại</a></div></div>');
  if ($('#ls')) $('#ls').onclick = function () { luyen(S.sai, S.ten); }; if ($('#ll')) $('#ll').onclick = S.lai;
  dongBo();
}

/* ---------- Thi thử ---------- */
var nhipThi = null;
function veThiThu() {
  var dang = KHO.lay('thi_' + ND.u, null), dh = KHO.lay('dh_' + ND.u, CFG.dh === 'CS' ? 'CS' : 'ICT');
  var cao = function (id) { var x = KQ.filter(function (k) { return k.de === id; }).map(function (k) { return +k.diem; }); return x.length ? ' · cao nhất ' + so2(Math.max.apply(null, x)) : ''; };
  var tu = DETAO.filter(function (d) { return d.k === LOP; }), co = DETHI.filter(function (d) { return (d.k || '12') === LOP; }), kq = bangKQ(8);
  than('<div class="rong"><div class="dau"><h1>Thi thử</h1>' + tabLop() + '</div>' + (dang ? '<div class="nhacho hang"><b style="flex:1">Đang làm dở: ' + esc(dang.ten) + '</b><button class="nut be" id="lamtiep">Làm tiếp</button></div>' : '') +
    (LOP === '12' ? '<section class="tiep"><div><h2>Thi tốt nghiệp</h2><p>24 câu trắc nghiệm, 4 câu đúng sai, 50 phút. Mỗi lần một đề mới.</p><div class="hang"><select id="dh" aria-label="Phần riêng theo định hướng"><option value="ICT">Tin học ứng dụng</option><option value="CS"' + (dh === 'CS' ? ' selected' : '') + '>Khoa học máy tính</option></select><button class="nut vang" id="tn">Vào thi</button></div></div>' + bit('nghi') + '</section>' : '') +
    '<div class="cot2"><section>' + tu.map(function (d) { return '<div class="dong"><div><b>' + esc(d.ten) + '</b><div class="nho mo">' + esc(d.pv) + cao(d.id) + '</div></div><button class="nut be" data-tao="' + d.id + '">Vào thi</button></div>'; }).join('') + co.map(function (d) { return '<div class="dong"><div><b>' + esc(d.ten) + '</b><div class="nho mo">' + d.q.length + ' câu · ' + d.phut + ' phút' + cao(d.id) + '</div></div><button class="nut be" data-de="' + d.id + '">Vào thi</button></div>'; }).join('') + '</section><section>' + (KQ.length ? '<h2>Bài đã làm</h2>' + kq : '') + '</section></div></div>');
  if ($('#tn')) $('#tn').onclick = function () { KHO.dat('dh_' + ND.u, $('#dh').value); batDauThi(taoDeTN($('#dh').value)); };
  $$('[data-de]').forEach(function (b) { b.onclick = function () { var d = DETHI.filter(function (x) { return x.id === b.dataset.de; })[0]; batDauThi({ de: d.id, ten: d.ten, phut: d.phut, q: d.q, ng: d.ng }); }; });
  $$('[data-tao]').forEach(function (b) { b.onclick = function () { batDauThi(taoDe(DETAO.filter(function (x) { return x.id === b.dataset.tao; })[0])); }; });
  if (dang) $('#lamtiep').onclick = function () { THI = dang; location.hash = 'thi'; }; noiTabLop(veThiThu); noiXem();
}
/* Ghép đề lớp 10, 11: chia đều câu cho các bài trong phạm vi, 10 câu biết, 9 câu hiểu, 5 câu vận dụng, 4 câu đúng sai */
function taoDe(d) {
  var bai = d.bai.filter(function (b) { return b !== '*' && BAI[b]; }); if (d.bai.indexOf('*') >= 0) CHUONG.forEach(function (c) { if (c.k === d.k && c.dh && hien(c)) bai = bai.concat(c.bai); });
  var kho = {}, lay = function (k, v, n, r) { var dem = 0, ds = [], hang = tron(bai); hang.forEach(function (b) { kho[b] = kho[b] || tron(cauBai(b)); }); for (var g = 0; g < 40 && dem < n; g++) for (var i = 0; i < hang.length && dem < n; i++) { var q = kho[hang[i]].filter(function (x) { return x.k === k && (!v || x.v === v) && r.indexOf(x.id) < 0 && ds.indexOf(x.id) < 0; })[0]; if (q) { ds.push(q.id); dem++; } } return ds; };
  var r = []; [[1, 10], [2, 9], [3, 5]].forEach(function (x) { r = r.concat(lay('mc', x[0], x[1], r)); }); if (r.length < 24) r = r.concat(lay('mc', 0, 24 - r.length, r));
  return { de: d.id, ten: d.ten + ' lớp ' + d.k, phut: 50, q: r.concat(lay('tf', 0, 4, r)) };
}
var so2 = function (n) { return (Math.round(n * 100) / 100).toLocaleString('vi-VN'); };
function bangKQ(n) { var a = KQ.slice(-n).reverse(); return a.length ? a.map(function (k) { return '<div class="dong"><div><b>' + esc(k.tenDe) + '</b><div class="nho mo">' + esc(String(k.tg).slice(0, 16)) + ' · ' + Math.round(k.giay / 60) + ' phút</div></div><b style="font:700 22px var(--tieu)">' + so2(+k.diem) + '</b><button class="nut phu be" data-xem="' + esc(k.ma) + '">Xem</button></div>'; }).join('') : '<p class="mo">Chưa có bài thi nào.</p>'; }
function noiXem() { $$('[data-xem]').forEach(function (b) { b.onclick = function () { var k = KQ.filter(function (x) { return x.ma === b.dataset.xem; })[0], w = {}; try { w = typeof k.baiLam === 'string' ? JSON.parse(k.baiLam) : k.baiLam; } catch (e) {} if (!w.q) return bao('Bài này không lưu chi tiết.'); THI = { de: k.de, ten: k.tenDe, q: w.q, tl: w.tl, xong: { diem: +k.diem, tnDung: k.tnDung, yDung: k.yDung, giay: +k.giay } }; location.hash = 'thi'; }; }); }
/* Đề tốt nghiệp: phần chung lấy ở mọi chương chung, phần riêng theo định hướng; không phụ thuộc chương giáo viên ẩn */
function taoDeTN(dh) {
  var lay = function (ch, k, v, n, bo) { var a = []; ch.forEach(function (c) { a = a.concat(cauChuong(c)); }); return tron(a.filter(function (q) { return q.k === k && (!v || q.v === v) && bo.indexOf(q.id) < 0; })).slice(0, n).map(function (q) { return q.id; }); };
  var id = function (k) { return CHUONG.filter(function (c) { return c.k === k && !c.dh; }).map(function (c) { return c.id; }); }, r = [];
  var web = ['c12-4', 'c12-5'], mang = ['c12-1', 'c12-2', 'c12-3', 'c12-6'];
  [[mang, 1, 5], [web, 1, 4], [['c11-1', 'c11-4', 'c10-1'], 1, 1], [mang, 2, 3], [web, 2, 3], [['c11-4'], 2, 1], [id('10'), 2, 1], [web, 3, 3], [mang, 3, 1], [['c11-4', 'c10-5'], 3, 1], [['c10-1'], 3, 1]].forEach(function (x) { r = r.concat(lay(x[0], 'mc', x[1], x[2], r)); });
  while (r.length < 24) r = r.concat(lay(id('12'), 'mc', 0, 24 - r.length, r));
  var t = lay(['c12-2'], 'tf', 0, 1, r).concat(lay(['c11-4'], 'tf', 0, 1, r));
  t = t.concat(dh === 'CS' ? lay(['c12-8'], 'tf', 0, 1, r).concat(lay(['c11-8'], 'tf', 0, 1, r)) : lay(['c12-4', 'c12-5', 'c12-7'], 'tf', 0, 1, r).concat(lay(['c11-6'], 'tf', 0, 1, r)));
  return { de: 'TN-' + dh, ten: 'Thi tốt nghiệp (' + (dh === 'CS' ? 'Khoa học máy tính' : 'Tin học ứng dụng') + ')', phut: 50, q: r.concat(t) };
}
function batDauThi(d) {
  var bd = function () { var n = d.q.length; THI = { de: d.de, ten: d.ten, phut: d.phut, q: d.q, tl: d.q.map(function () { return null; }), sao: {}, i: 0, bd: Date.now(), het: Date.now() + d.phut * 60000, ma: ND.u + '-' + Date.now().toString(36) }; luuThi(); dongHop(); if (location.hash === '#thi') veThi(); else location.hash = 'thi'; };
  var dang = KHO.lay('thi_' + ND.u, null);
  hop('<h2>' + esc(d.ten) + '</h2><p style="margin-top:10px">' + d.q.length + ' câu, ' + d.phut + ' phút. Bài được lưu sau mỗi lần chọn.' + (d.ng ? ' <span class="mo">' + esc(d.ng) + '.</span>' : '') + (dang ? ' <b>Bài đang làm dở (' + esc(dang.ten) + ') sẽ bị bỏ.</b>' : '') + '</p><div class="hang"><button class="nut" id="b1">Bắt đầu</button><button class="nut phu" id="b2">Để sau</button></div>');
  $('#b1').onclick = bd; $('#b2').onclick = dongHop;
}
function luuThi() { KHO.dat('thi_' + ND.u, THI); }
var daTL = function (x) { return x != null && (typeof x === 'number' || (x.length === 4 && x.every(function (y) { return y === 0 || y === 1; }))); };
function chamCau(q, t) { if (q.k === 'mc') return t === q.a ? 1 : 0; return (t || []).filter(function (x, j) { return x === q.a[j]; }).length; }
function veThi() {
  var T = THI, X = T.xong, i = T.i || 0; document.body.classList.add('an-duoi');
  var ds = T.q.map(function (id) { return Q[id]; }); if (ds.some(function (q) { return !q; })) { bao('Đề này đã thay đổi câu hỏi nên không xem lại được.'); KHO.bo('thi_' + ND.u); location.hash = 'thi-thu'; return; }
  var q = ds[i], t = T.tl[i], n1 = ds.filter(function (x) { return x.k === 'mc'; }).length;
  than('<div class="rong"><div class="thi"><div>' + (X && !i ? '<div class="nhacho"><b style="font:700 34px var(--tieu)">' + so2(X.diem) + ' điểm</b><br>Phần I đúng ' + esc(X.tnDung) + ' câu, Phần II đúng ' + esc(X.yDung) + ' ý, làm trong ' + Math.max(1, Math.round(X.giay / 60)) + ' phút. ' + (X.diem >= 8 ? 'Em nắm bài rất chắc!' : X.diem >= 5 ? 'Khá ổn, xem lại các ô đỏ nhé.' : 'Em nên ôn lại lí thuyết trước khi thi tiếp.') + '</div>' : '') +
    '<p class="soc"><b>' + (q.k === 'mc' ? 'Câu ' + (i + 1) : 'Đúng sai, câu ' + (i - n1 + 1)) + '</b><span class="nho mo">' + esc(T.ten) + '</span></p><div class="de' + deDai(q) + '">' + deBai(q) + '</div>' +
    (q.k === 'mc' ? '<div class="pa">' + q.o.map(function (o, j) { return '<button data-o="' + j + '" aria-pressed="' + (t === j) + '"' + (X ? ' disabled class="' + (j === q.a ? 'd' : j === t ? 's' : '') + '"' : '') + '><i>' + CAI[j] + '</i><span>' + esc(o) + '</span></button>'; }).join('') + '</div>' : yDS(q, t || [])) +
    (X ? '<div class="nhacho"><b>' + (!daTL(t) && q.k === 'mc' ? 'Em chưa trả lời câu này. ' : '') + 'Đáp án: ' + (q.k === 'mc' ? CAI[q.a] : q.a.map(function (x, j) { return 'abcd'[j] + ') ' + (x ? 'Đúng' : 'Sai'); }).join(', ')) + '</b><br>' + (q.e ? chu(q.e) + '<br>' : '') + '<a href="' + link(q.l) + '" target="_blank" rel="noopener">Lí thuyết: ' + esc(BAI[q.l].ten) + '</a></div>' : '') +
    '<div class="hang dieu"><button class="nut phu" id="tr"' + (i ? '' : ' disabled') + '>Câu trước</button><button class="nut" id="sa"' + (i < ds.length - 1 ? '' : ' disabled') + '>Câu sau</button>' + (X ? '' : '<button class="nut phu" id="co">' + (T.sao[i] ? 'Bỏ dấu' : 'Đánh dấu') + '</button>') + '</div></div>' +
    '<aside' + (X ? ' class="xem"' : '') + '>' + (X ? '' : '<div class="dong-ho" id="dh" role="timer" aria-label="Thời gian còn lại"></div>') + '<details class="ph"' + (innerWidth > 900 ? ' open' : '') + '><summary>' + (X ? 'Xem từng câu' : 'Đã làm ' + T.tl.filter(daTL).length + '/' + ds.length) + '</summary><div class="phieu">' + ds.map(function (x, j) { var c = X ? (chamCau(x, T.tl[j]) === (x.k === 'mc' ? 1 : 4) ? 'dd' : 'ss') : daTL(T.tl[j]) ? 'co' : ''; return '<button data-c="' + j + '" class="' + c + (j === i ? ' nay' : '') + (!X && T.sao[j] ? ' co-sao' : '') + '" aria-label="Câu ' + (j + 1) + '">' + (x.k === 'mc' ? j + 1 : 'Đ' + (j - n1 + 1)) + '</button>'; }).join('') + '</div>' + (X ? '' : '<p class="nho">Viền vàng là câu đánh dấu, Đ là câu đúng sai.</p>') + '</details>' + (X ? '<a class="nut" href="#thi-thu">Xong</a>' : '<button class="nut vang" id="nop">Nộp bài</button>') + '</aside></div></div>');
  var di = function (j) { T.i = j; if (!X) luuThi(); veThi(); window.scrollTo(0, 0); };
  $('#tr').onclick = function () { di(i - 1); }; $('#sa').onclick = function () { di(i + 1); }; $$('[data-c]').forEach(function (b) { b.onclick = function () { di(+b.dataset.c); }; });
  if (X) { $$('.y').forEach(function (n, j) { n.classList.add(t && t[j] === q.a[j] ? 'd' : 's'); $$('button', n).forEach(function (b) { b.disabled = true; }); }); return; }
  $('.ph').ontoggle = function () { T.moPhieu = this.open; };
  var danh = function () { $('.ph summary').textContent = 'Đã làm ' + T.tl.filter(daTL).length + '/' + ds.length; var b = $('[data-c="' + i + '"]'); b.classList.toggle('co', daTL(T.tl[i])); };
  $$('.pa button').forEach(function (b) { b.onclick = function () { T.tl[i] = +b.dataset.o; $$('.pa button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); luuThi(); danh(); }; });
  if (q.k === 'tf') noiDS(function (y, v) { T.tl[i] = T.tl[i] || [null, null, null, null]; T.tl[i][y] = v; luuThi(); danh(); });
  $('#co').onclick = function () { T.sao[i] = !T.sao[i]; luuThi(); veThi(); };
  $('#nop').onclick = function () { var c = ds.length - T.tl.filter(daTL).length; hop('<h2>Nộp bài?</h2><p style="margin-top:10px">' + (c ? 'Em còn ' + c + ' câu chưa làm xong.' : 'Em đã làm hết các câu.') + '</p><div class="hang"><button class="nut vang" id="b1">Nộp bài</button><button class="nut phu" id="b2">Làm tiếp</button></div>'); $('#b1').onclick = nopThi; $('#b2').onclick = dongHop; };
  var nhip = function () { var s = Math.max(0, Math.round((T.het - Date.now()) / 1000)), e = $('#dh'); if (e) { e.textContent = thHai(s / 60 | 0) + ':' + thHai(s % 60); e.classList.toggle('gap', s < 300); } if (!s && THI === T && !T.xong) { bao('Hết giờ, bài đã được nộp.'); nopThi(); } };
  clearInterval(nhipThi); nhipThi = setInterval(nhip, 1000); nhip();
}
function diemThi(ds, tl) { var m = 0, y = 0, d = 0, max = 0, nm = 0, nt = 0; ds.forEach(function (q, j) { var c = chamCau(q, tl[j]); if (q.k === 'mc') { nm++; m += c; d += c * .25; max += .25; } else { nt++; y += c; d += [0, .1, .25, .5, 1][c]; max += 1; } }); return { diem: Math.round(1000 * d / max) / 100, tnDung: m + '/' + nm, yDung: y + '/' + nt * 4 }; }
function nopThi() {
  clearInterval(nhipThi); dongHop(); var T = THI, ds = T.q.map(function (i) { return Q[i]; }), r = diemThi(ds, T.tl); r.giay = Math.min(T.phut * 60, Math.round((Date.now() - T.bd) / 1000)); T.xong = r; T.i = 0;
  ds.forEach(function (q, j) { if (daTL(T.tl[j])) { var x = P.q[q.id] || [0, 0, 0], c = chamCau(q, T.tl[j]) === (q.k === 'mc' ? 1 : 4); P.q[q.id] = [x[0] + c, x[1] + !c, +c]; } });
  congXP(10 + Math.round(r.diem * 10));
  var b = { ma: T.ma, tg: gioVN(), de: T.de, tenDe: T.ten, diem: r.diem, tnDung: r.tnDung, yDung: r.yDung, giay: r.giay, baiLam: { q: T.q, tl: T.tl } };
  KQ.push(b); KHO.dat('kq_' + ND.u, KQ); KHO.dat('cho_' + ND.u, KHO.lay('cho_' + ND.u, []).concat(b)); KHO.bo('thi_' + ND.u);
  dongBo(); veThi(); window.scrollTo(0, 0);
}

/* ---------- Thống kê ---------- */
function huyHieu() {
  var t = tomTat(), cao = KQ.reduce(function (a, k) { return Math.max(a, +k.diem); }, 0);
  return [['Khởi động', 'Làm câu đầu tiên', t.soCau >= 1], ['Chăm chỉ', 'Trả lời 100 lượt câu hỏi', t.soCau >= 100], ['Bền bỉ', 'Trả lời 500 lượt câu hỏi', t.soCau >= 500], ['Ba ngày liền', 'Học 3 ngày liên tiếp', t.chuoi >= 3], ['Tuần vàng', 'Học 7 ngày liên tiếp', t.chuoi >= 7], ['Xong bài đầu', 'Hoàn thành 1 bài học', t.soBai >= 1], ['Vững kiến thức', 'Hoàn thành 10 bài học', t.soBai >= 10], ['Sĩ tử', 'Nộp một bài thi thử', KQ.length >= 1], ['Điểm giỏi', 'Đạt từ 8 điểm một bài thi', cao >= 8], ['Nghìn điểm', 'Tích luỹ 1000 điểm', t.xp >= 1000]];
}
function veThongKe() {
  var t = tomTat(), d = [], max = 10; for (var i = 13; i >= 0; i--) { var k = ngayVN(i), v = P.d[k] || 0; d.push([k, v]); max = Math.max(max, v); }
  var y = yeu();
  than('<div class="rong"><div class="dau"><h1>Thống kê</h1>' + tabLop() + '</div><div class="bon"><div><b>' + t.soCau + '</b>lượt trả lời</div><div><b>' + (t.soCau ? Math.round(100 * t.soDung / t.soCau) : 0) + '%</b>trả lời đúng</div><div><b>' + t.chuoi + '</b>ngày liên tiếp</div><div><b>' + t.xp + '</b>tổng điểm</div></div>' +
    '<div class="cot2"><section><h2>14 ngày qua</h2><div class="cot14" role="img" aria-label="Biểu đồ điểm mỗi ngày">' + d.map(function (x) { return '<div title="' + x[0] + ': ' + x[1] + ' điểm">' + (x[1] || '') + '<i class="' + (x[1] ? '' : 'k') + '" style="height:' + Math.round(72 * x[1] / max) + '%"></i>' + (+x[0].slice(8)) + '</div>'; }).join('') + '</div><h2 style="margin-top:26px">Tỉ lệ đúng theo chương</h2>' + chuongLop(LOP).map(function (c) { var x = tkCh(c.id), n = x.r + x.w, p = n ? Math.round(100 * x.r / n) : 0; return '<div class="tl"><span>' + esc(tenC(c)) + '</span>' + thanh(p, 'x') + '<span>' + (n ? p + '%' : 'chưa làm') + '</span></div>'; }).join('') + '</section>' +
    '<section><h2>Cần ôn thêm</h2>' + (y.length ? y.slice(0, 5).map(function (x) { return '<div class="dong"><div><b>' + esc(tenC(x.c)) + '</b><div class="nho mo">Lớp ' + x.c.k + ' · đúng ' + x.tl + '% trên ' + x.n + ' lượt</div></div><button class="nut be" data-yeu="' + x.c.id + '">Luyện</button></div>'; }).join('') : '<p class="mo">Chưa có chương nào dưới 80%.</p>') + '' + (KQ.length ? '<h2 style="margin-top:26px">Bài thi gần đây</h2>' + bangKQ(6) : '') + '</section></div><h2 style="margin:30px 0 12px">Huy hiệu</h2><div class="hh">' + huyHieu().map(function (h) { return '<div class="' + (h[2] ? '' : 'khoa') + '">' + (h[2] ? ic('cup') : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3" fill="#a9bdcb"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#a9bdcb" stroke-width="2.500"/></svg>') + '<b>' + h[0] + '</b>' + h[1] + '</div>'; }).join('') + '</div></div>');
  noiTabLop(veThongKe); noiYeu(); noiXem();
}
function veCauSai() {
  var a = cauSai(), n = {}; a.forEach(function (q) { n[q.l] = (n[q.l] || 0) + 1; });
  than('<div class="rong"><h1>Câu làm sai</h1>' + (a.length ? '<p style="margin-top:10px">Làm đúng thì câu tự rời khỏi danh sách.</p><button class="nut vang" id="all">Làm lại ' + Math.min(20, a.length) + ' trong ' + a.length + ' câu</button><div style="margin-top:18px">' + Object.keys(n).sort(function (x, y) { return n[y] - n[x]; }).map(function (b) { return '<div class="dong"><div><a href="' + link(b) + '"><b>' + esc(BAI[b].ten) + '</b></a><div class="nho mo">Lớp ' + b.split('.')[0] + ' · ' + n[b] + ' câu sai</div></div><button class="nut be" data-b="' + b + '">Làm lại</button></div>'; }).join('') + '</div>' : '<p style="margin:12px 0 18px">Hiện không có câu nào sai. Luyện thêm để kiểm tra mình nhé!</p><a class="nut" href="#luyen-tap">Luyện trắc nghiệm</a>') + '</div>');
  if (a.length) $('#all').onclick = function () { luyen(tron(a).slice(0, 20), 'Làm lại câu sai'); };
  $$('[data-b]').forEach(function (b) { b.onclick = function () { luyen(tron(a.filter(function (q) { return q.l === b.dataset.b; })), 'Câu sai: ' + BAI[b.dataset.b].ten); }; });
}
function veXepHang() {
  than('<div class="rong"><h1>Xếp hạng tuần</h1><p style="margin-top:8px" class="mo">Đang tải…</p></div>');
  dongBo().then(function () { return goi('xepHang', { the: THE, tuan: tuanNay() }); }).then(function (r) {
    if (location.hash !== '#xep-hang' || !ND) return;
    than('<div class="rong"><h1>Xếp hạng tuần</h1><p style="margin:8px 0 16px" class="mo">Lớp ' + esc(ND.lop) + ', tính từ thứ Hai.</p>' + (r.ok ? r.bang.map(function (x, i) { return '<div class="hang-ten' + (x.em ? ' em' : '') + '"><b>' + (i + 1) + '</b><b>' + esc(x.hoTen) + '' + '</b><span class="so"><span>' + ic('lua') + x.chuoi + '</span><span>' + ic('sao') + x.xp + '</span></span></div>'; }).join('') : '<p>' + esc(r.loi) + '</p>') + '</div>');
  });
}

/* ---------- Trợ lí Bit: tìm trong lí thuyết và ngân hàng câu hỏi của website ---------- */
var CHAT = [];
var BOTU = ' la gi cua va cac nhung mot cho trong co khong nhu the nao hay em toi voi duoc khi de thi mat voi ve su dung hoi giai thich ban cho biet hieu may tai sao vi phan biet khac nhau '.split(' ');
var tu = function (s) { return thKhongDau(s).split(/[^a-z0-9#+]+/).filter(function (x) { return x && BOTU.indexOf(x) < 0; }); };
function timLT(s) {
  if (!CHIMUC) { CHIMUC = []; Object.keys(BAI).forEach(function (b) { var L = BAI[b], m = null; L.b.forEach(function (x) { if (x[0] === 'h') { m = { b: b, h: x[1], x: [] }; CHIMUC.push(m); } else if (m && x[0] !== 'i') m.x.push(x); }); }); CHIMUC.forEach(function (m) { m.h1 = ' ' + tu(m.h + ' ' + BAI[m.b].ten).join(' ') + ' '; m.t1 = ' ' + tu(m.x.map(function (x) { return x[0] === 't' ? x[1].map(function (r) { return r.join(' '); }).join(' ') : x[0] === 'l' ? x[1].join(' ') : x[1]; }).join(' ')).join(' ') + ' '; }); }
  var w = tu(s), n = CHIMUC.length, idf = {}; if (!w.length) return [];
  w.forEach(function (x) { var d = CHIMUC.filter(function (m) { return (m.h1 + m.t1).indexOf(' ' + x + ' ') >= 0; }).length; idf[x] = d ? Math.log(1 + n / d) : 0; });
  return CHIMUC.map(function (m) { var d = 0; w.forEach(function (x, i) { var k = ' ' + x + ' '; if (m.h1.indexOf(k) >= 0) d += 2.5 * idf[x]; if (m.t1.indexOf(k) >= 0) d += idf[x]; if (i && m.t1.indexOf(' ' + w[i - 1] + k) >= 0) d += 1.5 * idf[x]; }); return { m: m, d: d }; }).filter(function (x) { return x.d > 2.2; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 2);
}
function traLoi(s) {
  var k = thKhongDau(s);
  if (/yeu|lo hong|on gi|hoc gi/.test(k)) { var y = yeu(); return y.length ? '<p>Theo kết quả làm bài, em nên ôn:</p>' + y.slice(0, 3).map(function (x) { return '<p><b>' + esc(tenC(x.c)) + '</b> (đúng ' + x.tl + '%) <a href="#chuong-' + x.c.id + '">Ôn chương này</a></p>'; }).join('') : '<p>Bit chưa đủ dữ liệu để tìm điểm yếu. Em hãy làm ít nhất 5 câu ở mỗi chương. Bài nên học tiếp: <a href="' + link(baiKe(LOP)) + '">' + esc(BAI[baiKe(LOP)].ten) + '</a>.</p>'; }
  var r = timLT(s);
  if (!r.length) return '<p>Bit chưa tìm thấy nội dung này trong các bài học. Em thử dùng từ khoá trong bài, ví dụ: khoá ngoài, colspan, địa chỉ IP.</p>';
  return r.map(function (x) { var c = 0; return '<p style="margin-top:6px"><b style="font:700 18px var(--tieu)">' + esc(x.m.h) + '</b></p>' + khoiLT(x.m.x.filter(function (z) { return z[0] !== 'x' && c++ < 4; })) + '<p><a href="' + link(x.m.b) + '">Mở ' + esc(BAI[x.m.b].ten) + ' (lớp ' + x.m.b.split('.')[0] + ')</a></p>'; }).join('');
}
function veTroLi() {
  than('<div class="rong bai"><h1>Trợ lí Bit</h1><div class="chat" aria-live="polite">' + (CHAT.length ? CHAT.map(function (c) { return '<div class="' + (c.em ? 'em' : '') + '">' + c.h + '</div>'; }).join('') : '<div>Bit tra cứu trong các bài học ở đây. Thử hỏi: “khoá ngoài là gì”, “switch và router”, “em yếu phần nào”.</div>') + '</div><form id="fh" class="hang"><input id="hoi" aria-label="Câu hỏi của em" placeholder="Nhập câu hỏi…" style="flex:1 1 200px;width:auto" autocomplete="off" required><button class="nut">Hỏi Bit</button></form><h2 style="margin-bottom:12px">Tạo 5 câu mới theo dạng</h2><div class="goiy">' + SINH.map(function (s) { return '<button class="nut phu be" data-sinh="' + s.id + '">' + esc(s.ten) + '</button>'; }).join('') + '</div></div>');
  noiSinh(); $('#fh').onsubmit = function (e) { e.preventDefault(); var s = $('#hoi').value.trim(); if (!s) return; CHAT.push({ em: 1, h: esc(s) }, { h: traLoi(s) }); veTroLi(); $('#hoi').focus(); var c = $$('.chat>div'); c[c.length - 2].scrollIntoView({ block: 'start' }); };
}

/* ---------- Tài khoản ---------- */
function veThem() { than('<div class="rong"><h1>' + esc(ND.hoTen) + '</h1>' + soLieu() + '<div class="luoi">' + MENU.filter(function (m) { return ['on-tap', 'thong-ke', 'cau-sai', 'xep-hang', 'tro-li', 'tai-khoan'].indexOf(m[0]) >= 0; }).map(function (m) { return '<a href="#' + m[0] + '">' + ic(m[1]) + '<b>' + m[2] + '</b></a>'; }).join('') + '</div></div>'); }
function veTaiKhoan() {
  than('<div class="rong bai"><h1>Tài khoản</h1><p style="margin-top:12px"><b>' + esc(ND.hoTen) + '</b><br>Lớp ' + esc(ND.lop) + ' · tên đăng nhập ' + esc(ND.u) + '</p><p id="tb" class="mo">' + (THU ? 'Bản dùng thử, dữ liệu chỉ lưu trên máy này.' : 'Tiến độ tự lưu sau mỗi câu trả lời.') + '</p><div class="hang"><button class="nut phu" id="db">Lưu ngay</button><button class="nut do" id="ra">Đăng xuất</button></div><h2>Đổi mật khẩu</h2><form id="fm" style="display:grid;gap:12px;max-width:380px"><div><label for="cu">Mật khẩu hiện tại</label><input id="cu" type="password" autocomplete="current-password" required></div><div><label for="moi">Mật khẩu mới (ít nhất 6 kí tự)</label><input id="moi" type="password" autocomplete="new-password" minlength="6" required></div><p class="loi" id="lm" role="alert"></p><button class="nut">Đổi mật khẩu</button></form></div>');
  $('#db').onclick = function () { $('#tb').textContent = 'Đang lưu…'; dongBo().then(function () { if ($('#tb')) $('#tb').textContent = KHO.lay('cho_' + (ND ? ND.u : ''), []).length ? 'Chưa gửi được, web sẽ tự thử lại.' : 'Đã lưu lúc ' + gioVN().slice(11, 16) + '.'; }); };
  $('#ra').onclick = function () { raNgoai(); };
  $('#fm').onsubmit = function (e) { e.preventDefault(); goi('doiMk', { the: THE, cu: $('#cu').value, moi: $('#moi').value }).then(function (r) { $('#lm').textContent = r.ok ? '' : r.loi; if (r.ok) { bao('Đã đổi mật khẩu.'); $('#fm').reset(); } }); };
}

/* ---------- Khởi động ---------- */
function khoiDong() {
  napKho();
  if (ND && THE) {
    P = KHO.lay(khoaTD(), P); KQ = KHO.lay('kq_' + ND.u, []); var m = String(ND.lop).match(/^1[0-2]/); LOP = KHO.lay('lop_' + ND.u, m ? m[0] : '12'); THI = KHO.lay('thi_' + ND.u, null);
    goi('toi', { the: THE }).then(function (r) { if (r.ok) { nhanGoi(r); if (['', '#trang-chu', '#lo-trinh', '#thong-ke'].indexOf(location.hash) >= 0) ve(); if (KHO.lay('cho_' + ND.u, []).length) dongBo(); } else if (r.ma === 'phien') { bao(r.loi); raNgoai(true); } });
  } else ND = THE = null;
  ve(); window.addEventListener('hashchange', ve);
  document.addEventListener('visibilitychange', function () { if (document.hidden && THE) dongBo(); });
  window.addEventListener('online', function () { if (THE) dongBo(); });
}
