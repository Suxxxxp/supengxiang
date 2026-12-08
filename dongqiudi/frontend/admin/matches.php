<?php
/**
 * 后台比赛管理：列表 / 新增 / 编辑 / 删除
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/inc/auth.php';
require_once __DIR__ . '/inc/db.php';
require_admin();

$db = adm_db();
$action = isset($_GET['action']) ? $_GET['action'] : 'list';
$editing = null;
$keyword = isset($_GET['keyword']) ? trim($_GET['keyword']) : '';

$teams = $db->query('SELECT id, name, league FROM spx_teams ORDER BY league, id')->fetchAll();

/* ---------- 保存 ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id         = isset($_POST['id']) ? (int) $_POST['id'] : 0;
    $league     = isset($_POST['league']) ? trim($_POST['league']) : '中超';
    $round      = isset($_POST['round']) ? trim($_POST['round']) : '';
    $homeId     = isset($_POST['home_team_id']) ? (int) $_POST['home_team_id'] : 0;
    $awayId     = isset($_POST['away_team_id']) ? (int) $_POST['away_team_id'] : 0;
    $status     = isset($_POST['status']) ? $_POST['status'] : 'upcoming';
    $minute     = isset($_POST['minute']) ? trim($_POST['minute']) : '';
    $matchTime  = isset($_POST['match_time']) && $_POST['match_time'] !== ''
        ? $_POST['match_time'] : date('Y-m-d H:i:s');
    $homeScore  = (isset($_POST['home_score']) && $_POST['home_score'] !== '') ? (int) $_POST['home_score'] : null;
    $awayScore  = (isset($_POST['away_score']) && $_POST['away_score'] !== '') ? (int) $_POST['away_score'] : null;

    if ($round === '' || $homeId <= 0 || $awayId <= 0 || $homeId === $awayId) {
        set_flash('请填写轮次，并选择两支不同的球队');
        header('Location: matches.php');
        exit;
    }

    $data = array(
        ':league' => $league, ':round' => $round, ':home' => $homeId, ':away' => $awayId,
        ':status' => $status, ':minute' => $minute, ':time' => $matchTime,
        ':hs' => $homeScore, ':as' => $awayScore,
    );

    if ($id > 0) {
        $stmt = $db->prepare(
            'UPDATE spx_matches SET league=:league, round=:round, home_team_id=:home, away_team_id=:away,
             status=:status, minute=:minute, match_time=:time, home_score=:hs, away_score=:as WHERE id=:id'
        );
        $data[':id'] = $id;
        $stmt->execute($data);
        set_flash('比赛已更新');
    } else {
        $stmt = $db->prepare(
            'INSERT INTO spx_matches (league, round, home_team_id, away_team_id, status, minute, match_time, home_score, away_score)
             VALUES (:league, :round, :home, :away, :status, :minute, :time, :hs, :as)'
        );
        $stmt->execute($data);
        set_flash('比赛已添加');
    }
    header('Location: matches.php');
    exit;
}

/* ---------- 删除 ---------- */
if ($action === 'delete') {
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    $stmt = $db->prepare('DELETE FROM spx_matches WHERE id = :id');
    $stmt->execute(array(':id' => $id));
    set_flash('比赛已删除');
    header('Location: matches.php');
    exit;
}

/* ---------- 编辑 ---------- */
if ($action === 'edit') {
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    $stmt = $db->prepare('SELECT * FROM spx_matches WHERE id = :id LIMIT 1');
    $stmt->execute(array(':id' => $id));
    $editing = $stmt->fetch();
}

/* ---------- 列表：搜索 + 分页 ---------- */
$from = ' FROM spx_matches m
          JOIN spx_teams h ON h.id = m.home_team_id
          JOIN spx_teams a ON a.id = m.away_team_id';
$where = ' WHERE 1 = 1';
$params = array();
if ($keyword !== '') {
    $where .= ' AND (m.league LIKE :kw1 OR m.round LIKE :kw2 OR h.name LIKE :kw3 OR a.name LIKE :kw4)';
    $like = '%' . $keyword . '%';
    $params[':kw1'] = $like;
    $params[':kw2'] = $like;
    $params[':kw3'] = $like;
    $params[':kw4'] = $like;
}

$countStmt = $db->prepare('SELECT COUNT(*)' . $from . $where);
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$perPage = 4;
$pages = max(1, (int) ceil($total / $perPage));
$page = isset($_GET['page']) ? (int) $_GET['page'] : 1;
$page = max(1, min($page, $pages));
$offset = ($page - 1) * $perPage;

$stmt = $db->prepare(
    'SELECT m.*, h.name AS home_name, a.name AS away_name' . $from . $where .
    ' ORDER BY m.match_time DESC LIMIT ' . $perPage . ' OFFSET ' . $offset
);
$stmt->execute($params);
$list = $stmt->fetchAll();

$pageTitle = ($action === 'add' || $action === 'edit') ? '编辑比赛' : '比赛管理';
$active = 'matches';
require __DIR__ . '/inc/header.php';
?>
<?php if ($action === 'add' || $action === 'edit'): ?>
  <section class="adm-panel">
    <form method="post" action="matches.php" class="adm-form">
      <input type="hidden" name="id" value="<?php echo $editing ? (int) $editing['id'] : 0; ?>">
      <label>联赛
        <select class="adm-input" name="league">
          <?php foreach (array('中超', '英超') as $lg): ?>
            <option value="<?php echo h($lg); ?>" <?php echo ($editing && $editing['league'] === $lg) ? 'selected' : ''; ?>><?php echo h($lg); ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>轮次
        <input class="adm-input" type="text" name="round" placeholder="第28轮" value="<?php echo $editing ? h($editing['round']) : ''; ?>" required>
      </label>
      <label>主队
        <select class="adm-input" name="home_team_id">
          <?php foreach ($teams as $t): ?>
            <option value="<?php echo (int) $t['id']; ?>" <?php echo ($editing && (int) $editing['home_team_id'] === (int) $t['id']) ? 'selected' : ''; ?>>
              <?php echo h($t['name'] . '（' . $t['league'] . '）'); ?>
            </option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>客队
        <select class="adm-input" name="away_team_id">
          <?php foreach ($teams as $t): ?>
            <option value="<?php echo (int) $t['id']; ?>" <?php echo ($editing && (int) $editing['away_team_id'] === (int) $t['id']) ? 'selected' : ''; ?>>
              <?php echo h($t['name'] . '（' . $t['league'] . '）'); ?>
            </option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>状态
        <select class="adm-input" name="status">
          <?php foreach (array('upcoming' => '未开始', 'live' => '进行中', 'finished' => '已结束') as $val => $text): ?>
            <option value="<?php echo $val; ?>" <?php echo ($editing && $editing['status'] === $val) ? 'selected' : ''; ?>><?php echo $text; ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>比赛时间
        <input class="adm-input" type="text" name="match_time" placeholder="2026-12-08 00:30:00" value="<?php echo $editing ? h($editing['match_time']) : date('Y-m-d H:i:s'); ?>">
      </label>
      <label>主队比分（未开始可留空）
        <input class="adm-input" type="number" name="home_score" min="0" max="99" value="<?php echo ($editing && $editing['home_score'] !== null) ? (int) $editing['home_score'] : ''; ?>">
      </label>
      <label>客队比分（未开始可留空）
        <input class="adm-input" type="number" name="away_score" min="0" max="99" value="<?php echo ($editing && $editing['away_score'] !== null) ? (int) $editing['away_score'] : ''; ?>">
      </label>
      <label>进行分钟（如 48'）
        <input class="adm-input" type="text" name="minute" value="<?php echo $editing ? h($editing['minute']) : ''; ?>">
      </label>
      <div class="adm-actions">
        <button class="adm-btn" type="submit">保存</button>
        <a class="adm-link" href="matches.php">返回列表</a>
      </div>
    </form>
  </section>
<?php else: ?>
  <p><a class="adm-btn adm-btn-small" href="matches.php?action=add">+ 添加比赛</a></p>
  <form class="adm-filter" method="get" action="matches.php">
    <input class="adm-input" type="search" name="keyword" placeholder="搜索联赛、轮次或球队" value="<?php echo h($keyword); ?>">
    <button class="adm-btn adm-btn-small" type="submit">搜索</button>
    <?php if ($keyword !== ''): ?>
      <a class="adm-link" href="matches.php">清除</a>
    <?php endif; ?>
    <span class="adm-muted">共 <?php echo $total; ?> 场，第 <?php echo $page; ?> / <?php echo $pages; ?> 页</span>
  </form>
  <section class="adm-panel">
    <table class="adm-table">
      <thead><tr><th>ID</th><th>联赛</th><th>对阵</th><th>比分</th><th>状态</th><th>时间</th><th>操作</th></tr></thead>
      <tbody>
        <?php if (!$list): ?>
          <tr><td colspan="7" class="adm-muted">没有匹配的比赛</td></tr>
        <?php endif; ?>
        <?php foreach ($list as $m): ?>
          <tr>
            <td><?php echo (int) $m['id']; ?></td>
            <td><?php echo h($m['league'] . ' ' . $m['round']); ?></td>
            <td><?php echo h($m['home_name'] . ' vs ' . $m['away_name']); ?></td>
            <td><?php echo $m['home_score'] === null ? '-' : (int) $m['home_score'] . ' : ' . (int) $m['away_score']; ?></td>
            <td><?php echo $m['status'] === 'live' ? '进行中 ' . h($m['minute']) : ($m['status'] === 'finished' ? '已结束' : '未开始'); ?></td>
            <td><?php echo h($m['match_time']); ?></td>
            <td>
              <a class="adm-link" href="matches.php?action=edit&id=<?php echo (int) $m['id']; ?>">编辑</a>
              <a class="adm-link adm-danger" href="matches.php?action=delete&id=<?php echo (int) $m['id']; ?>"
                 onclick="return confirm('确定删除这场比赛吗？');">删除</a>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
    <?php echo adm_pager($page, $pages, $keyword); ?>
  </section>
<?php endif; ?>
<?php require __DIR__ . '/inc/footer.php'; ?>
