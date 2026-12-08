<?php
/**
 * 后台用户管理：列表 / 新增 / 编辑 / 删除 / 搜索 / 分页
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/inc/auth.php';
require_once __DIR__ . '/inc/db.php';
require_admin();

$db = adm_db();
$me = admin_user();
$action = isset($_GET['action']) ? $_GET['action'] : '';
$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$keyword = isset($_GET['keyword']) ? trim($_GET['keyword']) : '';
$editing = null;

/* ---------- 新增 / 编辑保存 ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id       = isset($_POST['id']) ? (int) $_POST['id'] : 0;
    $username = isset($_POST['username']) ? trim($_POST['username']) : '';
    $nickname = isset($_POST['nickname']) ? trim($_POST['nickname']) : '';
    $password = isset($_POST['password']) ? (string) $_POST['password'] : '';
    $level    = isset($_POST['level']) ? (int) $_POST['level'] : 1;
    $isAdmin  = isset($_POST['is_admin']) ? 1 : 0;
    $back     = $id > 0 ? 'users.php?action=edit&id=' . $id : 'users.php?action=add';

    if (mb_strlen($username) < 4 || mb_strlen($username) > 16 || !preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
        set_flash('用户名需为 4-16 位字母、数字或下划线');
        header('Location: ' . $back);
        exit;
    }

    if ($id === 0 && strlen($password) < 6) {
        set_flash('新增用户时密码不能少于 6 位');
        header('Location: ' . $back);
        exit;
    }

    if ($id > 0 && $password !== '' && strlen($password) < 6) {
        set_flash('新密码不能少于 6 位');
        header('Location: ' . $back);
        exit;
    }

    $check = $db->prepare('SELECT id FROM spx_users WHERE username = :username AND id <> :id LIMIT 1');
    $check->execute(array(':username' => $username, ':id' => $id));
    if ($check->fetch()) {
        set_flash('该用户名已被占用');
        header('Location: ' . $back);
        exit;
    }

    if ($nickname === '') {
        $nickname = $username;
    }
    $level = max(1, min(99, $level));
    if ($id > 0 && $id === (int) $me['id']) {
        $isAdmin = 1;
    }

    if ($id > 0) {
        if ($password !== '') {
            $stmt = $db->prepare(
                'UPDATE spx_users SET username = :username, nickname = :nickname, level = :level,
                 is_admin = :is_admin, password = :password WHERE id = :id'
            );
            $stmt->execute(array(
                ':username' => $username, ':nickname' => $nickname, ':level' => $level,
                ':is_admin' => $isAdmin, ':password' => hash('sha256', $password), ':id' => $id,
            ));
        } else {
            $stmt = $db->prepare(
                'UPDATE spx_users SET username = :username, nickname = :nickname,
                 level = :level, is_admin = :is_admin WHERE id = :id'
            );
            $stmt->execute(array(
                ':username' => $username, ':nickname' => $nickname,
                ':level' => $level, ':is_admin' => $isAdmin, ':id' => $id,
            ));
        }
        set_flash('用户已更新');
    } else {
        $stmt = $db->prepare(
            'INSERT INTO spx_users (username, password, nickname, avatar, level, is_admin)
             VALUES (:username, :password, :nickname, :avatar, :level, :is_admin)'
        );
        $stmt->execute(array(
            ':username' => $username,
            ':password' => hash('sha256', $password),
            ':nickname' => $nickname,
            ':avatar'   => 'images/头像.jpg',
            ':level'    => $level,
            ':is_admin' => $isAdmin,
        ));
        set_flash('用户已添加');
    }

    header('Location: users.php');
    exit;
}

/* ---------- 删除用户 ---------- */
if ($action === 'delete' && $id > 0 && $id !== (int) $me['id']) {
    $db->prepare('DELETE FROM spx_predictions WHERE user_id = :id')->execute(array(':id' => $id));
    $stmt = $db->prepare('DELETE FROM spx_users WHERE id = :id AND is_admin = 0');
    $stmt->execute(array(':id' => $id));
    set_flash('用户已删除');
    header('Location: users.php');
    exit;
}

/* ---------- 切换管理员 ---------- */
if ($action === 'toggle' && $id > 0 && $id !== (int) $me['id']) {
    $stmt = $db->prepare('UPDATE spx_users SET is_admin = 1 - is_admin WHERE id = :id');
    $stmt->execute(array(':id' => $id));
    set_flash('用户角色已更新');
    header('Location: users.php');
    exit;
}

/* ---------- 编辑数据 ---------- */
if ($action === 'edit' && $id > 0) {
    $stmt = $db->prepare('SELECT * FROM spx_users WHERE id = :id LIMIT 1');
    $stmt->execute(array(':id' => $id));
    $editing = $stmt->fetch();
}

/* ---------- 列表：搜索 + 分页 ---------- */
$where = ' WHERE 1 = 1';
$params = array();
if ($keyword !== '') {
    $where .= ' AND (u.username LIKE :kw1 OR u.nickname LIKE :kw2)';
    $like = '%' . $keyword . '%';
    $params[':kw1'] = $like;
    $params[':kw2'] = $like;
}

$countStmt = $db->prepare('SELECT COUNT(*) FROM spx_users u' . $where);
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$perPage = 8;
$pages = max(1, (int) ceil($total / $perPage));
$page = isset($_GET['page']) ? (int) $_GET['page'] : 1;
$page = max(1, min($page, $pages));
$offset = ($page - 1) * $perPage;

$stmt = $db->prepare(
    'SELECT u.id, u.username, u.nickname, u.level, u.is_admin, u.created_at,
            (SELECT COUNT(*) FROM spx_predictions p WHERE p.user_id = u.id) AS predict_count
     FROM spx_users u' . $where . ' ORDER BY u.id ASC LIMIT ' . $perPage . ' OFFSET ' . $offset
);
$stmt->execute($params);
$users = $stmt->fetchAll();

$pageTitle = ($action === 'add' || $action === 'edit') ? '编辑用户' : '用户管理';
$active = 'users';
require __DIR__ . '/inc/header.php';
?>
<?php if ($action === 'add' || $action === 'edit'): ?>
  <section class="adm-panel">
    <form method="post" action="users.php" class="adm-form">
      <input type="hidden" name="id" value="<?php echo $editing ? (int) $editing['id'] : 0; ?>">
      <label>用户名
        <input class="adm-input" type="text" name="username" placeholder="4-16 位字母、数字或下划线"
               value="<?php echo $editing ? h($editing['username']) : ''; ?>" required>
      </label>
      <label>昵称
        <input class="adm-input" type="text" name="nickname" placeholder="留空则与用户名相同"
               value="<?php echo $editing ? h($editing['nickname']) : ''; ?>">
      </label>
      <label>密码<?php echo $editing ? '（留空则不修改）' : ''; ?>
        <input class="adm-input" type="password" name="password" autocomplete="new-password"
               placeholder="<?php echo $editing ? '不修改请留空' : '不少于 6 位'; ?>" <?php echo $editing ? '' : 'required'; ?>>
      </label>
      <label>等级
        <input class="adm-input" type="number" name="level" min="1" max="99"
               value="<?php echo $editing ? (int) $editing['level'] : 1; ?>">
      </label>
      <label class="adm-check">
        <input type="checkbox" name="is_admin" value="1" <?php echo ($editing && (int) $editing['is_admin'] === 1) ? 'checked' : ''; ?>> 设为管理员
      </label>
      <?php if ($editing && (int) $editing['id'] === (int) $me['id']): ?>
        <p class="adm-muted">当前登录账号会保持管理员身份。</p>
      <?php endif; ?>
      <div class="adm-actions">
        <button class="adm-btn" type="submit">保存</button>
        <a class="adm-link" href="users.php">返回列表</a>
      </div>
    </form>
  </section>
<?php else: ?>
  <p><a class="adm-btn adm-btn-small" href="users.php?action=add">+ 添加用户</a></p>
  <form class="adm-filter" method="get" action="users.php">
    <input class="adm-input" type="search" name="keyword" placeholder="搜索用户名或昵称" value="<?php echo h($keyword); ?>">
    <button class="adm-btn adm-btn-small" type="submit">搜索</button>
    <?php if ($keyword !== ''): ?>
      <a class="adm-link" href="users.php">清除</a>
    <?php endif; ?>
    <span class="adm-muted">共 <?php echo $total; ?> 人，第 <?php echo $page; ?> / <?php echo $pages; ?> 页</span>
  </form>
  <section class="adm-panel">
    <table class="adm-table">
      <thead><tr><th>ID</th><th>用户名</th><th>昵称</th><th>等级</th><th>预测数</th><th>角色</th><th>注册时间</th><th>操作</th></tr></thead>
      <tbody>
        <?php if (!$users): ?>
          <tr><td colspan="8" class="adm-muted">没有匹配的用户</td></tr>
        <?php endif; ?>
        <?php foreach ($users as $u): ?>
          <tr>
            <td><?php echo (int) $u['id']; ?></td>
            <td><?php echo h($u['username']); ?></td>
            <td><?php echo h($u['nickname']); ?></td>
            <td>LV<?php echo (int) $u['level']; ?></td>
            <td><?php echo (int) $u['predict_count']; ?></td>
            <td><?php echo (int) $u['is_admin'] === 1 ? '管理员' : '普通用户'; ?></td>
            <td><?php echo h($u['created_at']); ?></td>
            <td>
              <a class="adm-link" href="users.php?action=edit&id=<?php echo (int) $u['id']; ?>">编辑</a>
              <?php if ((int) $u['id'] !== (int) $me['id']): ?>
                <a class="adm-link" href="users.php?action=toggle&id=<?php echo (int) $u['id']; ?>">
                  <?php echo (int) $u['is_admin'] === 1 ? '设为普通用户' : '设为管理员'; ?>
                </a>
                <?php if ((int) $u['is_admin'] === 0): ?>
                  <a class="adm-link adm-danger" href="users.php?action=delete&id=<?php echo (int) $u['id']; ?>"
                     onclick="return confirm('确定删除该用户及其预测记录吗？');">删除</a>
                <?php endif; ?>
              <?php else: ?>
                <span class="adm-muted">当前账号</span>
              <?php endif; ?>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
    <?php echo adm_pager($page, $pages, $keyword); ?>
  </section>
<?php endif; ?>
<?php require __DIR__ . '/inc/footer.php'; ?>
