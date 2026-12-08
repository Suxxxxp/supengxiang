<?php
/**
 * AI 资讯摘要接口（代理到 Pollinations 免费大模型，无需密钥）
 * POST api/spx_llm.php   { "title": "...", "content": "..." 或 ["...","..."] }
 * 返回 { "code": 0, "msg": "ok", "data": { "summary": "..." } }
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
require_once __DIR__ . '/db.php';

allowMethod('POST');

$input   = jsonInput();
$title   = isset($input['title']) ? trim((string) $input['title']) : '';
$content = isset($input['content']) ? $input['content'] : '';

if (is_array($content)) {
    $content = implode("\n", array_map('trim', $content));
}
$content = trim((string) $content);

if ($title === '' && $content === '') {
    jsonFail('缺少标题或正文，无法生成摘要');
}

/* 控制单次 prompt 长度，避免超长请求（优先 mbstring 按字符截断，缺失时按字节兜底） */
$maxContent = 4000;
if (function_exists('mb_strlen')) {
    if (mb_strlen($content, 'UTF-8') > $maxContent) {
        $content = mb_substr($content, 0, $maxContent, 'UTF-8') . '……';
    }
} elseif (strlen($content) > $maxContent * 3) {
    $content = substr($content, 0, $maxContent * 3) . '……';
}

$prompt = "你是一名专业足球编辑，请用 2～3 句话概括下面这篇足球资讯，"
        . "要求客观、简洁，突出关键比分、胜负关系与赛事影响，不要添加标题：\n"
        . "标题：" . $title . "\n"
        . "正文：" . $content;

$payload = json_encode(array(
    'messages' => array(array('role' => 'user', 'content' => $prompt)),
    'model'    => 'openai',
), JSON_UNESCAPED_UNICODE);

$apiUrl = 'https://text.pollinations.ai/';
$summary = '';
$errMsg = '';

if (function_exists('curl_init')) {
    $ch = curl_init($apiUrl);
    curl_setopt_array($ch, array(
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $payload,
        CURLOPT_HTTPHEADER     => array('Content-Type: application/json'),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 20,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
    ));
    $resp = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($resp === false) {
        $errMsg = 'AI 服务请求失败：' . curl_error($ch);
    } elseif ($code < 200 || $code >= 300) {
        $errMsg = 'AI 服务返回异常（HTTP ' . $code . '）';
    } else {
        $summary = trim((string) $resp);
    }
    curl_close($ch);
} elseif (ini_get('allow_url_fopen')) {
    $ctx = stream_context_create(array(
        'http' => array(
            'method'  => 'POST',
            'header'  => "Content-Type: application/json\r\n",
            'content' => $payload,
            'timeout' => 20,
        ),
        'ssl'  => array(
            'verify_peer'      => false,
            'verify_peer_name' => false,
        ),
    ));
    $resp = @file_get_contents($apiUrl, false, $ctx);
    if ($resp === false) {
        $errMsg = 'AI 服务请求失败（file_get_contents）';
    } else {
        $summary = trim((string) $resp);
    }
} else {
    $errMsg = '服务器未启用 cURL 且 allow_url_fopen 关闭';
}

if ($summary === '') {
    jsonFail($errMsg !== '' ? $errMsg : 'AI 未返回有效摘要');
}

jsonOk(array('summary' => $summary));
