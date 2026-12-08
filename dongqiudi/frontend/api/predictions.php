<?php
/**
 * 比分预测接口
 * GET  api/predictions.php          获取我的预测
 * POST api/predictions.php          { "matchId": 2, "homeScore": 1, "awayScore": 2 }
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

session_start();
header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['user_id'])) {
    jsonFail('请先登录');
}
$userId = (int) $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = db()->prepare(
        'SELECT p.*, m.league, m.round, h.name AS home_name, a.name AS away_name
         FROM spx_predictions p
         JOIN spx_matches m ON m.id = p.match_id
         JOIN spx_teams h ON h.id = m.home_team_id
         JOIN spx_teams a ON a.id = m.away_team_id
         WHERE p.user_id = :uid ORDER BY p.id DESC'
    );
    $stmt->execute(array(':uid' => $userId));

    $list = array();
    foreach ($stmt->fetchAll() as $row) {
        $list[] = array(
            'id'        => (int) $row['id'],
            'matchId'   => (int) $row['match_id'],
            'title'     => $row['home_name'] . ' vs ' . $row['away_name'],
            'league'    => $row['league'] . ' ' . $row['round'],
            'homeScore' => (int) $row['home_score'],
            'awayScore' => (int) $row['away_score'],
            'result'    => $row['result'],
            'time'      => $row['created_at'],
        );
    }
    jsonOk($list);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = jsonInput();
    $matchId   = isset($input['matchId']) ? (int) $input['matchId'] : 0;
    $homeScore = isset($input['homeScore']) ? (int) $input['homeScore'] : -1;
    $awayScore = isset($input['awayScore']) ? (int) $input['awayScore'] : -1;

    if ($matchId <= 0 || $homeScore < 0 || $awayScore < 0 || $homeScore > 20 || $awayScore > 20) {
        jsonFail('请填写有效的比赛与比分');
    }

    $check = db()->prepare('SELECT id FROM spx_matches WHERE id = :id LIMIT 1');
    $check->execute(array(':id' => $matchId));
    if (!$check->fetch()) {
        jsonFail('比赛不存在');
    }

    $stmt = db()->prepare(
        'INSERT INTO spx_predictions (user_id, match_id, home_score, away_score, result)
         VALUES (:uid, :mid, :home, :away, :result)'
    );
    $stmt->execute(array(
        ':uid'    => $userId,
        ':mid'    => $matchId,
        ':home'   => $homeScore,
        ':away'   => $awayScore,
        ':result' => '待开奖',
    ));

    jsonOk(array('id' => (int) db()->lastInsertId()), '预测提交成功');
}

jsonFail('不支持的请求方法');
