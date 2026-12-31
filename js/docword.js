/* ĐỌC TỆP WORD (.docx) THÀNH BÀI HỌC VÀ CÂU HỎI
   Chạy ngay trên trình duyệt của giáo viên, không gửi tệp Word đi đâu. */
(function () {
  /* ---------- Giải nén ---------- */
  function giaiNen(buf) {
    var d = new DataView(buf), n = buf.byteLength, i = n - 22, tep = {};
    if (n > 4 && d.getUint32(0) === 0xD0CF11E0) throw new Error('Đây là tệp Word kiểu cũ (.doc) hoặc có mật khẩu. Hãy mở bằng Word, chọn Lưu thành và chọn kiểu .docx, bỏ mật khẩu nếu có.');
    while (i >= 0 && d.getUint32(i, true) !== 0x06054b50) i--;
    if (i < 0) throw new Error('Tệp này không phải tệp Word .docx.');
    var so = d.getUint16(i + 10, true), p = d.getUint32(i + 16, true);
    for (var k = 0; k < so && d.getUint32(p, true) === 0x02014b50; k++) {
      var nl = d.getUint16(p + 28, true), ten = new TextDecoder().decode(new Uint8Array(buf, p + 46, nl));
      tep[ten] = { kieu: d.getUint16(p + 10, true), nen: d.getUint32(p + 20, true), goc: d.getUint32(p + 24, true), vt: d.getUint32(p + 42, true) };
      p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
    }
    return function (ten) {
      var t = tep[ten]; if (!t) return Promise.resolve(null);
      if (t.goc > 60e6) return Promise.reject(new Error('Tệp Word có phần quá lớn, không đọc được.'));
      var s = t.vt + 30 + d.getUint16(t.vt + 26, true) + d.getUint16(t.vt + 28, true), u = new Uint8Array(buf, s, t.nen);
      if (t.kieu === 0) return Promise.resolve(u);
      if (!window.DecompressionStream) return Promise.reject(new Error('Trình duyệt này quá cũ. Hãy dùng Chrome, Edge hoặc Cốc Cốc bản mới.'));
      return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (b) { return new Uint8Array(b); });
    };
  }
  var con = function (n, t) { for (var c = n && n.firstElementChild; c; c = c.nextElementSibling) if (c.nodeName === t) return c; return null; };
  var gt = function (n) { return n ? n.getAttribute('w:val') : null; };
  var bat = function (n) { return !!n && ['0', 'false', 'none'].indexOf(gt(n)) < 0; };
  var LA = function (n) { var r = ''; [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(function (x) { while (n >= x[0]) { r += x[1]; n -= x[0]; } }); return r; };
  var dinhSo = function (n, f) { return f === 'upperLetter' ? String.fromCharCode(65 + (n - 1) % 26) : f === 'lowerLetter' ? String.fromCharCode(97 + (n - 1) % 26) : f === 'upperRoman' ? LA(n) : f === 'lowerRoman' ? LA(n).toLowerCase() : String(n); };
  var TREN = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', n: 'ⁿ' }, DUOI = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋' };
  var chiSo = function (s, b, k) { s = s.trim(); return s.split('').every(function (c) { return b[c]; }) ? s.split('').map(function (c) { return b[c]; }).join('') : k + (s.length > 1 ? '(' + s + ')' : s); };
  function toan(n) {
    var c = function (t) { return toan(con(n, t)); }; if (!n) return '';
    if (n.nodeName === 'm:t') return n.textContent;
    if (n.nodeName === 'm:sSup') return c('m:e') + chiSo(c('m:sup'), TREN, '^');
    if (n.nodeName === 'm:sSub') return c('m:e') + chiSo(c('m:sub'), DUOI, '_');
    if (n.nodeName === 'm:f') { var a = c('m:num'), b = c('m:den'), g = function (x) { return x.length > 1 ? '(' + x + ')' : x; }; return g(a) + '/' + g(b); }
    if (n.nodeName === 'm:rad') return '√(' + c('m:e') + ')';
    var s = ''; for (var x = n.firstElementChild; x; x = x.nextElementSibling) s += toan(x); return s;
  }
  /* Thu nhỏ hình cho nhẹ */
  function hinh(u8, ten) {
    var loai = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', gif: 'gif', webp: 'webp', bmp: 'bmp' }[ten.split('.').pop().toLowerCase()];
    if (!loai) return Promise.resolve(null);
    return new Promise(function (r) {
      var im = new Image(), u = URL.createObjectURL(new Blob([u8], { type: 'image/' + loai }));
      im.onerror = function () { URL.revokeObjectURL(u); r(null); };
      im.onload = function () {
        var tl = Math.min(1, 900 / im.width), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * tl)); c.height = Math.max(1, Math.round(im.height * tl));
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        var a = c.toDataURL('image/png'), b = c.toDataURL('image/jpeg', .82); r(a.length < 60000 || a.length < b.length ? a : b);
      };
      im.src = u;
    });
  }

  /* ---------- Đọc văn bản: trả về danh sách dòng và bảng theo thứ tự ---------- */
  function docKhoi(buf, canh) {
    var lay = giaiNen(buf), xml = function (t) { return lay(t).then(function (u) { return u && new DOMParser().parseFromString(new TextDecoder().decode(u), 'application/xml').documentElement; }); };
    return Promise.all([xml('word/document.xml'), xml('word/_rels/document.xml.rels'), xml('word/numbering.xml'), xml('word/styles.xml')]).then(function (X) {
      if (!X[0]) throw new Error('Tệp này không phải tệp Word .docx.');
      var rel = {}, so = {}, tuu = {}, kieu = {}, dem = {}, anhCho = [];
      if (X[1]) Array.prototype.forEach.call(X[1].children, function (r) { rel[r.getAttribute('Id')] = r.getAttribute('Target'); });
      if (X[2]) Array.prototype.forEach.call(X[2].children, function (n) {
        if (n.nodeName === 'w:abstractNum') { var c = {}; Array.prototype.forEach.call(n.getElementsByTagName('w:lvl'), function (l) { c[l.getAttribute('w:ilvl')] = { f: gt(con(l, 'w:numFmt')) || 'decimal', t: gt(con(l, 'w:lvlText')) || '', s: +(gt(con(l, 'w:start')) || 1) }; }); tuu[n.getAttribute('w:abstractNumId')] = c; }
        if (n.nodeName === 'w:num') { var bd = {}; Array.prototype.forEach.call(n.getElementsByTagName('w:lvlOverride'), function (o) { var s = con(o, 'w:startOverride'); if (s) bd[o.getAttribute('w:ilvl')] = +gt(s); }); so[n.getAttribute('w:numId')] = { a: gt(con(n, 'w:abstractNumId')), bd: bd }; }
      });
      if (X[3]) Array.prototype.forEach.call(X[3].getElementsByTagName('w:style'), function (s) { kieu[s.getAttribute('w:styleId')] = { ten: gt(con(s, 'w:name')) || '', cha: gt(con(s, 'w:basedOn')), pPr: con(s, 'w:pPr'), rPr: con(s, 'w:rPr') }; });
      var chuoiKieu = function (id) { var a = []; while (id && kieu[id] && a.length < 10) { a.push(kieu[id]); id = kieu[id].cha; } return a; };
      var tim = function (ds, t) { for (var i = 0; i < ds.length; i++) { var x = con(ds[i], t); if (x) return x; } return null; };
      var nhanSo = function (id, lv) {
        var n = so[id]; if (!n || !tuu[n.a]) return ''; var L = tuu[n.a], l = L[lv]; if (!l) return ''; if (l.f === 'bullet') return '•'; if (l.f === 'none') return '';
        var khoa = Object.keys(n.bd).length ? 'n' + id : 'a' + n.a, d = dem[khoa] = dem[khoa] || {}, bd = n.bd[lv] || l.s;
        d[lv] = d[lv] == null ? bd : d[lv] + 1; for (var k in d) if (+k > +lv) delete d[k];
        return l.t.replace(/%(\d)/g, function (_, j) { var q = String(j - 1); return dinhSo(d[q] == null ? (L[q] || { s: 1 }).s : d[q], (L[q] || l).f); });
      };
      function doan(p) {
        var pPr = con(p, 'w:pPr'), ks = chuoiKieu(gt(con(pPr, 'w:pStyle'))), kPr = ks.map(function (k) { return k.pPr; }).filter(Boolean), krPr = ks.map(function (k) { return k.rPr; }).filter(Boolean);
        var dong = [[]], hs = [], ten = ks.map(function (k) { return k.ten.toLowerCase(); });
        var them = function (t, f) { t.split('\n').forEach(function (x, i) { if (i) dong.push([]); if (x) dong[dong.length - 1].push({ t: x, b: f.b, m: f.m, mono: f.mono }); }); };
        var np = con(pPr, 'w:numPr') || tim(kPr, 'w:numPr'), nhan = ''; if (np && gt(con(np, 'w:numId')) !== '0') nhan = nhanSo(gt(con(np, 'w:numId')), gt(con(np, 'w:ilvl')) || '0');
        if (nhan) them(nhan + ' ', {});
        (function di(n) {
          for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
            var t = c.nodeName;
            if (t === 'w:del' || t === 'w:moveFrom' || t === 'mc:Fallback' || t === 'w:pPr') continue;
            if (t === 'm:oMath') { them(toan(c), {}); continue; }
            if (t === 'w:r') {
              var r = con(c, 'w:rPr'), rs = [r].concat(krPr).filter(Boolean), mau = gt(con(r, 'w:color')) || '', ft = tim(rs, 'w:rFonts'), va = gt(con(r, 'w:vertAlign'));
              var f = { b: bat(tim(rs, 'w:b')), m: bat(con(r, 'w:u')) || bat(con(r, 'w:highlight')) || /^(FF0000|C00000|E[0-9A-F]0000|FF[0-3][0-9A-F][0-3][0-9A-F])$/i.test(mau), mono: !!ft && /courier|consol|mono|menlo/i.test(ft.getAttribute('w:ascii') || '') };
              if (bat(con(r, 'w:vanish'))) continue;
              for (var x = c.firstElementChild; x; x = x.nextElementSibling) {
                if (x.nodeName === 'w:t') them(va === 'superscript' ? chiSo(x.textContent, TREN, '^') : va === 'subscript' ? chiSo(x.textContent, DUOI, '_') : x.textContent.replace(/\u00a0/g, ' ').replace(/\n/g, ' '), f);
                else if (x.nodeName === 'w:tab') them('\t', f); else if (x.nodeName === 'w:br' && x.getAttribute('w:type') !== 'page') them('\n', f); else if (x.nodeName === 'w:noBreakHyphen') them('-', f);
                else if (['w:drawing', 'w:pict', 'w:object', 'mc:AlternateContent'].indexOf(x.nodeName) >= 0) {
                  var ids = {}; Array.prototype.forEach.call(x.getElementsByTagName('a:blip'), function (b) { ids[b.getAttribute('r:embed')] = 1; }); Array.prototype.forEach.call(x.getElementsByTagName('v:imagedata'), function (b) { ids[b.getAttribute('r:id')] = 1; });
                  Object.keys(ids).forEach(function (i) { if (rel[i]) hs.push(rel[i]); });
                  if (x.getElementsByTagName('w:txbxContent').length) canh.push('Có hộp chữ (Text Box) nên phần chữ trong đó bị bỏ qua. Hãy gõ thẳng vào trang.');
                  else if (!Object.keys(ids).length) canh.push('Có hình vẽ bằng Shape, SmartArt hoặc biểu đồ nên bị bỏ qua. Hãy chụp lại và chèn dạng ảnh.');
                }
              }
              continue;
            }
            di(c);
          }
        })(p);
        var ds = dong.map(function (r, i) { return taoDong(r, i ? '' : nhan, ten.some(function (k) { return /^(heading|title|tiêu đề)/.test(k); })); }).filter(function (d) { return d.t.trim(); });
        hs.forEach(function (t) { var o = { anh: null }; anhCho.push(lay('word/' + t.replace(/^\/?word\//, '')).then(function (u) { return u && hinh(u, t); }).then(function (u) { if (u) o.anh = u; else canh.push('Một hình không đọc được (' + t.split('/').pop() + '). Hãy chèn lại dạng PNG hoặc JPG.'); })); ds.push(o); });
        return ds;
      }
      function duyet(n) {
        var ra = [];
        for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
          if (c.nodeName === 'w:p') ra = ra.concat(doan(c));
          else if (c.nodeName === 'w:sdt') ra = ra.concat(duyet(con(c, 'w:sdtContent') || c));
          else if (c.nodeName === 'w:tbl') {
            var h = []; (function tr(m) { for (var r = m.firstElementChild; r; r = r.nextElementSibling) if (r.nodeName === 'w:tr') { var o = []; (function tc(q) { for (var e = q.firstElementChild; e; e = e.nextElementSibling) if (e.nodeName === 'w:tc') o.push(duyet(e)); else if (e.nodeName === 'w:sdt' || e.nodeName === 'w:sdtContent') tc(e); })(r); if (o.length) h.push(o); } else if (r.nodeName === 'w:sdt' || r.nodeName === 'w:sdtContent') tr(r); })(c);
            ra.push({ bang: h });
          }
        }
        return ra;
      }
      var kq = duyet(con(X[0], 'w:body'));
      return Promise.all(anhCho).then(function () { return kq; });
    });
  }
  function taoDong(r, nhan, h) {
    var t = r.map(function (x) { return x.t; }).join(''), chuK = r.filter(function (x) { return x.t.trim(); }), than = nhan ? chuK.slice(1) : chuK;
    return { r: r, t: t, nhan: nhan, h: h, dam: than.length > 0 && than.every(function (x) { return x.b; }), mono: than.length > 0 && than.every(function (x) { return x.mono; }) };
  }
  /* Dấu ** trong mã Python không được hiểu là in đậm */
  var an = function (s) { return s.replace(/\*\*/g, '*\u2060*'); };
  function dam(d) { var s = '', b = false; d.r.forEach(function (x) { if (!!x.b !== b && x.t.trim()) { s += '\u0001'; b = !!x.b; } s += an(x.t); }); if (b) s += '\u0001'; return s.replace(/\u0001(\s*)([^\u0001]*?)(\s*)\u0001/g, function (_, a, m, c) { return m ? a + '**' + m + '**' + c : a + c; }).replace(/\u0001/g, '').replace(/[ \t]+/g, ' ').trim(); }

  /* ---------- Hiểu cấu trúc ---------- */
  var kd = function (s) { return thKhongDau(s).replace(/\s+/g, ' '); };
  var SO = '^(?:(?:phan|muc)? ?(?:[ivx]+|[a-e]|\\d+)? ?[.:)\\-–]* ?)';
  var PHAN = [['ds', new RegExp(SO + '(?:cau (?:hoi )?)?(?:trac nghiem )?(?:dang )?dung ?[\\/,\\-–]? ?(?:hoac )?sai')], ['tn', new RegExp(SO + '(?:cau (?:hoi )?|bai tap )?(?:trac nghiem|nhieu (?:lua chon|phuong an))')], ['tl', new RegExp(SO + '(?:cau (?:hoi )?|bai tap )?(?:tu luan|van dung|tra loi ngan)')], ['mt', new RegExp(SO + '(?:muc tieu|yeu cau can dat)')], ['lt', new RegExp(SO + '(?:tom tat )?(?:li thuyet|ly thuyet|noi dung bai hoc|noi dung kien thuc|kien thuc (?:trong tam|can nho|co ban))')], ['da', new RegExp(SO + '(?:bang )?dap an(?: tham khao| va loi giai)?[ .:]*$')], ['het', /^[-–—_* ]*het[-–—_*. ]*$/]];
  var nhanPhan = function (d) { var k = kd(d.t), de = /^phan ([ivx]+|\d)\b/.test(k); if (!de && k.length > 90 || k.length > 500 || /\?$/.test(k)) return null; for (var i = 0; i < PHAN.length; i++) { var m = k.match(PHAN[i][1]); if (m && (de || d.dam || d.h || d.t === d.t.toUpperCase() || k.length - m[0].length < 25)) return PHAN[i][0]; } return null; };
  var CAU = /^\s*(?:Câu(?:\s+hỏi)?)\s*(\d+)\s*[.:)]*\s*/i;
  var laMa = function (d) { var s = d.t; return d.mono || /^\s*<\/?[a-zA-Z!][^>]*>?/.test(s) || /^\s*(print\s*\(|for\s+\w+\s+in\s+.+:|while\s+.+:\s*$|if\s+.+:\s*$|elif\s+.+:\s*$|else\s*:\s*$|def\s+\w+\(|import\s+\w+|from\s+\w+\s+import|return\b(?!.*[à-ỹ])|SELECT\s.+|FROM\s+\w+|WHERE\s+\w+|INNER JOIN|ORDER BY|INSERT INTO|UPDATE\s+\w+\s+SET|CREATE (TABLE|DATABASE))/.test(s) || /^\s*[A-Za-z_]\w*(\[.+\])?\s*[+\-*\/]?=\s*[^=].*$/.test(s) && !/[à-ỹ]{2,}/i.test(s.replace(/(["']).*?\1/g, '')); };
  var maChu = function (s) { return s.replace(/\t/g, '    ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+$/, ''); };
  function tach(khoi, tenTep, canh) {
    var ra = { ten: '', k: '', chu: '', phut: 0, goal: [], b: [], q: [] }, tt = 'dau', cau = null, het = false, bangDA = [];
    /* Bảng dùng để xếp phương án hoặc đóng khung mã thì trải ra thành dòng */
    var L = []; khoi.forEach(function (x) {
      if (!x.bang) return L.push(x);
      var o = [].concat.apply([], x.bang), chuO = o.map(function (c) { return c.map(function (d) { return d.t || ''; }).join(' ').trim(); });
      if (o.length === 1 || o.some(function (c) { return c[0] && c[0].t && (/^\s*A\s*[.)]\s*\S/.test(c[0].t) && chuO.some(function (z) { return /(^|\s)B\s*[.)]/.test(z); }) || CAU.test(c[0].t) && !/^\s*Câu\s*\d+\s*$/i.test(c[0].t)); })) return o.forEach(function (c) { L = L.concat(c); });
      if (/(^| )(so (giao duc|gd)|truong (thcs|thpt|tieu hoc)|cong hoa xa hoi|ho va ten)/.test(kd(chuO.join(' ')).slice(0, 300)) && tt === 'dau' && L.length < 6) return;
      L.push({ bang: x.bang, chuO: chuO });
    });
    var dongCau = function () { if (cau) { xongCau(cau, ra, canh); cau = null; } };
    L.forEach(function (d) {
      if (d.bang) {
        if (tt === 'da') { d.bang.forEach(function (h, i) { var s = h.map(function (c) { return c.map(function (z) { return z.t || ''; }).join(' ').trim(); }), sau = d.bang[i + 1]; if (sau && s.some(function (z) { return /^(câu\s*)?\d+$/i.test(z); })) { var s2 = sau.map(function (c) { return c.map(function (z) { return z.t || ''; }).join(' ').trim(); }); s.forEach(function (z, j) { if (/\d+$/.test(z) && /^[A-D]$/.test(s2[j] || '')) bangDA.push(z.match(/\d+$/)[0] + '.' + s2[j]); }); } if (/^(câu\s*)?\d+$/i.test(s[0]) && s.length > 1 && !/^(câu\s*)?\d+$/i.test(s[1])) bangDA.push('Câu ' + s[0].match(/\d+/)[0] + ': ' + s.slice(1).join(' ')); else bangDA.push(s.join('  ')); }); return; }
        if (het) return;
        var tb = d.bang.map(function (h) { return h.map(function (c) { return c.filter(function (z) { return z.t; }).map(dam).join(' '); }); });
        if (cau) { cau.bang = 1; tb.forEach(function (h) { cau.dong.push(taoDong([{ t: h.join('  |  ').replace(/\*\*/g, '') }], '')); }); }
        else if (tt === 'lt' || tt === 'dau') { var w = Math.max.apply(null, tb.map(function (h) { return h.length; })); ra.b.push(['t', tb.map(function (h) { while (h.length < w) h.push(''); return h; })]); }
        return;
      }
      if (d.anh !== undefined) { if (het || !d.anh) return; if (cau) cau.dong.push(d); else if (tt === 'lt' || tt === 'dau') ra.b.push(['i', d.anh]); return; }
      var s = d.t.trim(), k = kd(s), p = nhanPhan(d), m;
      if (p === 'het') { dongCau(); het = true; tt = 'het'; return; }
      if (p && !(cau && cau.giai && p !== 'da' && !d.dam && !d.h) && !(tt === 'lt' && (p === 'tl' || p === 'mt') && !d.h && !d.dam)) { dongCau(); if (!het || p === 'da') tt = p; if (p === 'tl' && /tra loi ngan/.test(k)) canh.push('Câu trả lời ngắn được nhập thành câu tự luận, học sinh tự so với đáp án.'); return; }
      if (tt === 'da') { bangDA.push(s); return; }
      if (het) return;
      if (tt === 'dau') {
        if ((m = s.match(/^Lớp\s*:?\s*(1[0-2])\b/i))) { ra.k = m[1]; return; }
        if ((m = s.match(/^(?:Chương|Chủ đề)\s*:\s*(.+)$/i)) || (m = s.match(/^((?:Chương|Chủ đề)\s+[\dIVX]+.*)$/i))) { if (!ra.chu) { ra.chu = m[1].trim(); return; } }
        if ((m = s.match(/^(?:Tên bài|Bài)\s*:\s*(.+)$/i)) || (m = s.match(/^(Bài\s+\d+.*)$/i))) { if (!ra.ten) { ra.ten = m[1].trim(); return; } }
        if ((m = s.match(/^Thời gian(?: làm bài)?\s*:?\s*(\d+)\s*phút/i))) { ra.phut = +m[1]; return; }
        if (/^(so (giao duc|gd)|truong (thcs|thpt|tieu hoc)|to |giao vien|ho va ten|ngay |nam hoc|mon )/.test(k) && s.length < 90) return;
        if (d.h && !ra.ten && !CAU.test(s)) { ra.ten = s; return; }
      }
      if ((m = s.match(CAU)) && tt !== 'mt') { if (!/^cau (hoi )?\d+ ?[.:)]? ?$/.test(k) || tt !== 'lt') { dongCau(); if (tt === 'dau' || tt === 'lt') tt = 'cau'; cau = { n: +m[1], phan: tt, dong: [cat(d, d.t.match(CAU)[0].length)] }; return; } }
      if (cau) { cau.dong.push(d); if (/^\s*(Lời giải|Giải thích|Hướng dẫn giải)/i.test(s)) cau.giai = 1; return; }
      if (tt === 'tn' || tt === 'ds' || tt === 'tl' || tt === 'cau') return;
      if (tt === 'mt') { ra.goal.push(dam(d).replace(/^[-–•+*]\s*/, '')); return; }
      khoiLyThuyet(d, s, ra.b);
    });
    dongCau();
    if (bangDA.length) apDA(bangDA, ra.q);
    ra.ten = ra.ten || tenTep.replace(/\.docx$/i, '').replace(/[_]+/g, ' ');
    if (ra.b.length && ra.b[0][0] !== 'h') ra.b.unshift(['h', 'Nội dung bài học']);
    return ra;
  }
  function cat(d, n) { var r = [], v = 0; d.r.forEach(function (x) { var e = v + x.t.length; if (e > n) r.push({ t: x.t.slice(Math.max(0, n - v)), b: x.b, m: x.m, mono: x.mono }); v = e; }); return taoDong(r, '', d.h); }
  function khoiLyThuyet(d, s, b) {
    var c = b[b.length - 1], m;
    if (laMa(d) || (c && c[0] === 'c' && /^(\s{2,}|\t)/.test(d.t) && !d.nhan)) { if (c && c[0] === 'c') c[1] += '\n' + maChu(d.t); else b.push(['c', maChu(d.t)]); return; }
    if ((m = s.match(/^(Ghi nhớ|Lưu ý|Chú ý)\s*[.:]\s*(.+)$/i))) { b.push([/^ghi/i.test(m[1]) ? 'n' : 'w', dam(d).replace(/\*\*/g, '').replace(/^[^.:]+[.:]\s*/, '')]); return; }
    if (d.h || (d.dam && s.length < 120 && !/[.;,]$/.test(s) && d.nhan !== '•')) { b.push(['h', s]); return; }
    if (d.nhan === '•' || /^[-–•+]\s+/.test(s)) { var x = dam(d).replace(/^[-–•+]\s*/, ''); if (c && c[0] === 'l') c[1].push(x); else b.push(['l', [x]]); return; }
    b.push(['p', dam(d)]);
  }
  function xongCau(c, ra, canh) {
    var de = [], giai = [], da = '', o = de, tieu = '';
    c.dong.forEach(function (d) {
      if (d.anh) return o.push(d);
      var s = d.t.trim(), m;
      if ((m = s.match(/^(?:Đáp án(?: đúng)?|ĐÁP ÁN|Đ\/?A|Chọn(?: đáp án)?)\s*[:.]?\s*(?=[A-DĐS(a]|Đúng|Sai|$)(.*)$/)) && s.length < 90 && c.phan !== 'tl') { da = m[1].trim() || '?'; var g = da.match(/(?:Lời giải|Giải thích)\s*[:.]\s*(.+)$/i); if (g) { giai.push(taoDong([{ t: g[1] }], '')); da = da.slice(0, g.index); } o = giai; return; }
      if ((m = s.match(/^(Lời giải(?: chi tiết)?|Giải thích|Hướng dẫn giải|Hướng dẫn trả lời|Gợi ý(?: đáp án| trả lời)?|Đáp án|Trả lời)\s*[:.]\s*/i)) || (m = s.match(/^(Lời giải|Hướng dẫn giải)$/i))) { o = giai; var r = cat(d, d.t.indexOf(m[0]) + m[0].length); if (r.t.trim()) giai.push(r); return; }
      o.push(d);
    });
    var q = { n: c.n, v: 2, s: [], canh: [] };
    /* Ghép các dòng đề, nhớ vị trí chữ được gạch chân, tô đỏ hoặc tô nền */
    var t = '', dau = [], hinhDe = [], dm = [];
    de.forEach(function (d) { if (d.anh) { hinhDe.push([t.length, d.anh]); return; } if (t) t += '\n'; if (laMa(d)) dm.push(t.length); d.r.forEach(function (x) { if (x.m && x.t.trim()) dau.push([t.length, t.length + x.t.length]); t += x.t; }); });
    var danh = function (a, b) { var n = 0; dau.forEach(function (x) { n += Math.max(0, t.slice(Math.max(a, x[0]), Math.min(b, x[1])).trim().length); }); return n; };
    var m = t.match(/^\s*[\[(]?(NB|TH|VDC|VD|Nhận biết|Thông hiểu|Vận dụng cao|Vận dụng|Biết|Hiểu)[\])]\s*[.:]?\s*/i), bo = 0; if (m) { q.v = /^(nb|nhận|biết)/i.test(m[1]) ? 1 : /^(th|hiểu)/i.test(m[1]) ? 2 : 3; bo = m[0].length; }
    var mocs = function (ch) { var v = [], tu = 0; for (var i = 0; i < 4; i++) { var r = new RegExp(i ? '(^|\\s)' + ch[i] + '\\s?[.)]\\s*' : '(^|\\n)[ \\t]*' + ch[i] + '\\s?[.)]\\s*', 'g'); r.lastIndex = tu; var z = r.exec(t); if (!z) return null; v.push([z.index + z[1].length, z.index + z[0].length]); tu = z.index + z[0].length; } return v; };
    var M = c.phan === 'tl' ? null : mocs('ABCD'), Y = M || c.phan === 'tl' ? null : mocs('abcd'), daDS = tokDS(da), lamDe = function (het) { q.s = tachDe(t.slice(bo, het), dm.map(function (x) { return x - bo; })); hinhDe.forEach(function (x) { q.s.push({ i: x[1] }); }); };
    if (M) {
      q.k = 'mc'; lamDe(M[0][0]); q.o = M.map(function (x, i) { return maGon(t.slice(x[1], i < 3 ? M[i + 1][0] : t.length)); });
      var g = da.match(/(^|[^A-Za-zÀ-ỹ])([A-D])(?![A-Za-zÀ-ỹ])/); q.a = g ? 'ABCD'.indexOf(g[2]) : null;
      if (q.a == null) { var gd = M.map(function (x, i) { return danh(x[0], i < 3 ? M[i + 1][0] : t.length); }).map(function (x, i) { return x ? i : -1; }).filter(function (x) { return x >= 0; }); if (gd.length === 1) { q.a = gd[0]; } }
      if (q.o.some(function (x) { return !x; })) q.canh.push('có phương án trống (phương án dạng hình chưa hỗ trợ)');
    } else if (Y && (c.phan === 'ds' || daDS.length === 4 || c.phan !== 'tl' && /\((Đ|S|Đúng|Sai)\)/.test(t))) {
      q.k = 'tf'; lamDe(Y[0][0]); q.a = [null, null, null, null];
      q.i = Y.map(function (x, i) { var e = i < 3 ? Y[i + 1][0] : t.length, y = maGon(t.slice(x[1], e)), z = y.match(/\s*[\[(–-]\s*(Đúng|Sai|Đ|S)\s*[\])]?\s*\.?$/); if (z) { q.a[i] = /^Đ/i.test(z[1]) ? 1 : 0; y = y.slice(0, z.index).trim(); } return an(y); });
      if (daDS.length === 4) q.a = daDS;
      else if (q.a.every(function (x) { return x === null; })) { var v = Y.map(function (x, i) { return danh(x[0], i < 3 ? Y[i + 1][0] : t.length) ? 1 : 0; }); if (v.indexOf(1) >= 0) { q.a = v; q.canh.push('đáp án suy ra từ ý được gạch chân hoặc tô màu là Đúng'); } }
    } else {
      q.k = 'es'; lamDe(t.length); q.g = giai.map(function (d) { return d.anh ? { i: d.anh } : laMa(d) ? { c: maChu(d.t) } : { t: an(d.t.trim()) }; }); if (da && da !== '?') q.g.unshift({ t: 'Đáp án: ' + an(da) });
      if (!q.g.length) q.g = [{ t: 'Giáo viên sẽ chữa trên lớp.' }];
      if (c.phan === 'tn') q.canh.push('không thấy đủ 4 phương án A, B, C, D nên nhập thành tự luận'); if (c.phan === 'ds') q.canh.push('không thấy đủ 4 ý a, b, c, d nên nhập thành tự luận');
    }
    if (q.k !== 'es' && giai.length) { q.e = giai.filter(function (d) { return d.t; }).map(function (d) { return an(d.t.trim()); }).join(' '); }
    if (!q.s.length) q.canh.push('đề bài trống');
    ra.q.push(q);
  }
  var maGon = function (s) { return s.replace(/[ \t]*\n[ \t]*/g, '\n').replace(/[ \t]+/g, ' ').trim(); };
  function tachDe(s, dm) {
    var r = [], v = 0; s.split('\n').forEach(function (l) { var c = r[r.length - 1], ma = dm.indexOf(v) >= 0 || (c && c.c != null && /^(\s{2,}|\t)/.test(l)); v += l.length + 1; if (!l.trim()) return; if (ma) { if (c && c.c != null) c.c += '\n' + maChu(l); else r.push({ c: maChu(l) }); } else if (c && c.t != null) c.t += ' ' + an(l.trim()); else r.push({ t: an(l.trim()) }); });
    r.forEach(function (x) { if (x.t) x.t = x.t.replace(/[ \t]+/g, ' '); }); return r;
  }
  function tokDS(s) { s = String(s || '').replace(/[a-d]\s*[).:\-–]\s*/g, ' '); if (/^[ĐDS]{4}$/.test(s.trim())) return s.trim().split('').map(function (x) { return x === 'S' ? 0 : 1; }); return (s.match(/(Đúng|Sai|Đ|D|S)(?![A-Za-zÀ-ỹ])/gi) || []).map(function (x) { return /^s/i.test(x) ? 0 : 1; }); }
  function apDA(ds, q) {
    var mc = {}, tf = {}; q.forEach(function (x) { var m = x.k === 'mc' ? mc : x.k === 'tf' ? tf : null; if (m && !m[x.n]) m[x.n] = x; });
    ds.forEach(function (s) {
      var m = s.match(/^\s*(?:Câu\s*)?(\d+)\s*[.:)\-–]?\s*(.*)$/i), t = m ? tokDS(m[2]) : [];
      if (m && t.length === 4 && tf[m[1]] && !/\d/.test(m[2])) { if (tf[m[1]].a.indexOf(null) >= 0) tf[m[1]].a = t; return; }
      var r = /(\d+)\s*[.:)\-–]?\s*([A-D])(?![A-Za-zÀ-ỹ])/g, z; while ((z = r.exec(s))) if (mc[z[1]] && mc[z[1]].a == null) mc[z[1]].a = 'ABCD'.indexOf(z[2]);
    });
  }
  window.docWord = function (tep) {
    var canh = [];
    if (/\.(pdf|jpe?g|png)$/i.test(tep.name)) return Promise.reject(new Error('Hãy chọn tệp Word .docx.'));
    if (tep.size > 40e6) return Promise.reject(new Error('Tệp lớn hơn 40 MB. Hãy nén bớt hình trong Word.'));
    return tep.arrayBuffer().then(function (b) { return docKhoi(b, canh); }).then(function (k) { var r = tach(k, tep.name, canh); r.canh = canh.filter(function (x, i) { return canh.indexOf(x) === i; }); r.tep = tep.name; return r; });
  };
})();
