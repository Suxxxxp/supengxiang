<?php
/**
 * 比赛列表接口
 * GET api/matches.php?status=live
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

allowMethod('GET');

$status = isset($_GET['status']) ? trim($_GET['status']) : '';

$sql = 'SELECT m.id, m.league, m.round, m.status, m.minute, m.match_time,
               m.home_team_id, m.away_team_id, m.home_score, m.away_score,
               h.name AS home_name, h.logo AS home_logo,
               a.name AS away_name, a.logo AS away_logo
        FROM spx_matches m
        JOIN spx_teams h ON h.id = m.home_team_id
        JOIN spx_teams a ON a.id = m.away_team_id';
$params = array();

if ($status !== '' && in_array($status, array('live', 'finished', 'upcoming'), true)) {
    $sql .= ' WHERE m.status = :status';
    $params[':status'] = $status;
}

$sql .= ' ORDER BY m.match_time ASC';

$stmt = db()->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

$list = array();
foreach ($rows as $row) {
    $list[] = array(
        'id'         => (int) $row['id'],
        'league'     => $row['league'],
        'round'      => $row['round'],
        'status'     => $row['status'],
        'minute'     => $row['minute'],
        'time'       => $row['match_time'],
        'date'       => date('m-d', strtotime($row['match_time'])),
        'homeId'     => (int) $row['home_team_id'],
        'awayId'     => (int) $row['away_team_id'],
        'homeScore'  => $row['home_score'] === null ? null : (int) $row['home_score'],
        'awayScore'  => $row['away_score'] === null ? null : (int) $row['away_score'],
        'homeTeam'   => array('id' => (int) $row['home_team_id'], 'name' => $row['home_name'], 'logo' => $row['home_logo']),
        'awayTeam'   => array('id' => (int) $row['away_team_id'], 'name' => $row['away_name'], 'logo' => $row['away_logo']),
    );
}

jsonOk($list);
