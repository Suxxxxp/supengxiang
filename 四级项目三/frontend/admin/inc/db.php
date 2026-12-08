<?php
/**
 * 后台数据库连接
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/../../api/config.php';

function adm_db()
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=' . DB_CHARSET;
    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, array(
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ));
    } catch (PDOException $e) {
        die('<div style="padding:30px;font-family:sans-serif">数据库连接失败，请先启动 MySQL 并导入 database/schema.sql，再检查 api/config.php 配置。</div>');
    }
    return $pdo;
}
