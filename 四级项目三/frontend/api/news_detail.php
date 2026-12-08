<?php
/**
 * 资讯详情接口
 * GET api/news_detail.php?id=1
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

allowMethod('GET');

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($id <= 0) {
    jsonFail('缺少资讯 id');
}

$stmt = db()->prepare(
    'SELECT id, title, summary, cover, category, tags, content, views, is_top, publish_time
     FROM spx_news WHERE id = :id LIMIT 1'
);
$stmt->execute(array(':id' => $id));
$row = $stmt->fetch();

if (!$row) {
    jsonFail('资讯不存在');
}

/* 阅读量 +1 */
$update = db()->prepare('UPDATE spx_news SET views = views + 1 WHERE id = :id');
$update->execute(array(':id' => $id));

$paragraphs = array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', $row['content']))));

jsonOk(array(
    'id'       => (int) $row['id'],
    'title'    => $row['title'],
    'summary'  => $row['summary'],
    'cover'    => $row['cover'],
    'category' => $row['category'],
    'tags'     => splitTags($row['tags']),
    'views'    => (int) $row['views'] + 1,
    'isTop'    => (int) $row['is_top'],
    'time'     => $row['publish_time'],
    'content'  => $paragraphs,
));
