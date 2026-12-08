<?php
/**
 * 公共数据库连接与 JSON 输出方法
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

/**
 * 获取 PDO 单例
 */
function db()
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
        jsonFail('数据库连接失败，请检查 api/config.php 与 MySQL 服务');
    }
    return $pdo;
}

/**
 * 成功响应
 */
function jsonOk($data = null, $msg = 'ok')
{
    echo json_encode(array('code' => 0, 'msg' => $msg, 'data' => $data), JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * 失败响应
 */
function jsonFail($msg = '请求失败', $code = 1)
{
    echo json_encode(array('code' => $code, 'msg' => $msg, 'data' => null), JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * 读取 JSON 请求体
 */
function jsonInput()
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : array();
}

/**
 * 只允许指定请求方法
 */
function allowMethod($method)
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        jsonFail('仅支持 ' . $method . ' 请求');
    }
}

/**
 * 标签字符串转数组
 */
function splitTags($tags)
{
    if (!$tags) {
        return array();
    }
    return array_values(array_filter(array_map('trim', explode(',', $tags))));
}
