<?php
/**
 * 积分榜 / 射手榜接口
 * GET api/standings.php?league=中超
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

allowMethod('GET');

$league = isset($_GET['league']) ? trim($_GET['league']) : '中超';
if (!in_array($league, array('中超', '英超'), true)) {
    $league = '中超';
}

$stmt = db()->prepare(
    'SELECT s.*, t.name AS team_name, t.logo AS team_logo
     FROM spx_standings s JOIN spx_teams t ON t.id = s.team_id
     WHERE s.league = :league ORDER BY s.points DESC, (s.goals_for - s.goals_against) DESC'
);
$stmt->execute(array(':league' => $league));
$rows = $stmt->fetchAll();

$table = array();
foreach ($rows as $row) {
    $table[] = array(
        'teamId'      => (int) $row['team_id'],
        'teamName'    => $row['team_name'],
        'logo'        => $row['team_logo'],
        'played'      => (int) $row['played'],
        'win'         => (int) $row['win'],
        'draw'        => (int) $row['draw'],
        'loss'        => (int) $row['loss'],
        'goalsFor'    => (int) $row['goals_for'],
        'goalsAgainst'=> (int) $row['goals_against'],
        'points'      => (int) $row['points'],
    );
}

$scorerStmt = db()->prepare(
    'SELECT sc.name, sc.goals, sc.team_id, t.name AS team_name
     FROM spx_scorers sc JOIN spx_teams t ON t.id = sc.team_id
     WHERE sc.league = :league ORDER BY sc.goals DESC'
);
$scorerStmt->execute(array(':league' => $league));
$scorers = array();
foreach ($scorerStmt->fetchAll() as $row) {
    $scorers[] = array(
        'name'   => $row['name'],
        'goals'  => (int) $row['goals'],
        'teamId' => (int) $row['team_id'],
        'teamName' => $row['team_name'],
    );
}

jsonOk(array('league' => $league, 'standings' => $table, 'scorers' => $scorers));
