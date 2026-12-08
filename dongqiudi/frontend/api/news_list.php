<?php
/**
 * 资讯列表接口
 * GET api/news_list.php?category=中超&keyword=海港&limit=10
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

allowMethod('GET');

$category = isset($_GET['category']) ? trim($_GET['category']) : '';
$keyword  = isset($_GET['keyword']) ? trim($_GET['keyword']) : '';
$limit    = isset($_GET['limit']) ? (int) $_GET['limit'] : 20;
if ($limit < 1 || $limit > 50) {
    $limit = 20;
}

$sql = 'SELECT id, title, summary, cover, category, tags, views, is_top, publish_time
        FROM spx_news WHERE 1 = 1';
$params = array();

if ($category !== '' && $category !== '全部') {
    $sql .= ' AND category = :category';
    $params[':category'] = $category;
}
if ($keyword !== '') {
    $sql .= ' AND (title LIKE :keyword OR summary LIKE :keyword OR tags LIKE :keyword)';
    $params[':keyword'] = '%' . $keyword . '%';
}

$sql .= ' ORDER BY is_top DESC, publish_time DESC LIMIT ' . $limit;

$stmt = db()->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

$list = array();
foreach ($rows as $row) {
    $list[] = array(
        'id'       => (int) $row['id'],
        'title'    => $row['title'],
        'summary'  => $row['summary'],
        'cover'    => $row['cover'],
        'category' => $row['category'],
        'tags'     => splitTags($row['tags']),
        'views'    => (int) $row['views'],
        'isTop'    => (int) $row['is_top'],
        'time'     => $row['publish_time'],
    );
}

jsonOk($list);
