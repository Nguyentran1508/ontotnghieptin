/* =====================================================================
   LÕI MÁY CHỦ – Tin học THPT
   Dùng chung cho Google Apps Script (Code.gs) và chế độ dùng thử trên trình duyệt.
   db cần có: doc(bang), them(bang, obj), sua(bang, i, obj), xoa(bang, i),
              lay(khoa), dat(khoa, giaTri), bo(khoa), nhoLay(khoa), nhoDat(khoa, giaTri, giay),
              phanLay(id), phanGhi(id, cacPhan), phanXoa(id) cho nội dung giáo viên tải lên
   ===================================================================== */
var TH_BANG = {
  HocSinh: ['u', 'hoTen', 'lop', 'khoa', 'mkCap', 'muoi', 'bam', 'ngayTao', 'vaoCuoi', 'soLanVao', 'phien'],
  TienDo: ['u', 'hoTen', 'lop', 'capNhat', 'diemXP', 'xpTuan', 'tuan', 'chuoi', 'soCau', 'soDung', 'soBai', 'theoChuong', 'duLieu', 'duLieu2'],
  KetQua: ['tg', 'u', 'hoTen', 'lop', 'de', 'tenDe', 'diem', 'tnDung', 'yDung', 'giay', 'ma', 'baiLam'],
  NhatKy: ['tg', 'u', 'hoTen', 'lop', 'suKien', 'thietBi'],
  NoiDung: ['id', 'k', 'ch', 'chTen', 'bai', 'ten', 'tt', 'pb', 'tg', 'soLT', 'soTN', 'soDS', 'soTL', 'de', 'tep'],
  NoiDungPhan: ['id', 'stt', 'chu']
};
/* Tiến độ dài được cắt làm hai ô vì mỗi ô của Trang tính chứa tối đa 50 000 kí tự */
function thDocTD(r) { try { return JSON.parse((r.duLieu || '{}') + String(r.duLieu2 || '').slice(1)); } catch (e) { return {}; } }

/* SHA-256 */
function thBam(str) {
  var s = unescape(encodeURIComponent(str)), i, j;
  var K = [], H = [], p = 2, n = 0, isP;
  while (n < 64) {
    isP = true;
    for (i = 2; i * i <= p; i++) if (p % i === 0) { isP = false; break; }
    if (isP) {
      if (n < 8) H[n] = (Math.pow(p, 1 / 2) * 4294967296) | 0;
      K[n++] = (Math.pow(p, 1 / 3) * 4294967296) | 0;
    }
    p++;
  }
  var w = [], len = s.length * 8;
  s += '\x80'; while (s.length % 64 !== 56) s += '\x00';
  for (i = 0; i < s.length; i++) w[i >> 2] |= s.charCodeAt(i) << (24 - (i % 4) * 8);
  w.push((len / 4294967296) | 0); w.push(len | 0);
  var r = function (x, k) { return (x >>> k) | (x << (32 - k)); };
  for (j = 0; j < w.length; j += 16) {
    var W = w.slice(j, j + 16), h = H.slice(0);
    for (i = 0; i < 64; i++) {
      if (i >= 16) {
        var a = W[i - 15], b = W[i - 2];
        W[i] = (W[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + W[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) | 0;
      }
      var t1 = (h[7] + (r(h[4], 6) ^ r(h[4], 11) ^ r(h[4], 25)) + ((h[4] & h[5]) ^ (~h[4] & h[6])) + K[i] + (W[i] | 0)) | 0;
      var t2 = ((r(h[0], 2) ^ r(h[0], 13) ^ r(h[0], 22)) + ((h[0] & h[1]) ^ (h[0] & h[2]) ^ (h[1] & h[2]))) | 0;
      h = [(t1 + t2) | 0, h[0], h[1], h[2], (h[3] + t1) | 0, h[4], h[5], h[6]];
    }
    for (i = 0; i < 8; i++) H[i] = (H[i] + h[i]) | 0;
  }
  return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
}
function thNgau(n) { var c = 'abcdefghijkmnpqrstuvwxyz23456789', s = ''; for (var i = 0; i < n; i++) s += c.charAt(Math.floor(Math.random() * c.length)); return s; }
function thSo(n) { var s = ''; for (var i = 0; i < n; i++) s += Math.floor(Math.random() * 10); return s; }
function thKhongDau(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim(); }
function thHai(n) { return ('0' + n).slice(-2); }

/* Gộp tiến độ của hai thiết bị: câu nào làm nhiều lần hơn thì giữ, ngày nào nhiều điểm hơn thì giữ */
function thGop(a, b) {
  a = a || {}; b = b || {};
  var o = { q: {}, l: {}, d: {} }, k;
  for (k in a.q || {}) o.q[k] = a.q[k];
  for (k in b.q || {}) { var x = o.q[k], y = b.q[k]; if (!x || y[0] + y[1] >= x[0] + x[1]) o.q[k] = y; }
  for (k in a.l || {}) o.l[k] = 1;
  for (k in b.l || {}) o.l[k] = 1;
  for (k in a.d || {}) o.d[k] = a.d[k];
  for (k in b.d || {}) o.d[k] = Math.max(o.d[k] || 0, b.d[k]);
  return o;
}

/* Xử lí một yêu cầu. gio = 'yyyy-MM-dd HH:mm:ss' theo giờ Việt Nam */
function thXuLi(req, db, gio) {
  var v = String(req.v || '');
  var loi = function (t, ma) { return { ok: false, loi: t, ma: ma || '' }; };
  var cat = function (s, n) { return String(s == null ? '' : s).slice(0, n); };
  var tim = function (ds, u) { for (var i = 0; i < ds.length; i++) if (String(ds[i].u) === u) return i; return -1; };
  var ghi = function (s, sk) { db.them('NhatKy', { tg: gio, u: s.u, hoTen: s.hoTen, lop: s.lop, suKien: sk, thietBi: cat(req.tb, 40) }); };
  var toi = function (s) { return { u: String(s.u), hoTen: String(s.hoTen), lop: String(s.lop) }; };
  var cauHinh = function () { try { return JSON.parse(db.lay('cauHinh') || '{}'); } catch (e) { return {}; } };
  var quaNhieu = function (k) { return (+db.nhoLay('sai_' + k) || 0) >= 8; };
  var themSai = function (k) { db.nhoDat('sai_' + k, (+db.nhoLay('sai_' + k) || 0) + 1, 600); };
  var hs = function () {
    var p = String(req.the || '').split('.');
    if (p.length !== 2 || p[1].length < 20) return null;
    var ds = db.doc('HocSinh'), i = tim(ds, p[0]);
    if (i < 0 || String(ds[i].khoa) === '1') return null;
    if (String(ds[i].phien || '').split(',').indexOf(p[1]) < 0) return null;
    return { i: i, s: ds[i], phien: p[1] };
  };
  var dsND = function (tatCa) {
    return db.doc('NoiDung').filter(function (x) { return tatCa || String(x.tt) === 'hien'; }).map(function (x) {
      return { id: String(x.id), k: String(x.k), ch: String(x.ch), chTen: String(x.chTen), bai: String(x.bai || ''), ten: String(x.ten), tt: String(x.tt), pb: +x.pb || 1, tg: String(x.tg), soLT: +x.soLT || 0, soTN: +x.soTN || 0, soDS: +x.soDS || 0, soTL: +x.soTL || 0, de: +x.de || 0, tep: String(x.tep || '') };
    });
  };
  var layND = function (tatCa) {
    var id = String(req.id || ''), m = dsND(tatCa).filter(function (x) { return x.id === id; })[0];
    if (!m) return loi('Nội dung này không còn.');
    return { ok: true, id: id, pb: m.pb, goi: db.phanLay(id).join('') };
  };
  var goiHS = function (s) {
    var td = db.doc('TienDo'), i = tim(td, String(s.u)), du = {};
    if (i >= 0) du = thDocTD(td[i]);
    var kq = db.doc('KetQua').filter(function (r) { return String(r.u) === String(s.u); }).slice(-60);
    return { ok: true, toi: toi(s), doiMk: !!String(s.mkCap || ''), tienDo: du, ketQua: kq, cauHinh: cauHinh(), noiDung: dsND(false) };
  };

  if (v === 'ping') return { ok: true, gio: gio };

  if (v === 'vao') {
    var u = thKhongDau(req.u).replace(/\s+/g, '');
    if (quaNhieu(u)) return loi('Em đã nhập sai nhiều lần. Hãy đợi 10 phút rồi thử lại.');
    var ds = db.doc('HocSinh'), i = tim(ds, u);
    if (i < 0 || String(ds[i].bam) !== thBam(ds[i].muoi + '|' + String(req.mk || ''))) { themSai(u); return loi('Tên đăng nhập hoặc mật khẩu chưa đúng.'); }
    var s = ds[i];
    if (String(s.khoa) === '1') return loi('Tài khoản đang bị khoá. Em liên hệ giáo viên nhé.');
    var ph = thNgau(32);
    s.phien = String(s.phien || '').split(',').filter(String).concat(ph).slice(-4).join(',');
    s.vaoCuoi = gio; s.soLanVao = (+s.soLanVao || 0) + 1;
    db.sua('HocSinh', i, s); ghi(s, 'Đăng nhập');
    var g = goiHS(s); g.the = u + '.' + ph; return g;
  }

  if (['toi', 'ra', 'dongBo', 'nop', 'doiMk', 'xepHang', 'noiDung'].indexOf(v) >= 0) {
    var A = hs(); if (!A) return loi('Phiên đăng nhập đã hết. Em đăng nhập lại nhé.', 'phien');
    var S = A.s, U = String(S.u);
    if (v === 'toi') return goiHS(S);
    if (v === 'noiDung') return layND(false);
    if (v === 'ra') { S.phien = String(S.phien).split(',').filter(function (x) { return x && x !== A.phien; }).join(','); db.sua('HocSinh', A.i, S); ghi(S, 'Đăng xuất'); return { ok: true }; }
    if (v === 'dongBo') {
      var td = db.doc('TienDo'), k = tim(td, U), cu = {};
      if (k >= 0) cu = thDocTD(td[k]);
      var gop = thGop(cu, req.tienDo), t = req.tk || {}, chu = JSON.stringify(gop);
      if (chu.length > 95000) return loi('Dữ liệu tiến độ quá lớn.');
      var dong = { u: U, hoTen: S.hoTen, lop: S.lop, capNhat: gio, diemXP: +t.xp || 0, xpTuan: +t.xpTuan || 0, tuan: cat(t.tuan, 12), chuoi: +t.chuoi || 0, soCau: +t.soCau || 0, soDung: +t.soDung || 0, soBai: +t.soBai || 0, theoChuong: cat(JSON.stringify(t.chuong || {}), 3000), duLieu: chu.slice(0, 48000), duLieu2: chu.length > 48000 ? '~' + chu.slice(48000) : '' };
      if (k >= 0) db.sua('TienDo', k, dong); else db.them('TienDo', dong);
      return { ok: true, tienDo: gop };
    }
    if (v === 'nop') {
      var b = req.bai || {}, ma = cat(b.ma, 40);
      if (!ma) return loi('Bài làm thiếu mã.');
      if (db.doc('KetQua').some(function (r) { return String(r.ma) === ma; })) return { ok: true, trung: true };
      db.them('KetQua', { tg: cat(b.tg, 19) || gio, u: U, hoTen: S.hoTen, lop: S.lop, de: cat(b.de, 40), tenDe: cat(b.tenDe, 120), diem: Math.max(0, Math.min(10, +b.diem || 0)), tnDung: cat(b.tnDung, 12), yDung: cat(b.yDung, 12), giay: +b.giay || 0, ma: ma, baiLam: cat(JSON.stringify(b.baiLam || {}), 20000) });
      return { ok: true };
    }
    if (v === 'doiMk') {
      if (String(S.bam) !== thBam(S.muoi + '|' + String(req.cu || ''))) return loi('Mật khẩu hiện tại chưa đúng.');
      if (String(req.moi || '').length < 6) return loi('Mật khẩu mới cần ít nhất 6 kí tự.');
      S.muoi = thNgau(12); S.bam = thBam(S.muoi + '|' + req.moi); S.mkCap = ''; S.phien = A.phien;
      db.sua('HocSinh', A.i, S); ghi(S, 'Đổi mật khẩu'); return { ok: true };
    }
    if (v === 'xepHang') {
      var bang = db.doc('TienDo').filter(function (r) { return String(r.lop) === String(S.lop); }).map(function (r) {
        return { hoTen: String(r.hoTen), xp: String(r.tuan) === String(req.tuan) ? +r.xpTuan || 0 : 0, chuoi: +r.chuoi || 0, em: String(r.u) === U };
      }).sort(function (x, y) { return y.xp - x.xp; }).slice(0, 50);
      return { ok: true, bang: bang, lop: String(S.lop) };
    }
  }

  /* ---------- Giáo viên ---------- */
  if (v === 'gvVao') {
    if (quaNhieu('gv')) return loi('Đã nhập sai nhiều lần. Hãy đợi 10 phút rồi thử lại.');
    if (!db.lay('GV_BAM') || db.lay('GV_BAM') !== thBam(db.lay('GV_MUOI') + '|' + String(req.mk || ''))) { themSai('gv'); return loi('Mật khẩu giáo viên chưa đúng.'); }
    var tg = thNgau(40); db.nhoDat('gv_' + tg, '1', 21600); return { ok: true, the: tg };
  }
  if (v.slice(0, 2) === 'gv') {
    if (!req.the || db.nhoLay('gv_' + req.the) !== '1') return loi('Phiên giáo viên đã hết. Hãy đăng nhập lại.', 'gv');
    var L = db.doc('HocSinh'), j = req.u ? tim(L, String(req.u)) : -1;
    if (v === 'gvTong') {
      return {
        ok: true, gio: gio, cauHinh: cauHinh(),
        hocSinh: L.map(function (x) { return { u: String(x.u), hoTen: String(x.hoTen), lop: String(x.lop), khoa: String(x.khoa) === '1', mkCap: String(x.mkCap || ''), vaoCuoi: String(x.vaoCuoi || ''), soLanVao: +x.soLanVao || 0 }; }),
        tienDo: db.doc('TienDo').map(function (x) { var c = {}; try { c = JSON.parse(x.theoChuong || '{}'); } catch (e) { c = {}; } return { u: String(x.u), capNhat: String(x.capNhat), xp: +x.diemXP || 0, chuoi: +x.chuoi || 0, soCau: +x.soCau || 0, soDung: +x.soDung || 0, soBai: +x.soBai || 0, chuong: c }; }),
        ketQua: db.doc('KetQua').slice(-3000).map(function (x) { return { tg: String(x.tg), u: String(x.u), hoTen: String(x.hoTen), lop: String(x.lop), tenDe: String(x.tenDe), diem: +x.diem, tnDung: String(x.tnDung), yDung: String(x.yDung), giay: +x.giay || 0 }; }),
        nhatKy: db.doc('NhatKy').slice(-300),
        noiDung: dsND(true)
      };
    }
    if (v === 'gvTao') {
      var moi = [], bo = [], co = {};
      L.forEach(function (x) { co[String(x.u)] = 1; });
      (req.ds || []).slice(0, 300).forEach(function (x) {
        var ten = cat(x.hoTen, 60).trim().replace(/\s+/g, ' '), lop = cat(x.lop, 12).trim().toUpperCase();
        if (ten.length < 2 || !lop) { bo.push(ten || '(trống)'); return; }
        if (L.some(function (y) { return String(y.hoTen) === ten && String(y.lop) === lop; })) { bo.push(ten + ' – đã có'); return; }
        var p = thKhongDau(ten).replace(/[^a-z\s]/g, '').split(/\s+/).filter(String), goc = p[p.length - 1] + p.slice(0, -1).map(function (z) { return z.charAt(0); }).join('') + thKhongDau(lop).replace(/[^a-z0-9]/g, '');
        var uu = goc, n = 2; while (co[uu]) uu = goc + '.' + (n++);
        co[uu] = 1;
        var mk = thSo(6), mu = thNgau(12);
        db.them('HocSinh', { u: uu, hoTen: ten, lop: lop, khoa: '0', mkCap: mk, muoi: mu, bam: thBam(mu + '|' + mk), ngayTao: gio, vaoCuoi: '', soLanVao: 0, phien: '' });
        moi.push({ u: uu, hoTen: ten, lop: lop, mk: mk });
      });
      return { ok: true, moi: moi, bo: bo };
    }
    if (v === 'gvLayND') return layND(true);
    if (v === 'gvLuuND') {
      var n = req.nd || {}, goi = String(req.goi || ''), id = String(n.id || ''), so = function (x) { return Math.max(0, +x || 0); };
      if (!/^gv[a-z0-9]{4,14}$/.test(id) || !/^1[0-2]$/.test(String(n.k)) || !/^c1[0-2]-[a-z0-9]{1,16}$/.test(String(n.ch)) || !/^(1[0-2]\.[a-z0-9]{1,16})?$/.test(String(n.bai || ''))) return loi('Vị trí đặt nội dung không hợp lệ.');
      if (cat(n.ten, 160).trim().length < 2) return loi('Chưa có tên bài.');
      if (goi.length > 4000000) return loi('Nội dung quá lớn. Hãy giảm số hình hoặc tách thành nhiều bài.');
      try { JSON.parse(goi); } catch (e) { return loi('Nội dung bị lỗi khi gửi. Hãy thử lại.'); }
      var N = db.doc('NoiDung'), z = -1, ph2 = [];
      N.forEach(function (x, i) { if (String(x.id) === id) z = i; });
      for (var c = 0; c < goi.length; c += 45000) ph2.push(goi.slice(c, c + 45000));
      db.phanXoa(id); db.phanGhi(id, ph2);
      var dg = { id: id, k: String(n.k), ch: String(n.ch), chTen: cat(n.chTen, 160), bai: String(n.bai || ''), ten: cat(n.ten, 160).trim(), tt: n.tt === 'hien' ? 'hien' : 'an', pb: z < 0 ? 1 : (+N[z].pb || 1) + 1, tg: gio, soLT: so(n.soLT), soTN: so(n.soTN), soDS: so(n.soDS), soTL: so(n.soTL), de: so(n.de), tep: cat(n.tep, 120) };
      if (z < 0) db.them('NoiDung', dg); else db.sua('NoiDung', z, dg);
      return { ok: true, id: id, pb: dg.pb };
    }
    if (v === 'gvAnND' || v === 'gvXoaND') {
      var N2 = db.doc('NoiDung'), y2 = -1; N2.forEach(function (x, i) { if (String(x.id) === String(req.id)) y2 = i; });
      if (y2 < 0) return loi('Nội dung này không còn.');
      if (v === 'gvAnND') { N2[y2].tt = req.hien ? 'hien' : 'an'; db.sua('NoiDung', y2, N2[y2]); }
      else { db.xoa('NoiDung', y2); db.phanXoa(String(req.id)); }
      return { ok: true };
    }
    if (v === 'gvCauHinh') { db.dat('cauHinh', cat(JSON.stringify(req.cauHinh || {}), 8000)); return { ok: true }; }
    if (v === 'gvDoiMk') {
      if (String(req.moi || '').length < 8) return loi('Mật khẩu giáo viên cần ít nhất 8 kí tự.');
      var m2 = thNgau(12); db.dat('GV_MUOI', m2); db.dat('GV_BAM', thBam(m2 + '|' + req.moi)); return { ok: true };
    }
    if (j < 0) return loi('Không tìm thấy học sinh.');
    var X = L[j];
    if (v === 'gvCapLai') { var mk3 = thSo(6); X.muoi = thNgau(12); X.bam = thBam(X.muoi + '|' + mk3); X.mkCap = mk3; X.phien = ''; db.sua('HocSinh', j, X); return { ok: true, mk: mk3 }; }
    if (v === 'gvKhoa') { X.khoa = req.khoa ? '1' : '0'; if (req.khoa) X.phien = ''; db.sua('HocSinh', j, X); return { ok: true }; }
    if (v === 'gvXoa') { db.xoa('HocSinh', j); var t4 = db.doc('TienDo'), i4 = tim(t4, String(req.u)); if (i4 >= 0) db.xoa('TienDo', i4); return { ok: true }; }
  }
  return loi('Yêu cầu không hợp lệ.');
}
if (typeof module !== 'undefined') module.exports = { thXuLi: thXuLi, thBam: thBam, thGop: thGop, TH_BANG: TH_BANG };
