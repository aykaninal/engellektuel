<?php
defined( 'ABSPATH' ) || exit;

function edug_nav_labels() {
    $labels = array(
        'tr'=>['Erişilebilirlik','Çerez yönetimi','Açık','Kapalı','Geliştirici için kod örnekleri'],
        'en'=>['Accessibility','Cookie management','On','Off','Code examples for developers'],
        'de'=>['Barrierefreiheit','Cookie-Verwaltung','An','Aus','Codebeispiele'],
        'fr'=>['Accessibilité','Gestion des cookies','Activé','Désactivé','Exemples de code'],
        'es'=>['Accesibilidad','Gestión de cookies','Activo','Inactivo','Ejemplos de código'],
        'el'=>['Προσβασιμότητα','Διαχείριση cookies','Ενεργό','Ανενεργό','Παραδείγματα κώδικα'],
        'ru'=>['Доступность','Управление cookie','Вкл.','Выкл.','Примеры кода'],
        'az'=>['Əlçatanlıq','Kukilərin idarə edilməsi','Aktiv','Deaktiv','Kod nümunələri'],
        'tk'=>['Elýeterlilik','Kukileri dolandyrmak','Açyk','Ýapyk','Kod nusgalary'],
        'ar'=>['إمكانية الوصول','إدارة ملفات تعريف الارتباط','مفعّل','معطّل','أمثلة برمجية'],
        'fa'=>['دسترس‌پذیری','مدیریت کوکی‌ها','فعال','غیرفعال','نمونه کد'],
        'zh'=>['无障碍功能','Cookie 管理','已开启','已关闭','代码示例']
    );
    return $labels[substr(strtolower(get_user_locale()),0,2)] ?? $labels['en'];
}
add_action('admin_menu', function(){
    $l = edug_nav_labels();
    $slug = 'erisim-dugmesi';
    add_menu_page('Engellektuel','Engellektuel','manage_options',$slug,'edug_admin',plugins_url('assets/engellektuel-simge.png',__FILE__));
    add_submenu_page($slug,$l[0].' · Engellektuel',$l[0],'manage_options',$slug,'edug_admin');
    add_submenu_page($slug,$l[1].' · Engellektuel',$l[1],'manage_options','engellektuel-consent','edug_consent_admin');
});
add_action('admin_head',function(){
    echo '<style>#adminmenu #toplevel_page_erisim-dugmesi .wp-menu-image img{width:20px;height:20px;padding:7px 0 0;opacity:1}</style>';
});
add_action('admin_init',function(){
    if ('options-general.php' === ($GLOBALS['pagenow'] ?? '') && 'erisim-dugmesi' === ($GLOBALS['plugin_page'] ?? '') && 'GET' === (isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : '') && current_user_can('manage_options')){
        wp_safe_redirect(admin_url('admin.php?page=erisim-dugmesi'));
        exit;
    }
},1);
add_action('admin_enqueue_scripts',function(){
    if (in_array($GLOBALS['plugin_page'] ?? '',['erisim-dugmesi','engellektuel-consent'],true) && current_user_can('manage_options')){
        wp_enqueue_style('edug-dashboard',plugins_url('assets/dashboard.css',__FILE__),[],EDUG_VERSION);
    }
});
function edug_nav_header($active){
    $l = edug_nav_labels();
    $on = [edug_options()['enabled'],edug_consent_options()['enabled']];
    ?>
    <h1><img src="<?php echo esc_url(plugins_url('assets/engellektuel-simge.png',__FILE__)); ?>" width="38" height="38" alt="">Engellektuel</h1>
    <nav aria-label="Engellektuel">
    <?php foreach (['erisim-dugmesi','engellektuel-consent'] as $i=>$page): ?>
        <a href="<?php echo esc_url(admin_url('admin.php?page='.$page)); ?>" <?php if ($i===$active) echo 'aria-current="page"'; ?>>
            <span class="dashicons dashicons-<?php echo $i ? 'privacy' : 'universal-access-alt'; ?>" aria-hidden="true"></span>
            <?php echo esc_html($l[$i]); ?>
            <small class="<?php echo $on[$i] ? 'ed-on' : 'ed-off'; ?>"><?php echo esc_html($l[$on[$i] ? 2 : 3]); ?></small>
        </a>
    <?php endforeach; ?>
    </nav>
    <?php
}
