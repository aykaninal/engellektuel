<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

function demo_choice($key, $allowed, $default) {
    $value = $_GET[$key] ?? '';
    return in_array($value, $allowed, true) ? $value : $default;
}

// The sample has no WordPress shell, analytics, admin bar, remote scripts or storage access.
add_action('template_redirect', static function () {
    if (($_GET['engellektuel_demo_sample'] ?? '') !== '1' || !is_page() || is_preview() || is_embed() || is_feed()) {
        return;
    }
    $page = get_queried_object();
    $ref = explode(':', (string) get_post_meta($page->ID, REF, true), 2);
    if ($page->post_status !== 'publish' || $page->post_password !== '' || ($ref[1] ?? '') !== 'demo' || !requested_edition($ref[0])) {
        return;
    }
    if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', array('GET', 'HEAD'), true)) {
        status_header(405);
        header('Allow: GET, HEAD');
        exit;
    }
    $lang = requested_edition($_GET['eng_lang'] ?? '') ?: $ref[0];
    $mode = demo_choice('mode', array('accessibility', 'cookies', 'both'), 'accessibility');
    $icon = demo_choice('icon', array('brand', 'person', 'eye'), 'brand');
    $view = demo_choice('view', array('menu', 'settings', 'color'), '');
    $sample = file_get_contents(__DIR__ . '/demo/sample-' . $lang . '.html');
    $scripts = '';
    if ($mode !== 'cookies') {
        if ($view !== '') {
            $scripts .= '<script>window.addEventListener("erisimdugmesi:ready",function(){' .
                ($view === 'color' ? 'document.getElementById("program").scrollIntoView();' : '') .
                'window.ErisimDugmesi.open(' . wp_json_encode($view) . ');},{once:true});</script>';
        }
        $scripts .= demo_inline_tool('erisim-dugmesi.js', array('icon' => $icon, 'position' => 'right', 'language' => $lang));
    }
    if ($mode !== 'accessibility') {
        $scripts .= demo_inline_tool('engellektuel-consent.js', array('preview' => 'true', 'privacy' => '#demo-notice', 'language' => $lang));
    } else {
        $sample = preg_replace('~<details id="demo-notice"[^>]*>.*?</details>~s', '', $sample, 1);
    }
    status_header(200);
    header('Content-Type: text/html; charset=UTF-8');
    header('X-Robots-Tag: noindex, nofollow');
    header('Referrer-Policy: no-referrer');
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-ancestors 'self'; form-action 'none'; base-uri 'none'");
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') {
        echo str_replace('</body>', $scripts . '</body>', $sample);
    }
    exit;
}, 1);

function demo_inline_tool($file, $attrs) {
    $html = '<script';
    foreach ($attrs as $key => $value) {
        $html .= ' data-' . $key . '="' . esc_attr($value) . '"';
    }
    return $html . '>' . str_ireplace('</script', '<\/script', file_get_contents(__DIR__ . '/demo/' . $file)) . '</script>';
}

function prepare_public_demo($page, $lang, $native) {
    $catalog = catalog($lang);
    $demo = $catalog['demo'];
    $pages = edition_pages($native);
    // Remove only the original generated placeholders. Edited blocks stay in the document.
    add_filter('the_content', static function ($content) use ($demo, $page, $pages, $native, $lang) {
        if ((int) get_the_ID() !== (int) $page->ID) {
            return $content;
        }
        $stock = content_blocks($demo['blocks'], $pages, $lang === $native ? '' : $lang);
        $original = array();
        foreach (parse_blocks($stock) as $block) {
            if ($block['blockName'] !== null) {
                $original[] = serialize_block($block);
            }
        }
        $kept = '';
        foreach (parse_blocks($content) as $block) {
            $markup = serialize_block($block);
            $match = array_search($markup, $original, true);
            if ($match === false) {
                $kept .= $markup;
            } else {
                unset($original[$match]);
            }
        }
        return $kept;
    }, 8);
    add_filter('the_content', static function ($content) use ($page, $lang, $demo) {
        return (int) get_the_ID() === (int) $page->ID ? public_demo_controls($page, $lang, $demo['interactive']) . $content : $content;
    }, 13);
    add_action('wp_enqueue_scripts', static function () {
        wp_enqueue_style('engellektuel-public-demo', plugins_url('public-demo.css', __FILE__), array('engellektuel-page-studio'), CONTENT_VERSION);
        wp_enqueue_script('engellektuel-public-demo', plugins_url('public-demo.js', __FILE__), array(), CONTENT_VERSION, true);
    });
}

function public_demo_controls($page, $lang, $words) {
    $modes = array('accessibility', 'both', 'cookies');
    $mode = demo_choice('mode', $modes, 'accessibility');
    $icon = demo_choice('icon', array('brand', 'person', 'eye'), 'brand');
    $view = demo_choice('view', array('menu', 'settings', 'color'), '');
    $base = add_query_arg(array('page_id' => $page->ID, 'eng_lang' => $lang, 'engellektuel_demo_sample' => '1'), home_url('/'));
    $args = array('mode' => $mode, 'icon' => $icon);
    if ($view !== '') {
        $args['view'] = $view;
    }
    $signup = add_query_arg(array('lang' => $lang, 'account' => 'register', 'service' => $mode), account_url());
    $hint = $view && $mode !== 'cookies' ? $words[$view . 'Hint'] : str_replace('{icon}', $words['icons'][$icon], $words['hints'][$mode]);
    $labels = array('library' => $words['library'], 'icons' => $words['icons'], 'hints' => $words['hints'],
        'modes' => array_intersect_key($words, array_flip($modes)), 'viewHint' => $view ? $words[$view . 'Hint'] : '');
    ob_start();
    ?>
    <div class="eng-public-demo" data-demo-labels="<?php echo esc_attr(wp_json_encode($labels)); ?>">
        <div class="eng-demo-controls">
            <p class="eng-demo-intro"><?php echo esc_html($words['signupHint']); ?></p>
            <a class="eng-demo-signup" href="<?php echo esc_url($signup); ?>"><?php echo esc_html($words['signup']); ?></a>
            <fieldset><legend><?php echo esc_html($words['modeLabel']); ?></legend>
                <?php foreach ($modes as $value) : ?>
                    <label><input type="radio" name="eng-demo-mode" value="<?php echo esc_attr($value); ?>" <?php checked($mode, $value); ?>>
                        <span><?php echo esc_html($words[$value]); ?></span></label>
                <?php endforeach; ?>
            </fieldset>
            <label class="eng-demo-icon"<?php echo $mode === 'cookies' ? ' hidden' : ''; ?>>
                <span><?php echo esc_html($words['iconLabel']); ?></span>
                <select><?php foreach ($words['icons'] as $value => $label) : ?>
                    <option value="<?php echo esc_attr($value); ?>" <?php selected($icon, $value); ?>><?php echo esc_html($value === 'brand' ? 'Engellektuel' : $label); ?></option>
                <?php endforeach; ?></select>
            </label>
            <p class="eng-demo-hint" aria-live="polite"><?php echo esc_html($hint); ?></p>
            <button class="eng-demo-restart" type="button"><?php echo esc_html($words['restart']); ?></button>
        </div>
        <div id="frame-slot"><iframe id="eng-demo-preview" title="<?php echo esc_attr($words['library'] . ' · ' . $words[$mode]); ?>"
            src="<?php echo esc_url(add_query_arg($args, $base)); ?>" referrerpolicy="no-referrer"
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe></div>
    </div>
    <?php
    return ob_get_clean();
}
