<?php
/**
 * 用户接口：登录 / 注册 / 退出
 * POST api/auth.php   { "action": "login", "username": "...", "password": "..." }
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

session_start();
allowMethod('POST');

$input  = jsonInput();
$action = isset($input['action']) ? $input['action'] : '';

/**
 * 统一输出用户信息
 */
function userPayload($row)
{
    return array(
        'id'       => (int) $row['id'],
        'username' => $row['username'],
        'nickname' => $row['nickname'],
        'avatar'   => $row['avatar'],
        'level'    => (int) $row['level'],
    );
}

if ($action === 'logout') {
    unset($_SESSION['user_id']);
    session_destroy();
    jsonOk(null, '已退出登录');
}

$username = isset($input['username']) ? trim($input['username']) : '';
$password = isset($input['password']) ? (string) $input['password'] : '';

if ($username === '' || $password === '') {
    jsonFail('请输入用户名和密码');
}

if ($action === 'login') {
    $stmt = db()->prepare('SELECT * FROM spx_users WHERE username = :username LIMIT 1');
    $stmt->execute(array(':username' => $username));
    $row = $stmt->fetch();

    if (!$row || hash('sha256', $password) !== $row['password']) {
        jsonFail('用户名或密码错误');
    }
    $_SESSION['user_id'] = (int) $row['id'];
    jsonOk(userPayload($row), '登录成功');
}

if ($action === 'register') {
    if (mb_strlen($username) < 4 || mb_strlen($username) > 16) {
        jsonFail('用户名需为 4-16 位');
    }
    if (strlen($password) < 6) {
        jsonFail('密码不少于 6 位');
    }
    if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
        jsonFail('用户名只能包含字母、数字和下划线');
    }

    $check = db()->prepare('SELECT id FROM spx_users WHERE username = :username LIMIT 1');
    $check->execute(array(':username' => $username));
    if ($check->fetch()) {
        jsonFail('该用户名已注册');
    }

    $nickname = isset($input['nickname']) && trim($input['nickname']) !== ''
        ? trim($input['nickname']) : $username;

    $stmt = db()->prepare(
        'INSERT INTO spx_users (username, password, nickname, avatar, level, is_admin)
         VALUES (:username, :password, :nickname, :avatar, 1, 0)'
    );
    $stmt->execute(array(
        ':username' => $username,
        ':password' => hash('sha256', $password),
        ':nickname' => $nickname,
        ':avatar'   => 'images/头像.jpg',
    ));

    $row = array(
        'id'       => (int) db()->lastInsertId(),
        'username' => $username,
        'nickname' => $nickname,
        'avatar'   => 'images/头像.jpg',
        'level'    => 1,
    );
    $_SESSION['user_id'] = $row['id'];
    jsonOk(userPayload($row), '注册成功');
}

jsonFail('未知操作');
