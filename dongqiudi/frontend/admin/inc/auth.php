<?php
/**
 * 后台登录状态与公共方法
 * 学号：24002120405  姓名：spx  时间：2026-12
 */
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

/**
 * 当前登录管理员
 */
function admin_user()
{
    return isset($_SESSION['admin_user']) ? $_SESSION['admin_user'] : null;
}

/**
 * 未登录则跳转登录页
 */
function require_admin()
{
    if (!admin_user()) {
        header('Location: login.php');
        exit;
    }
}

/**
 * 一次性提示
 */
function set_flash($msg)
{
    $_SESSION['admin_flash'] = $msg;
}

function get_flash()
{
    if (empty($_SESSION['admin_flash'])) {
        return '';
    }
    $msg = $_SESSION['admin_flash'];
    unset($_SESSION['admin_flash']);
    return $msg;
}

/**
 * HTML 转义
 */
function h($str)
{
    return htmlspecialchars((string) $str, ENT_QUOTES, 'UTF-8');
}

/**
 * 后台列表分页（自动保留搜索关键词）
 */
function adm_pager($page, $pages, $keyword)
{
    if ($pages <= 1) {
        return '';
    }

    $makeUrl = function ($target) use ($keyword) {
        $params = array('page' => $target);
        if ($keyword !== '') {
            $params['keyword'] = $keyword;
        }
        return '?' . http_build_query($params);
    };

    $html = '<nav class="adm-pager">';
    $html .= $page > 1
        ? '<a class="adm-page" href="' . h($makeUrl($page - 1)) . '">上一页</a>'
        : '<span class="adm-page disabled">上一页</span>';

    for ($i = 1; $i <= $pages; $i++) {
        if ($i === $page) {
            $html .= '<span class="adm-page active">' . $i . '</span>';
        } else {
            $html .= '<a class="adm-page" href="' . h($makeUrl($i)) . '">' . $i . '</a>';
        }
    }

    $html .= $page < $pages
        ? '<a class="adm-page" href="' . h($makeUrl($page + 1)) . '">下一页</a>'
        : '<span class="adm-page disabled">下一页</span>';
    $html .= '</nav>';

    return $html;
}
