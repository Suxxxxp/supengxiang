<?php
/**
 * 后台数据总览
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/inc/auth.php';
require_once __DIR__ . '/inc/db.php';
require_admin();

$db = adm_db();
$counts = array(
    'news'        => (int) $db->query('SELECT COUNT(*) FROM news')->fetchColumn(),
    'matches'     => (int) $db->query('SELECT COUNT(*) FROM matches')->fetchColumn(),
    'users'       => (int) $db->query('SELECT COUNT(*) FROM users')->fetchColumn(),
    'predictions' => (int) $db->query('SELECT COUNT(*) FROM predictions')->fetchColumn(),
);

$latestNews = $db->query('SELECT id, title, category, views, publish_time FROM news ORDER BY publish_time DESC LIMIT 5')->fetchAll();
$liveMatches = $db->query(
    'SELECT m.league, m.round, m.home_score, m.away_score, m.status, m.minute,
            h.name AS home_name, a.name AS away_name
     FROM matches m
     JOIN teams h ON h.id = m.home_team_id
     JOIN teams a ON a.id = m.away_team_id
     ORDER BY m.match_time DESC LIMIT 5'
)->fetchAll();

$pageTitle = '数据总览';
$active = 'index';
require __DIR__ . '/inc/header.php';
?>
<div class="adm-cards">
  <div class="adm-card"><span>资讯总数</span><strong><?php echo $counts['news']; ?></strong></div>
  <div class="adm-card"><span>比赛场次</span><strong><?php echo $counts['matches']; ?></strong></div>
  <div class="adm-card"><span>注册用户</span><strong><?php echo $counts['users']; ?></strong></div>
  <div class="adm-card"><span>预测记录</span><strong><?php echo $counts['predictions']; ?></strong></div>
</div>

<div class="adm-chart-grid">
  <section class="adm-panel">
    <h2>近 7 天资讯发布量</h2>
    <canvas class="adm-chart" id="adm-trend" height="220"></canvas>
    <p class="adm-muted" id="adm-trend-error" hidden></p>
  </section>
  <section class="adm-panel">
    <h2>资讯分类分布</h2>
    <div class="adm-bars" id="adm-cat-bars"></div>
    <p class="adm-muted" id="adm-cat-empty" hidden>暂无资讯数据</p>
    <p class="adm-muted" id="adm-cat-error" hidden></p>
  </section>
</div>

<section class="adm-panel">
  <h2>最新资讯</h2>
  <table class="adm-table">
    <thead><tr><th>标题</th><th>分类</th><th>阅读</th><th>发布时间</th><th>操作</th></tr></thead>
    <tbody>
      <?php foreach ($latestNews as $item): ?>
        <tr>
          <td><?php echo h($item['title']); ?></td>
          <td><?php echo h($item['category']); ?></td>
          <td><?php echo (int) $item['views']; ?></td>
          <td><?php echo h($item['publish_time']); ?></td>
          <td><a class="adm-link" href="news.php?action=edit&id=<?php echo (int) $item['id']; ?>">编辑</a></td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
</section>

<section class="adm-panel">
  <h2>近期比赛</h2>
  <table class="adm-table">
    <thead><tr><th>联赛</th><th>对阵</th><th>比分</th><th>状态</th></tr></thead>
    <tbody>
      <?php foreach ($liveMatches as $m): ?>
        <tr>
          <td><?php echo h($m['league'] . ' ' . $m['round']); ?></td>
          <td><?php echo h($m['home_name'] . ' vs ' . $m['away_name']); ?></td>
          <td><?php echo $m['home_score'] === null ? '-' : (int) $m['home_score'] . ' : ' . (int) $m['away_score']; ?></td>
          <td><?php echo $m['status'] === 'live' ? '进行中 ' . h($m['minute']) : ($m['status'] === 'finished' ? '已结束' : '未开始'); ?></td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
</section>
<script>
/* 仪表盘图表数据由接口 api/stat.php 驱动（真实数据库查询，失败时降级提示） */
(function () {
  var trendCanvas = document.getElementById("adm-trend");
  var catBox = document.getElementById("adm-cat-bars");
  var catEmpty = document.getElementById("adm-cat-empty");
  var trendError = document.getElementById("adm-trend-error");
  var catError = document.getElementById("adm-cat-error");

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /* Canvas 柱状图：近 7 天资讯发布量 */
  function drawChart(labels, values) {
    if (!trendCanvas) return;
    var ctx = trendCanvas.getContext("2d");
    var dpr = window.devicePixelRatio || 1;

    function draw(progress) {
      var cssW = trendCanvas.clientWidth || 520;
      var cssH = 220;
      var pixelW = Math.round(cssW * dpr);
      var pixelH = Math.round(cssH * dpr);
      if (trendCanvas.width !== pixelW || trendCanvas.height !== pixelH) {
        trendCanvas.width = pixelW;
        trendCanvas.height = pixelH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      var padL = 34, padR = 12, padT = 14, padB = 26;
      var plotW = cssW - padL - padR;
      var plotH = cssH - padT - padB;
      var maxVal = Math.max.apply(null, values.concat([1]));
      var step = Math.ceil(maxVal / 4) || 1;
      var topVal = step * 4;

      ctx.font = "11px sans-serif";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "#eef1f3";
      ctx.fillStyle = "#98a2ab";
      for (var g = 0; g <= 4; g++) {
        var gy = padT + plotH * (g / 4);
        ctx.beginPath();
        ctx.moveTo(padL, gy);
        ctx.lineTo(padL + plotW, gy);
        ctx.stroke();
        ctx.textAlign = "right";
        ctx.fillText(String(topVal - step * g), padL - 8, gy);
      }

      var gap = plotW / values.length;
      var barW = Math.min(34, gap * 0.5);
      var grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, "#3bb94c");
      grad.addColorStop(1, "#8ade9a");

      for (var i = 0; i < values.length; i++) {
        var barH = values[i] / topVal * plotH * progress;
        var x = padL + gap * i + (gap - barW) / 2;
        var y = padT + plotH - barH;
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barW, barH);
        if (progress > 0.99) {
          ctx.fillStyle = "#4a5560";
          ctx.textAlign = "center";
          ctx.fillText(String(values[i]), x + barW / 2, y - 8);
        }
        ctx.fillStyle = "#98a2ab";
        ctx.textAlign = "center";
        ctx.fillText(labels[i], x + barW / 2, padT + plotH + 14);
      }
    }

    var startTime = null;
    function animate(ts) {
      if (!startTime) startTime = ts;
      var p = Math.min(1, (ts - startTime) / 700);
      p = 1 - Math.pow(1 - p, 3);
      draw(p);
      if (p < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { draw(1); }, 200);
    });
  }

  /* 分类分布条形图 */
  function renderCategories(cats) {
    if (!catBox) return;
    if (!cats || !cats.length) {
      catBox.innerHTML = "";
      if (catEmpty) catEmpty.hidden = false;
      return;
    }
    if (catEmpty) catEmpty.hidden = true;
    var total = 0;
    cats.forEach(function (c) { total += Number(c.count) || 0; });
    catBox.innerHTML = cats.map(function (c) {
      var count = Number(c.count) || 0;
      var pct = total > 0 ? Math.round(count * 100 / total) : 0;
      return '<div class="adm-bar-row">' +
        '<span class="adm-bar-label">' + escapeHtml(c.name) + '</span>' +
        '<span class="adm-bar-track"><i style="width:' + pct + '%"></i></span>' +
        '<b>' + count + '</b>' +
        '</div>';
    }).join("");
  }

  function showError(msg) {
    if (trendError) { trendError.hidden = false; trendError.textContent = msg; }
    if (catError) { catError.hidden = false; catError.textContent = msg; }
    if (catBox) catBox.innerHTML = "";
    if (catEmpty) catEmpty.hidden = true;
  }

  fetch("../api/stat.php", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (res && res.code === 0 && res.data) {
        var d = res.data;
        drawChart((d.trend && d.trend.labels) || [], (d.trend && d.trend.values) || []);
        renderCategories(d.categories || []);
      } else {
        showError((res && res.msg) ? res.msg : "图表数据加载失败");
      }
    })
    .catch(function () {
      showError("图表数据加载失败，请检查接口与数据库");
    });
})();
</script>
<?php require __DIR__ . '/inc/footer.php'; ?>
