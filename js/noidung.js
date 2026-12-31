/* TRANG GIÁO VIÊN – THẺ NỘI DUNG HỌC: tải tệp Word, xem lại, đăng cho học sinh */
var SOAN = null;
function veND() {
  if (SOAN) return veSoan();
  var ds = NDM.slice().reverse();
  return '<div class="cot2"><section><label class="tha" id="tha"><b>Chọn tệp Word (.docx)</b>hoặc kéo tệp thả vào đây<input type="file" id="tepw" accept=".docx,.doc"></label><p class="loi" id="ltw" role="alert" style="margin-top:8px"></p>' +
    '<h2 style="margin-top:14px">Nội dung đã đăng</h2>' + (ds.length ? ds.map(function (m) { return '<div class="dong" style="flex-wrap:wrap"><div style="flex:1 1 240px"><b>' + esc(m.ten) + '</b> ' + (m.tt === 'hien' ? '' : '<span class="nhan">Đang ẩn</span>') + '<div class="nho mo">Lớp ' + esc(m.k) + ' · ' + esc(m.bai && BAI[m.bai] ? 'bổ sung vào ' + BAI[m.bai].ten : m.chTen) + '<br>' + soND(m) + ' · ' + esc(m.tg.slice(0, 16)) + '</div></div><div class="hang"><button class="nut phu be" data-suand="' + esc(m.id) + '">Xem, sửa</button><button class="nut phu be" data-annd="' + esc(m.id) + '">' + (m.tt === 'hien' ? 'Ẩn' : 'Đăng') + '</button><button class="nut do be" data-xoand="' + esc(m.id) + '">Xoá</button></div></div>'; }).join('') : '<p class="mo">Chưa có nội dung nào do giáo viên thêm.</p>') + '</section>' +
    '<section><h2>Soạn trong Word như thế nào?</h2><p style="margin-top:8px">Gõ như một đề cương bình thường. Web tự nhận ra lí thuyết, câu hỏi và đáp án.</p>' + (window.claude ? '' : '<p><a class="nut vang be" href="mau/Mau_noi_dung_hoc.docx" download>Tải tệp Word mẫu</a></p>') +
    '<div class="mauw"><p>Lớp: 12</p><p>Chủ đề: Chủ đề 2. Mạng máy tính và Internet</p><p>Bài: Mạng Wi-Fi an toàn</p><br><p><b>I. LÍ THUYẾT</b></p><p><b>1. Vì sao cần bảo vệ Wi-Fi?</b></p><p>Người lạ vào được mạng có thể…</p><p>Ghi nhớ: Luôn đổi mật khẩu mặc định.</p><br><p><b>II. TRẮC NGHIỆM</b></p><p><b>Câu 1.</b> Thiết bị nào phát sóng Wi-Fi?</p><p>A. Máy in&emsp;B. Access Point&emsp;C. Loa&emsp;D. Chuột</p><p>Đáp án: B</p><p>Lời giải: Access Point tạo mạng không dây.</p><br><p><b>III. ĐÚNG SAI</b></p><p><b>Câu 1.</b> Lớp em dùng chung một mạng Wi-Fi…</p><p>a) Nên đặt mật khẩu mạnh.</p><p>b) …&emsp;c) …&emsp;d) …</p><p>Đáp án: Đ S Đ S</p><br><p><b>IV. TỰ LUẬN</b></p><p><b>Câu 1.</b> Nêu ba cách bảo vệ mạng Wi-Fi.</p><p>Gợi ý: Đổi mật khẩu, …</p></div>' +
    '<ul class="nho" style="padding-left:20px"><li>Đáp án có thể ghi dòng “Đáp án: B”, <u>gạch chân</u> hoặc tô đỏ phương án đúng, hoặc để bảng đáp án ở cuối.</li><li>Thiếu phần nào cũng được: chỉ lí thuyết hoặc chỉ câu hỏi đều nhập được.</li><li>Giữ được bảng, hình ảnh, chữ đậm, số thứ tự tự động và mã lệnh.</li><li>Ghi [NB], [TH], [VD] đầu câu để chia mức độ.</li></ul></section></div>';
}
var soND = function (m) { return [[m.soLT, 'mục lí thuyết'], [m.soTN, 'trắc nghiệm'], [m.soDS, 'đúng sai'], [m.soTL, 'tự luận']].filter(function (x) { return x[0]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(', ') + (m.de ? ', có đề thi ' + m.de + ' phút' : ''); };
var demND = function (S) { var c = function (k) { return S.q.filter(function (q) { return q.k === k; }).length; }; return { soLT: S.b.filter(function (x) { return x[0] === 'h'; }).length, soTN: c('mc'), soDS: c('tf'), soTL: c('es') }; };
var thieuDA = function (q) { return q.k === 'mc' ? q.a == null : q.k === 'tf' ? q.a.some(function (x) { return x == null; }) : false; };
/* Đoán chương và bài có sẵn từ dòng Chủ đề, Bài trong tệp Word */
function doanViTri(r) {
  var tuS = function (s) { return thKhongDau(s).split(/[^a-z0-9]+/).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); }, bai = '', giong = function (a, b) { var x = tuS(a), y = tuS(b), n = x.filter(function (t) { return y.indexOf(t) >= 0; }).length; return x.length && y.length ? 2 * n / (x.length + y.length) : 0; };
  /* Bài trùng tên nhất trong lớp đã ghi, hoặc trong cả ba lớp nếu tệp không ghi lớp */
  var gb = .85; Object.keys(BAI).forEach(function (b) { if (BAI[b].moi || !BAICH[b] || (r.k && CH[BAICH[b]].k !== r.k)) return; var g = giong(r.ten, BAI[b].ten); if (g > gb) { gb = g; bai = b; } });
  if (bai) return { k: CH[BAICH[bai]].k, ch: BAICH[bai], chTen: CH[BAICH[bai]].ten, bai: bai };
  var k = r.k || LOP, tot = null, d = 0, chs = CHUONG.filter(function (c) { return c.k === k; });
  if (r.chu) chs.forEach(function (c) { var g = giong(r.chu, c.ten); if (g > d) { d = g; tot = c; } });
  if (d < .6) tot = null;
  return { k: k, ch: tot ? tot.id : r.chu ? 'moi' : chs[0].id, chTen: tot ? tot.ten : r.chu, bai: '' };
}
function moTep(f) {
  if (!f) return; var l = $('#ltw'); l.textContent = 'Đang đọc ' + f.name + '…';
  docWord(f).then(function (r) {
    if (!r.b.length && !r.q.length) throw new Error('Không tìm thấy lí thuyết hay câu hỏi trong tệp. Hãy xem mẫu bên cạnh.');
    if (SOAN && SOAN.id) { SOAN.goal = r.goal; SOAN.b = r.b; SOAN.q = r.q; SOAN.canh = r.canh; SOAN.tep = r.tep; }
    else SOAN = Object.assign({ goal: r.goal, b: r.b, q: r.q, canh: r.canh, tep: r.tep, ten: r.ten, phut: r.phut || 50, de: !!r.phut && r.q.length >= 4 }, doanViTri(r));
    veGiaoVien(); window.scrollTo(0, 0);
  }).catch(function (e) { if ($('#ltw')) $('#ltw').textContent = e && e.message ? e.message : 'Không đọc được tệp này.'; });
}
function veSoan() {
  var S = SOAN, n = demND(S), th = S.q.filter(thieuDA).length, lt = S.b.length || S.goal.length, chs = CHUONG.filter(function (c) { return c.k === S.k; }), c0 = CH[S.ch];
  if (S.ch !== 'moi' && !c0 && !S.id) S.ch = chs[0].id;
  c0 = CH[S.ch]; var op = function (v, t, s) { return '<option value="' + esc(v) + '"' + (v === s ? ' selected' : '') + '>' + esc(t) + '</option>'; };
  return '<div class="dau"><h2>Xem lại trước khi đăng</h2><button class="nut phu be" id="huynd">Quay lại danh sách</button></div><p class="mo">' + esc(S.tep || '') + ' · ' + (soND(n) || 'chỉ có mục tiêu') + '</p>' +
    (S.canh.length ? '<div class="luuy"><b>Cần chú ý</b><ul style="margin:4px 0 0">' + S.canh.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
    '<div class="loc"><div><label for="sk">Lớp</label><select id="sk">' + ['10', '11', '12'].map(function (k) { return op(k, 'Lớp ' + k, S.k); }).join('') + '</select></div><div><label for="sch">Chương</label><select id="sch">' + chs.map(function (c) { return op(c.id, c.ten, S.ch); }).join('') + (S.ch !== 'moi' && !c0 ? op(S.ch, S.chTen, S.ch) : '') + op('moi', 'Tạo chương mới…', S.ch) + '</select></div>' +
    (S.ch === 'moi' ? '<div><label for="scht">Tên chương mới</label><input id="scht" maxlength="150" value="' + esc(S.chTen) + '"></div>' : '<div><label for="sb">Đặt vào</label><select id="sb">' + op('', 'Bài mới ở cuối chương', S.bai) + (c0 ? c0.bai.filter(function (b) { return !BAI[b].moi; }).map(function (b) { return op(b, 'Bổ sung vào ' + BAI[b].ten, S.bai); }).join('') : '') + '</select></div>') +
    '<div><label for="sten">' + (S.bai ? 'Tên phần bổ sung' : 'Tên bài') + '</label><input id="sten" maxlength="150" value="' + esc(S.ten) + '"></div></div>' +
    (n.soTN + n.soDS ? '<div class="hang"><div class="bat"><input type="checkbox" id="sde"' + (S.de ? ' checked' : '') + '><label for="sde">Tạo thêm đề thi thử từ các câu hỏi này, thời gian (phút)</label></div><input id="sph" type="number" min="5" max="180" value="' + S.phut + '" aria-label="Số phút" style="width:90px"></div>' : '') +
    (lt ? '<details class="muc-d"' + (S.q.length ? '' : ' open') + '><summary class="dam" style="cursor:pointer;min-height:44px;font-size:19px">Phần lí thuyết học sinh sẽ thấy</summary><div class="bai">' + (S.goal.length ? '<h2>Mục tiêu</h2><ul>' + S.goal.map(function (g) { return '<li>' + chu(g) + '</li>'; }).join('') + '</ul>' : '') + khoiLT(S.b) + '</div></details>' : '') +
    (S.q.length ? '<h2 style="margin:22px 0 4px">Câu hỏi (' + S.q.length + ')</h2><p class="mo">Bấm vào phương án để chọn hoặc sửa đáp án đúng.</p><div class="bai">' + S.q.map(function (q, i) {
      return '<div class="cauo' + (thieuDA(q) ? ' thieu' : '') + '" data-cau="' + i + '"><div class="hang nho" style="justify-content:space-between"><b>' + { mc: 'Trắc nghiệm', tf: 'Đúng sai', es: 'Tự luận' }[q.k] + ' · Câu ' + q.n + ' · ' + MUC[q.v] + '<span class="tb" style="color:var(--sai)">' + (thieuDA(q) ? ' · chưa có đáp án' : '') + '</span></b><button class="nut do be" data-bo="' + i + '">Bỏ câu này</button></div>' + (q.canh || []).map(function (x) { return '<div class="nho" style="color:#a94425">Chú ý: ' + esc(x) + '.</div>'; }).join('') + '<div class="de">' + deBai(q) + '</div>' +
        (q.k === 'mc' ? '<div class="pa">' + q.o.map(function (o, j) { return '<button data-o="' + j + '" class="' + (q.a === j ? 'd' : '') + '" aria-pressed="' + (q.a === j) + '"><i>' + CAI[j] + '</i><span>' + esc(o) + '</span></button>'; }).join('') + '</div>' : q.k === 'tf' ? yDS(q, q.a) : '<div class="nhacho"><b>Gợi ý đáp án</b>' + doan(q.g) + '</div>') + (q.e ? '<p class="nho" style="margin:8px 0 0"><b>Lời giải:</b> ' + chu(q.e) + '</p>' : '') + '</div>';
    }).join('') + '</div>' : '') +
    '<div class="luu"><p class="loi" id="lsn" role="alert">' + (th ? 'Còn ' + th + ' câu chưa có đáp án.' : '') + '</p><div class="hang"><button class="nut" id="dang">Đăng cho học sinh</button><button class="nut phu" id="nhap">Lưu, chưa đăng</button><button class="nut phu" id="bothieu"' + (th ? '' : ' hidden') + '>Bỏ các câu thiếu đáp án</button>' + (S.id ? '<label class="nut phu" style="margin:0">Thay bằng tệp Word khác<input type="file" id="tepw" accept=".docx,.doc" hidden></label>' : '') + '</div>' + (S.id ? '<p class="loi" id="ltw" role="alert"></p>' : '') + '</div>';
}
function luuSoan(hien) {
  var S = SOAN, l = $('#lsn'), th = S.q.filter(thieuDA).length;
  if (th) { l.textContent = 'Còn ' + th + ' câu chưa có đáp án. Hãy chọn đáp án ở các câu nền đỏ hoặc bỏ các câu đó.'; var x = $('.cauo.thieu'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (!S.ten.trim()) { l.textContent = 'Chưa có tên bài.'; return; } if (S.ch === 'moi' && !(S.chTen || '').trim()) { l.textContent = 'Chưa có tên chương mới.'; return; }
  if (!S.b.length && !S.q.length && !S.goal.length) { l.textContent = 'Không còn nội dung nào để lưu.'; return; }
  var id = S.id || 'gv' + Date.now().toString(36), n = demND(S), co = {}, ch = S.ch === 'moi' ? 'c' + S.k + '-' + id : S.ch;
  /* Mã câu lấy theo nội dung, nên thay tệp mà câu không đổi thì tiến độ học sinh vẫn giữ */
  var q = S.q.map(function (x) { var h = id + '-' + thBam(JSON.stringify([x.k, x.s.map(function (y) { return y.t || y.c || ''; }), x.o || x.i || 0])).slice(0, 6), k = h, j = 2; while (co[k]) k = h + '.' + j++; co[k] = 1; var r = { id: k, n: x.n, k: x.k, v: x.v, s: x.s }; ['o', 'i', 'a', 'e', 'g'].forEach(function (f) { if (x[f] !== undefined) r[f] = x[f]; }); return r; });
  var goiN = JSON.stringify({ goal: S.goal, b: S.b, q: q });
  if (goiN.length > 3900000) { l.textContent = 'Nội dung quá nặng vì nhiều hình. Hãy tách thành nhiều tệp.'; return; }
  $('#dang').disabled = $('#nhap').disabled = true; l.textContent = 'Đang lưu…';
  goiGV('gvLuuND', { nd: Object.assign({ id: id, k: S.k, ch: ch, chTen: S.ch === 'moi' ? S.chTen.trim() : (CH[ch] || {}).ten || S.chTen, bai: S.ch === 'moi' ? '' : S.bai, ten: S.ten.trim(), tt: hien ? 'hien' : 'an', de: S.de && n.soTN + n.soDS ? Math.max(5, Math.min(180, +S.phut || 50)) : 0, tep: S.tep }, n), goi: goiN }).then(function (r) {
    if (!r.ok) { if ($('#lsn')) { $('#lsn').textContent = r.loi; $('#dang').disabled = $('#nhap').disabled = false; } return; }
    SOAN = null; bao(hien ? 'Đã đăng. Học sinh thấy khi mở lại web.' : 'Đã lưu, học sinh chưa thấy.'); taiGV().then(function () { veGiaoVien(); window.scrollTo(0, 0); });
  });
}
function noiND() {
  var t = $('#tepw'), v = $('#tha'); if (t) t.onchange = function () { moTep(t.files[0]); t.value = ''; };
  if (v) { v.ondragover = function (e) { e.preventDefault(); v.classList.add('keo'); }; v.ondragleave = function () { v.classList.remove('keo'); }; v.ondrop = function (e) { e.preventDefault(); v.classList.remove('keo'); moTep(e.dataTransfer.files[0]); }; }
  $$('[data-suand]').forEach(function (b) { b.onclick = function () { b.disabled = true; goiGV('gvLayND', { id: b.dataset.suand }).then(function (r) { if (!r.ok) { b.disabled = false; return bao(r.loi); } var m = NDM.filter(function (x) { return x.id === r.id; })[0], g = JSON.parse(r.goi); SOAN = { id: m.id, k: m.k, ch: m.ch, chTen: m.chTen, bai: m.bai, ten: m.ten, tep: m.tep, de: !!m.de, phut: m.de || 50, goal: g.goal, b: g.b, q: g.q.map(function (q, i) { q.n = q.n || i + 1; return q; }), canh: [] }; veGiaoVien(); window.scrollTo(0, 0); }); }; });
  $$('[data-annd]').forEach(function (b) { b.onclick = function () { var m = NDM.filter(function (x) { return x.id === b.dataset.annd; })[0]; b.disabled = true; goiGV('gvAnND', { id: m.id, hien: m.tt !== 'hien' }).then(function (r) { if (!r.ok) bao(r.loi); taiGV().then(veGiaoVien); }); }; });
  $$('[data-xoand]').forEach(function (b) { b.onclick = function () { hop('<h2>Xoá nội dung này?</h2><p style="margin-top:10px">Học sinh sẽ không còn thấy bài và câu hỏi này. Không khôi phục được. Nếu chỉ muốn tạm cất đi, hãy dùng nút Ẩn.</p><div class="hang"><button class="nut phu" id="b2">Giữ lại</button><button class="nut do" id="b1">Xoá</button></div>'); $('#b2').onclick = dongHop; $('#b1').onclick = function () { dongHop(); goiGV('gvXoaND', { id: b.dataset.xoand }).then(function (r) { bao(r.ok ? 'Đã xoá.' : r.loi); taiGV().then(veGiaoVien); }); }; }; });
  if (!SOAN) return;
  var S = SOAN, lai = function () { var y = scrollY; veGiaoVien(); window.scrollTo(0, y); };
  $('#huynd').onclick = function () { SOAN = null; veGiaoVien(); };
  $('#sk').onchange = function () { S.k = this.value; S.ch = CHUONG.filter(function (c) { return c.k === S.k; })[0].id; S.bai = ''; lai(); };
  $('#sch').onchange = function () { S.ch = this.value; S.bai = ''; if (S.ch === 'moi') S.chTen = ''; lai(); };
  if ($('#sb')) $('#sb').onchange = function () { S.bai = this.value; lai(); };
  if ($('#scht')) $('#scht').oninput = function () { S.chTen = this.value; };
  $('#sten').oninput = function () { S.ten = this.value; };
  if ($('#sde')) { $('#sde').onchange = function () { S.de = this.checked; }; $('#sph').oninput = function () { S.phut = this.value; }; }
  $$('.thuma').forEach(function (n) { var a = $('textarea', n), f = $('iframe', n); a.readOnly = true; f.srcdoc = a.value; });
  var capNhat = function (n, q) { var t = thieuDA(q), th = S.q.filter(thieuDA).length; n.classList.toggle('thieu', t); $('.tb', n).textContent = t ? ' · chưa có đáp án' : ''; $('#lsn').textContent = th ? 'Còn ' + th + ' câu chưa có đáp án.' : ''; $('#bothieu').hidden = !th; };
  $$('.cauo').forEach(function (n) {
    var q = S.q[+n.dataset.cau];
    $$('.pa button', n).forEach(function (b) { b.onclick = function () { q.a = +b.dataset.o; $$('.pa button', n).forEach(function (x) { x.classList.toggle('d', x === b); x.setAttribute('aria-pressed', x === b); }); capNhat(n, q); }; });
    $$('.y', n).forEach(function (y) { $$('button', y).forEach(function (b) { b.onclick = function () { q.a[+y.dataset.y] = +b.dataset.v; $$('button', y).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); capNhat(n, q); }; }); });
  });
  $$('[data-bo]').forEach(function (b) { b.onclick = function () { S.q.splice(+b.dataset.bo, 1); lai(); }; });
  $('#bothieu').onclick = function () { S.q = S.q.filter(function (q) { return !thieuDA(q); }); lai(); };
  $('#dang').onclick = function () { luuSoan(true); }; $('#nhap').onclick = function () { luuSoan(false); };
}
