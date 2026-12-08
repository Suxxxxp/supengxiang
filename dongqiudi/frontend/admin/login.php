<?php
/**
 * 后台登录
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/inc/auth.php';
require_once __DIR__ . '/inc/db.php';

if (admin_user()) {
    header('Location: index.php');
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = isset($_POST['username']) ? trim($_POST['username']) : '';
    $password = isset($_POST['password']) ? (string) $_POST['password'] : '';

    if ($username === '' || $password === '') {
        $error = '请输入账号和密码';
    } else {
        $stmt = adm_db()->prepare('SELECT * FROM spx_users WHERE username = :u AND is_admin = 1 LIMIT 1');
        $stmt->execute(array(':u' => $username));
        $row = $stmt->fetch();

        if ($row && hash_equals($row['password'], hash('sha256', $password))) {
            $_SESSION['admin_user'] = array(
                'id'       => (int) $row['id'],
                'username' => $row['username'],
                'nickname' => $row['nickname'],
            );
            set_flash('欢迎回来，' . $row['nickname']);
            header('Location: index.php');
            exit;
        }
        $error = '账号或密码错误（演示账号 admin / spx123456）';
    }
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>后台登录 - 懂球帝</title>
  <link rel="stylesheet" href="admin.css">
</head>
<body class="adm-login-body">
  <form class="adm-login" method="post" action="login.php">
    <h1>懂球帝 <span>后台管理</span></h1>
    <p class="adm-login-sub">学号 24002120405 · spx</p>
    <?php if ($error !== ''): ?>
      <div class="adm-error"><?php echo h($error); ?></div>
    <?php endif; ?>
    <input class="adm-input" type="text" name="username" placeholder="管理员账号" value="<?php echo isset($_POST['username']) ? h($_POST['username']) : ''; ?>" autocomplete="username">
    <input class="adm-input" type="password" name="password" placeholder="密码" autocomplete="current-password">
    <button class="adm-btn" type="submit">登 录</button>
    <p class="adm-login-tip">演示账号：admin / spx123456</p>
  </form>
</body>
</html>
