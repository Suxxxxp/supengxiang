<?php
/**
 * 球队详情接口
 * GET api/team_detail.php?id=1
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

allowMethod('GET');

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($id <= 0) {
    jsonFail('缺少球队 id');
}

$stmt = db()->prepare('SELECT * FROM spx_teams WHERE id = :id LIMIT 1');
$stmt->execute(array(':id' => $id));
$row = $stmt->fetch();

if (!$row) {
    jsonFail('球队不存在');
}

jsonOk(array(
    'id'      => (int) $row['id'],
    'name'    => $row['name'],
    'enName'  => $row['en_name'],
    'logo'    => $row['logo'],
    'league'  => $row['league'],
    'city'    => $row['city'],
    'coach'   => $row['coach'],
    'stadium' => $row['stadium'],
    'founded' => $row['founded'],
    'intro'   => $row['intro'],
));
