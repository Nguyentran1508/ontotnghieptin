/* TẠO BÀI TẬP TỰ ĐỘNG: mỗi lần bấm sinh câu mới với số liệu khác, kèm lời giải từng bước */
(function () {
  var ng = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var chon = function (m) { return m[ng(0, m.length - 1)]; };
  var tron = function (m) { m = m.slice(); for (var i = m.length - 1; i > 0; i--) { var j = ng(0, i), t = m[i]; m[i] = m[j]; m[j] = t; } return m; };
  window.tron = tron;
  var dem = 0;
  function cau(bai, de, dung, sai, giai, ma) {
    dung = String(dung); var o = [dung];
    sai.map(String).forEach(function (x) { if (o.indexOf(x) < 0 && o.length < 4) o.push(x); });
    var n = 1; while (o.length < 4) { var so = parseInt(dung, 10); var x = isNaN(so) ? dung + ' (' + n + ')' : String(so + n * 3); if (o.indexOf(x) < 0) o.push(x); n++; }
    o = tron(o);
    var s = [{ t: de }]; if (ma) s.push({ c: ma });
    return { id: 'sinh-' + (++dem), l: bai, v: 3, k: 'mc', s: s, o: o, a: o.indexOf(dung), e: giai };
  }
  var LM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  window.SINH = [
    { id: 'nhi-phan', ten: 'Đổi nhị phân và thập phân', bai: '10.4', tao: function () {
      var n = ng(9, 120), b = n.toString(2), mu = [];
      b.split('').forEach(function (c, i) { if (c === '1') mu.push(Math.pow(2, b.length - 1 - i)); });
      return Math.random() < .5 ? cau('10.4', 'Số nhị phân ' + b + ' bằng số thập phân nào?', n, [n + 1, n - 1, n + 2, n + 4], 'Cộng các luỹ thừa của 2 ở vị trí có chữ số 1: ' + mu.join(' + ') + ' = ' + n + '.')
        : cau('10.4', 'Số thập phân ' + n + ' đổi sang nhị phân là số nào?', b, [(n + 1).toString(2), (n - 1).toString(2), (n + 2).toString(2), (n ^ 4).toString(2)], n + ' = ' + mu.join(' + ') + ' nên viết là ' + b + '.');
    } },
    { id: 'ipv4', ten: 'Địa chỉ IPv4', bai: '12.4', tao: function () {
      var ip = function () { return [chon([10, 172, 192]), ng(0, 255), ng(0, 255), ng(1, 254)]; };
      if (Math.random() < .5) { var h = ip(), x = ng(1, 3), v = ng(256, 320); h[x] = v; return cau('12.4', 'Địa chỉ IPv4 nào sau đây KHÔNG hợp lệ?', h.join('.'), [ip().join('.'), ip().join('.'), ip().join('.')], 'Mỗi nhóm của IPv4 chỉ từ 0 đến 255, mà địa chỉ này có nhóm ' + v + '.'); }
      var a = ng(1, 254), nh = ('0000000' + a.toString(2)).slice(-8);
      return cau('12.4', 'Nhóm ' + nh + ' của một địa chỉ IPv4 đổi sang thập phân là', a, [a + 2, a - 1, a ^ 16, a ^ 64], nh + ' = ' + a + ' (cộng các giá trị 128, 64, 32, 16, 8, 4, 2, 1 ở vị trí có số 1).');
    } },
    { id: 'anh', ten: 'Kích thước và dung lượng ảnh', bai: '12.11', tao: function () {
      if (Math.random() < .6) { var t = chon([[4, 3], [3, 2], [2, 1], [16, 9], [3, 4]]), k = chon([50, 100, 200]), c = chon([20, 25, 40, 50]), R = t[0] * k, C = t[1] * k, r = t[0] * c, d = t[1] * c;
        return cau('12.11', 'Ảnh gốc ' + R + ' × ' + C + ' pixel (rộng × cao). Chỉ đặt width="' + r + '" cho thẻ img. Chiều cao ảnh hiển thị là', d + ' pixel', [C + ' pixel', r + ' pixel', d * 2 + ' pixel', (d + 25) + ' pixel'], 'Ảnh giữ tỉ lệ gốc: ' + C + ' × ' + r + ' : ' + R + ' = ' + d + ' pixel.'); }
      var w = chon([400, 500, 800, 1000]), h = chon([300, 400, 600]), m = chon([8, 16, 24]), B = w * h * m / 8;
      return cau('10.6', 'Ảnh bitmap chưa nén ' + w + ' × ' + h + ' pixel, độ sâu màu ' + m + ' bit có dung lượng bao nhiêu?', B.toLocaleString('vi-VN') + ' byte', [(w * h * m).toLocaleString('vi-VN') + ' byte', (w * h / 8).toLocaleString('vi-VN') + ' byte', (B * 2).toLocaleString('vi-VN') + ' byte', (B + 1000).toLocaleString('vi-VN') + ' byte'], w + ' × ' + h + ' × ' + m + ' : 8 = ' + B.toLocaleString('vi-VN') + ' byte.');
    } },
    { id: 'danh-sach', ten: 'Danh sách có thứ tự ol', bai: '12.9', tao: function () {
      var k = chon(['A', 'a', 'I', 'i', '1']), s = ng(2, 9), f = function (n, q) { q = q || k; return q === 'A' ? String.fromCharCode(64 + n) : q === 'a' ? String.fromCharCode(96 + n) : q === 'I' ? LM[n] : q === 'i' ? LM[n].toLowerCase() : String(n); };
      var g = function (n, q) { return f(n, q) + ', ' + f(n + 1, q); };
      return cau('12.9', 'Hai mục của danh sách sau được đánh dấu thế nào?', g(s), tron(['A', 'a', 'I', 'i', '1'].filter(function (x) { return x !== k; })).slice(0, 2).map(function (x) { return g(s, x); }).concat(g(s + 1), g(1)), 'type="' + k + '" quyết định kiểu đánh dấu, start="' + s + '" cho vị trí bắt đầu: ' + g(s) + '.', '<ol type="' + k + '" start="' + s + '">\n  <li>Mục thứ nhất</li>\n  <li>Mục thứ hai</li>\n</ol>');
    } },
    { id: 'duong-dan', ten: 'Đường dẫn tương đối', bai: '12.10', tao: function () {
      var a = chon(['bai', 'trang', 'tin']), b = chon(['anh', 'tailieu', 'media']), e = chon(['hoc', 'khoi12', 'moi']), t = { anh: 'logo.png', tailieu: 'decuong.pdf', media: 'phim.mp4' }[b], sau = Math.random() < .5;
      var tu = 'web/' + a + (sau ? '/' + e : '') + '/index.html', d = (sau ? '../../' : '../') + b + '/' + t;
      return cau('12.10', 'Tệp ' + tu + ' cần trỏ tới web/' + b + '/' + t + '. Đường dẫn tương đối nào đúng?', d, [b + '/' + t, (sau ? '../' : '../../') + b + '/' + t, 'web/' + b + '/' + t, '../' + a + '/' + t], 'Từ thư mục chứa index.html phải lên ' + (sau ? 'hai cấp (../../)' : 'một cấp (../)') + ' để về web, rồi vào ' + b + '.');
    } },
    { id: 'gop-o', ten: 'Gộp ô trong bảng', bai: '12.9', tao: function () {
      var c = ng(3, 6), g = ng(2, c - 1);
      return cau('12.9', 'Bảng có ' + c + ' cột. Một hàng đã có một ô colspan="' + g + '". Hàng đó cần thêm bao nhiêu ô td thường để đủ cột?', c - g, [c, c - 1, g, c - g + 1], 'Ô gộp đã chiếm ' + g + ' cột, còn ' + c + ' - ' + g + ' = ' + (c - g) + ' cột.');
    } },
    { id: 'chia', ten: 'Python: phép //, % và **', bai: '10.16', tao: function () {
      var a = ng(17, 99), b = ng(3, 9), q = Math.floor(a / b), r = a % b;
      return cau('10.16', 'Đoạn chương trình sau in ra gì?', q + ' ' + r, [r + ' ' + q, (q + 1) + ' ' + r, q + ' ' + (r + 1), (a / b).toFixed(1) + ' ' + r], a + ' = ' + b + ' × ' + q + ' + ' + r + '. Phép // lấy thương nguyên, phép % lấy số dư.', 'a = ' + a + '\nb = ' + b + '\nprint(a // b, a % b)');
    } },
    { id: 'vong-lap', ten: 'Python: vòng lặp for', bai: '10.20', tao: function () {
      var a = ng(1, 4), b = ng(7, 14), k = ng(1, 3), s = 0, ds = []; for (var i = a; i < b; i += k) { s += i; ds.push(i); }
      return cau('10.20', 'Đoạn chương trình sau in ra số nào?', s, [s + b, s - a, s + k, s + 1], 'range(' + a + ', ' + b + ', ' + k + ') gồm ' + ds.join(', ') + '. Tổng bằng ' + s + '.', 's = 0\nfor i in range(' + a + ', ' + b + ', ' + k + '):\n    s = s + i\nprint(s)');
    } },
    { id: 'tim-nhi-phan', ten: 'Tìm kiếm nhị phân', bai: '11.32', tao: function () {
      var A = [], x = ng(1, 5); while (A.length < 7) { A.push(x); x += ng(2, 7); } var i = ng(0, 6), K = A[i], l = 0, r = 6, v = []; for (;;) { var m = (l + r) >> 1; v.push(A[m]); if (A[m] === K) break; if (A[m] < K) l = m + 1; else r = m - 1; }
      return cau('11.32', 'Dùng tìm kiếm nhị phân tìm K = ' + K + ' trong A = [' + A.join(', ') + ']. Số lần so với phần tử giữa là bao nhiêu?', v.length, [1, 2, 3, 4, 7], 'Các phần tử giữa lần lượt là ' + v.join(', ') + ', tức ' + v.length + ' lần.');
    } }
  ];
})();
