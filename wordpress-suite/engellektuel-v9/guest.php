<?php
namespace EngV94;
defined('ABSPATH') || exit;

function guest97($html) {
    $block = file_get_contents(__DIR__ . '/guest.html');
    return str_replace('<!--guest97-->', str_replace('@@downloads@@', esc_url(plugins_url('downloads/', __FILE__)), $block), $html);
}

// Serve the public Wix script without a site key or an authenticated session.
add_action('template_redirect', static function () {
    if (($_GET['eng_free_menu'] ?? '') !== '1' || is_admin()) return;
    if (!in_array($_SERVER['REQUEST_METHOD'] ?? '', ['GET','HEAD'], true)) {
        status_header(405);
        exit;
    }
    $file = __DIR__ . '/downloads/menu.js';
    if (!is_readable($file)) {
        status_header(404);
        exit;
    }
    status_header(200);
    header('Content-Type: application/javascript; charset=UTF-8');
    header('X-Content-Type-Options: nosniff');
    header('Cross-Origin-Resource-Policy: cross-origin');
    header('Cache-Control: public, max-age=3600');
    if ($_SERVER['REQUEST_METHOD']==='GET') readfile($file);
    exit;
}, -110);
