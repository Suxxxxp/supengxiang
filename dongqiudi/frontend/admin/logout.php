<?php
/**
 * 后台退出登录
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/inc/auth.php';

unset($_SESSION['admin_user']);
session_destroy();
header('Location: login.php');
exit;
