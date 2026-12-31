/* KẾT NỐI: gọi máy chủ Google (nếu có apiUrl) hoặc máy chủ giả lập trong trình duyệt (chế độ dùng thử) */
(function () {
  var kho = {
    lay: function (k, md) { try { var v = localStorage.getItem('tht_' + k); return v == null ? md : JSON.parse(v); } catch (e) { return kho.tam[k] === undefined ? md : kho.tam[k]; } },
    dat: function (k, v) { kho.tam[k] = v; try { localStorage.setItem('tht_' + k, JSON.stringify(v)); } catch (e) {} },
    bo: function (k) { delete kho.tam[k]; try { localStorage.removeItem('tht_' + k); } catch (e) {} },
    tam: {}
  };
  window.KHO = kho;
  window.THU = !(window.CAUHINH && CAUHINH.apiUrl);
  window.gioVN = function (d) { d = d || new Date(); var p = thHai; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); };
  window.ngayVN = function (lui) { var d = new Date(); d.setDate(d.getDate() - (lui || 0)); return gioVN(d).slice(0, 10); };

  /* Dữ liệu mẫu cho chế độ dùng thử: tên và số liệu đều hư cấu */
  function mau() {
    var B = { HocSinh: [], TienDo: [], KetQua: [], NhatKy: [] };
    [['An Bình (mẫu)', 'hs01'], ['Minh Châu (mẫu)', 'hs02'], ['Gia Hân (mẫu)', 'hs03'], ['Quốc Khánh (mẫu)', 'hs04'], ['Thảo My (mẫu)', 'hs05'], ['Hoàng Phúc (mẫu)', 'hs06']].forEach(function (x, i) {
      B.HocSinh.push({ u: x[1], hoTen: x[0], lop: '12A1', khoa: '0', mkCap: '', muoi: 'm', bam: thBam('m|123456'), ngayTao: gioVN(), vaoCuoi: i ? ngayVN(i % 4) + ' 19:3' + i + ':00' : '', soLanVao: i * 2, phien: '' });
      if (!i) return;
      var ch = {}; CHUONG.filter(function (c) { return c.k === '12' && c.dh !== 'CS'; }).forEach(function (c, j) { var t = 6 + (i * 7 + j * 5) % 18; ch[c.id] = [Math.round(t * (0.45 + ((i * 3 + j * 2) % 6) / 10)), t]; });
      var tong = 0, dung = 0; for (var k in ch) { dung += ch[k][0]; tong += ch[k][1]; }
      B.TienDo.push({ u: x[1], hoTen: x[0], lop: '12A1', capNhat: ngayVN(i % 4) + ' 20:0' + i + ':00', diemXP: dung * 10, xpTuan: 40 + (i * 53) % 260, tuan: tuanNay(), chuoi: (i * 2) % 7, soCau: tong, soDung: dung, soBai: i + 2, theoChuong: JSON.stringify(ch), duLieu: '{}' });
      B.KetQua.push({ tg: ngayVN(i) + ' 20:15:00', u: x[1], hoTen: x[0], lop: '12A1', de: 'CK1', tenDe: 'Cuối kì 1 – Đề 01', diem: [5.5, 7.25, 8.35, 6.1, 9][i - 1], tnDung: (13 + i * 2) + '/24', yDung: (8 + i) + '/16', giay: 1500 + i * 180, ma: 'mau' + i, baiLam: '{}' });
    });
    return B;
  }
  /* Kho lớn (IndexedDB) giữ nội dung giáo viên tải lên để lần sau không phải tải lại */
  var csdl = null;
  function mo() { return csdl = csdl || new Promise(function (r) { try { var y = indexedDB.open('tht', 1); y.onupgradeneeded = function () { y.result.createObjectStore('nd'); }; y.onsuccess = function () { r(y.result); }; y.onerror = function () { r(null); }; } catch (e) { r(null); } }); }
  window.KHOLON = {
    lay: function (k) { return mo().then(function (d) { return d && new Promise(function (r) { try { var y = d.transaction('nd').objectStore('nd').get(k); y.onsuccess = function () { r(y.result); }; y.onerror = function () { r(null); }; } catch (e) { r(null); } }); }); },
    dat: function (k, v) { return mo().then(function (d) { try { if (d) d.transaction('nd', 'readwrite').objectStore('nd').put(v, k); } catch (e) {} }); }
  };
  window.tuanNay = function () { var d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return gioVN(d).slice(0, 10); };
  var may = null;
  function mayThu() {
    if (may) return may;
    var B = kho.lay('may', null) || mau(), P = kho.lay('may_p', null) || { GV_MUOI: 'm', GV_BAM: thBam('m|giaovien') }, C = kho.lay('may_c', {});
    if (!B.NoiDung) B.NoiDung = [];
    var luu = function () { kho.dat('may', B); };
    may = {
      doc: function (t) { return B[t].map(function (x) { return Object.assign({}, x); }); },
      them: function (t, o) { B[t].push(Object.assign({}, o)); luu(); },
      sua: function (t, i, o) { B[t][i] = Object.assign({}, o); luu(); },
      xoa: function (t, i) { B[t].splice(i, 1); luu(); },
      lay: function (k) { return P[k] || null; }, dat: function (k, v) { P[k] = v; kho.dat('may_p', P); }, bo: function (k) { delete P[k]; kho.dat('may_p', P); },
      nhoLay: function (k) { var x = C[k]; return x && x[1] > Date.now() ? x[0] : null; }, nhoDat: function (k, v, g) { C[k] = [String(v), Date.now() + g * 1000]; kho.dat('may_c', C); },
      phanLay: function (id) { return kho.lay('may_nd_' + id, []); }, phanXoa: function (id) { kho.bo('may_nd_' + id); },
      phanGhi: function (id, ds) { kho.dat('may_nd_' + id, ds); }
    };
    return may;
  }
  window.goi = function (v, thamSo) {
    var req = Object.assign({ v: v, tb: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Điện thoại' : 'Máy tính' }, thamSo || {});
    if (THU) return new Promise(function (r) { setTimeout(function () { r(thXuLi(JSON.parse(JSON.stringify(req)), mayThu(), gioVN())); }, 60); });
    return fetch(CAUHINH.apiUrl, { method: 'POST', body: JSON.stringify(req), redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, loi: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.', ma: 'mang' }; });
  };
})();
