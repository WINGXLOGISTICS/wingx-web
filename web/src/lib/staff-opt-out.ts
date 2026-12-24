/**
 * Trang /khong-dem/ (SPEC R22): người của WingX tắt đếm Umami trên trình duyệt đang dùng.
 * Umami bỏ qua trình duyệt có `umami.disabled` trong localStorage, giá trị nào cũng vậy, kể cả "0".
 * Vì thế đếm lại là xóa hẳn dấu (docs.umami.is/docs/exclude-my-own-visits).
 */

/** Các khối biến màu nền sáng và khoảng cách trong packages/ui/tokens.css, để không chép tay giá trị. */
export function lightTokens(tokensCss: string): string {
  const blocks = tokensCss.match(/^:root[^{]*\{[^}]*\}/gm) ?? [];
  const css = blocks.join('\n');
  if (!css.includes('--wx-cta:') || !css.includes('--wx-space-16:')) {
    throw new Error('Không đọc được biến màu, khoảng cách trong packages/ui/tokens.css.');
  }
  return css;
}

const STYLE = `
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
body {
  margin: 0;
  background: var(--wx-surface);
  color: var(--wx-text);
  font: 400 16px/1.55 var(--font-sans);
  -webkit-font-smoothing: antialiased;
}
main {
  max-width: 600px;
  margin: 0 auto;
  padding: var(--wx-space-48) var(--wx-margin-mobile);
}
main > img { display: block; height: 32px; width: auto; }
h1 { margin: var(--wx-space-32) 0 var(--wx-space-8); font-size: 31px; line-height: 1.2; font-weight: 600; letter-spacing: -0.01em; text-wrap: balance; }
p { margin: 0; }
p, li { text-wrap: pretty; }
.muted { color: var(--wx-text-secondary); }
.card {
  margin: var(--wx-space-24) 0;
  padding: var(--wx-space-24);
  border: 1px solid var(--wx-line);
  border-radius: var(--wx-radius-card);
  background: var(--wx-surface-raised);
}
.status { font-size: 20px; line-height: 1.4; font-weight: 600; }
.card > .muted { margin-top: var(--wx-space-4); }
.error { margin-top: var(--wx-space-12); color: var(--wx-error); }
button {
  height: var(--wx-control-height-large);
  margin-top: var(--wx-space-16);
  padding: 0 var(--wx-space-24);
  border: 0;
  border-radius: var(--wx-radius-button);
  background: var(--wx-cta);
  color: var(--wx-on-cta);
  font: 600 15px/1 var(--font-sans);
  cursor: pointer;
}
button:hover { background: var(--wx-cta-hover); }
button.quiet { border: 1px solid var(--wx-text); background: var(--wx-surface-raised); color: var(--wx-text); }
button.quiet:hover { background: var(--wx-surface); }
button:focus-visible { outline: 2px solid var(--wx-focus); outline-offset: 2px; }
h2 { margin: 0 0 var(--wx-space-8); font-size: 16px; font-weight: 600; }
ul { margin: 0; padding-left: 20px; }
li + li { margin-top: var(--wx-space-8); }
`;

// Chữ sẵn trong HTML là trường hợp chưa đổi được: tắt JavaScript hoặc bị chặn lưu thì giữ nguyên chữ đó.
const SCRIPT = `
(function () {
  var KEY = 'umami.disabled';
  var status = document.getElementById('status');
  var detail = document.getElementById('detail');
  var error = document.getElementById('error');
  var button = document.getElementById('toggle');

  // Umami chỉ xem dấu có giá trị hay không.
  function counted() {
    return !window.localStorage.getItem(KEY);
  }

  function show() {
    var on = counted();
    status.textContent = on ? 'Máy này đang được đếm' : 'Máy này không bị đếm';
    detail.textContent = on
      ? 'Mỗi lần bạn mở web WingX đều bị tính như một lượt xem của khách.'
      : 'Bạn cứ mở web WingX thoải mái, không bị tính là khách.';
    button.textContent = on ? 'Không đếm máy này' : 'Đếm lại máy này';
    // Đã tắt đếm là xong việc: nút đếm lại chỉ là nút phụ.
    button.className = on ? '' : 'quiet';
    button.hidden = false;
  }

  button.addEventListener('click', function () {
    var before = counted();
    try {
      if (before) window.localStorage.setItem(KEY, '1');
      else window.localStorage.removeItem(KEY);
    } catch (e) {
      // Không lưu được: so lại bên dưới rồi báo.
    }
    show();
    error.hidden = counted() !== before;
  });

  try {
    show();
  } catch (e) {
    // Trình duyệt chặn localStorage: giữ chữ sẵn có.
  }
})();
`;

/** HTML của cả trang. `tokensCss` là nội dung packages/ui/tokens.css. */
export function optOutPage(tokensCss: string): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Không đếm lượt xem từ máy của WingX</title>
<link rel="icon" href="/favicon.svg?v=2">
<style>
${lightTokens(tokensCss)}
${STYLE}</style>
</head>
<body>
<main>
<img src="/logo.svg" alt="WingX Logistics">
<h1>Không đếm lượt xem từ máy của WingX</h1>
<p class="muted">Trang dành cho người của WingX. Tắt đếm trên máy mình để số liệu lượt xem chỉ còn khách thật.</p>
<div class="card">
<p id="status" class="status" role="status">Chưa đổi được trên trình duyệt này</p>
<p id="detail" class="muted">Trình duyệt đang tắt JavaScript hoặc không cho trang web lưu cài đặt. Hãy mở trang này bằng Chrome hoặc Safari, không dùng cửa sổ ẩn danh.</p>
<p id="error" class="error" role="alert" hidden>Chưa đổi được: trình duyệt không cho lưu. Hãy thử bằng Chrome hoặc Safari, không dùng cửa sổ ẩn danh.</p>
<button id="toggle" type="button" hidden></button>
</div>
<h2>Cần nhớ</h2>
<ul>
<li>Mỗi trình duyệt trên mỗi máy làm một lần, cả máy tính và điện thoại.</li>
<li>Zalo và Facebook mở link bằng trình duyệt riêng, làm ở Chrome hay Safari không có tác dụng trong đó.</li>
<li>Safari có thể tự bỏ lựa chọn này sau 7 ngày bạn không vào web WingX. Thỉnh thoảng mở lại trang này để kiểm tra.</li>
</ul>
</main>
<script>${SCRIPT}</script>
</body>
</html>
`;
}
