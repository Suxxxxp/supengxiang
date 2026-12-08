<?php
/**
 * 后台资讯管理：列表 / 新增 / 编辑 / 删除
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/inc/auth.php';
require_once __DIR__ . '/inc/db.php';
require_admin();

$db = adm_db();
$action = isset($_GET['action']) ? $_GET['action'] : 'list';
$editing = null;
$keyword = isset($_GET['keyword']) ? trim($_GET['keyword']) : '';

/* ---------- 保存 ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id       = isset($_POST['id']) ? (int) $_POST['id'] : 0;
    $title    = isset($_POST['title']) ? trim($_POST['title']) : '';
    $summary  = isset($_POST['summary']) ? trim($_POST['summary']) : '';
    $cover    = isset($_POST['cover']) ? trim($_POST['cover']) : '';
    $category = isset($_POST['category']) ? trim($_POST['category']) : '中超';
    $tags     = isset($_POST['tags']) ? trim($_POST['tags']) : '';
    $content  = isset($_POST['content']) ? trim($_POST['content']) : '';
    $isTop    = isset($_POST['is_top']) ? 1 : 0;
    $time     = isset($_POST['publish_time']) && $_POST['publish_time'] !== ''
        ? $_POST['publish_time'] : date('Y-m-d H:i:s');

    if ($title === '' || $content === '') {
        set_flash('标题和正文不能为空');
        $back = $id > 0 ? 'news.php?action=edit&id=' . $id : 'news.php?action=add';
        header('Location: ' . $back);
        exit;
    }

    if ($id > 0) {
        $stmt = $db->prepare(
            'UPDATE spx_news SET title=:title, summary=:summary, cover=:cover, category=:category,
             tags=:tags, content=:content, is_top=:is_top, publish_time=:time WHERE id=:id'
        );
        $stmt->execute(array(
            ':title' => $title, ':summary' => $summary, ':cover' => $cover,
            ':category' => $category, ':tags' => $tags, ':content' => $content,
            ':is_top' => $isTop, ':time' => $time, ':id' => $id,
        ));
        set_flash('资讯已更新');
    } else {
        $stmt = $db->prepare(
            'INSERT INTO spx_news (title, summary, cover, category, tags, content, views, is_top, publish_time)
             VALUES (:title, :summary, :cover, :category, :tags, :content, 0, :is_top, :time)'
        );
        $stmt->execute(array(
            ':title' => $title, ':summary' => $summary, ':cover' => $cover,
            ':category' => $category, ':tags' => $tags, ':content' => $content,
            ':is_top' => $isTop, ':time' => $time,
        ));
        set_flash('资讯已发布');
    }
    header('Location: news.php');
    exit;
}

/* ---------- 删除 ---------- */
if ($action === 'delete') {
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    if ($id > 0) {
        $stmt = $db->prepare('DELETE FROM spx_news WHERE id = :id');
        $stmt->execute(array(':id' => $id));
        set_flash('资讯已删除');
    }
    header('Location: news.php');
    exit;
}

/* ---------- 编辑数据 ---------- */
if ($action === 'edit') {
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    $stmt = $db->prepare('SELECT * FROM spx_news WHERE id = :id LIMIT 1');
    $stmt->execute(array(':id' => $id));
    $editing = $stmt->fetch();
}

/* ---------- 列表：搜索 + 分页 ---------- */
$where = ' WHERE 1 = 1';
$params = array();
if ($keyword !== '') {
    $where .= ' AND (title LIKE :kw1 OR summary LIKE :kw2 OR tags LIKE :kw3)';
    $like = '%' . $keyword . '%';
    $params[':kw1'] = $like;
    $params[':kw2'] = $like;
    $params[':kw3'] = $like;
}

$countStmt = $db->prepare('SELECT COUNT(*) FROM spx_news' . $where);
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$perPage = 4;
$pages = max(1, (int) ceil($total / $perPage));
$page = isset($_GET['page']) ? (int) $_GET['page'] : 1;
$page = max(1, min($page, $pages));
$offset = ($page - 1) * $perPage;

$stmt = $db->prepare(
    'SELECT id, title, category, views, is_top, publish_time FROM spx_news' . $where .
    ' ORDER BY is_top DESC, publish_time DESC LIMIT ' . $perPage . ' OFFSET ' . $offset
);
$stmt->execute($params);
$list = $stmt->fetchAll();

$pageTitle = ($action === 'add' || $action === 'edit') ? '编辑资讯' : '资讯管理';
$active = 'news';
require __DIR__ . '/inc/header.php';
?>
<?php if ($action === 'add' || $action === 'edit'): ?>
  <section class="adm-panel">
    <form method="post" action="news.php" class="adm-form">
      <input type="hidden" name="id" value="<?php echo $editing ? (int) $editing['id'] : 0; ?>">
      <label>标题
        <input class="adm-input" type="text" name="title" value="<?php echo $editing ? h($editing['title']) : ''; ?>" required>
      </label>
      <label>摘要
        <textarea class="adm-textarea" name="summary" rows="2"><?php echo $editing ? h($editing['summary']) : ''; ?></textarea>
      </label>
      <label>封面路径
        <input class="adm-input" type="text" name="cover" value="<?php echo $editing ? h($editing['cover']) : 'images/csl-wuhan.jpg'; ?>">
      </label>
      <label>分类
        <select class="adm-input" name="category">
          <?php foreach (array('中超', '英超', '深度', '评分') as $cat): ?>
            <option value="<?php echo h($cat); ?>" <?php echo ($editing && $editing['category'] === $cat) ? 'selected' : ''; ?>><?php echo h($cat); ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>标签（英文逗号分隔）
        <input class="adm-input" type="text" name="tags" value="<?php echo $editing ? h($editing['tags']) : ''; ?>">
      </label>
      <label>正文（空行分段）
        <textarea class="adm-textarea" name="content" rows="10" required><?php echo $editing ? h($editing['content']) : ''; ?></textarea>
      </label>
      <label>发布时间
        <input class="adm-input" type="text" name="publish_time" placeholder="2026-12-04 20:00:00" value="<?php echo $editing ? h($editing['publish_time']) : date('Y-m-d H:i:s'); ?>">
      </label>
      <label class="adm-check">
        <input type="checkbox" name="is_top" value="1" <?php echo ($editing && (int) $editing['is_top'] === 1) ? 'checked' : ''; ?>> 设为置顶
      </label>
      <div class="adm-actions">
        <button class="adm-btn" type="submit">保存</button>
        <a class="adm-link" href="news.php">返回列表</a>
      </div>
    </form>
  </section>
<?php else: ?>
  <p><a class="adm-btn adm-btn-small" href="news.php?action=add">+ 发布资讯</a></p>
  <form class="adm-filter" method="get" action="news.php">
    <input class="adm-input" type="search" name="keyword" placeholder="搜索标题、摘要或标签" value="<?php echo h($keyword); ?>">
    <button class="adm-btn adm-btn-small" type="submit">搜索</button>
    <?php if ($keyword !== ''): ?>
      <a class="adm-link" href="news.php">清除</a>
    <?php endif; ?>
    <span class="adm-muted">共 <?php echo $total; ?> 条，第 <?php echo $page; ?> / <?php echo $pages; ?> 页</span>
  </form>
  <section class="adm-panel">
    <table class="adm-table">
      <thead><tr><th>ID</th><th>标题</th><th>分类</th><th>阅读</th><th>置顶</th><th>发布时间</th><th>操作</th></tr></thead>
      <tbody>
        <?php if (!$list): ?>
          <tr><td colspan="7" class="adm-muted">没有匹配的资讯</td></tr>
        <?php endif; ?>
        <?php foreach ($list as $row): ?>
          <tr>
            <td><?php echo (int) $row['id']; ?></td>
            <td><?php echo h($row['title']); ?></td>
            <td><?php echo h($row['category']); ?></td>
            <td><?php echo (int) $row['views']; ?></td>
            <td><?php echo (int) $row['is_top'] === 1 ? '是' : '否'; ?></td>
            <td><?php echo h($row['publish_time']); ?></td>
            <td>
              <a class="adm-link" href="news.php?action=edit&id=<?php echo (int) $row['id']; ?>">编辑</a>
              <a class="adm-link adm-danger" href="news.php?action=delete&id=<?php echo (int) $row['id']; ?>"
                 onclick="return confirm('确定删除这条资讯吗？');">删除</a>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
    <?php echo adm_pager($page, $pages, $keyword); ?>
  </section>
<?php endif; ?>
<?php require __DIR__ . '/inc/footer.php'; ?>
