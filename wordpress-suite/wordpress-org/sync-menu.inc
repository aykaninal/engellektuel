    $release = $data['release'] ?? null;
    unset($state['release']);
    if (is_array($release) && is_int($release['revision'] ?? null) && $release['revision'] > 0) {
        $labels = [];
        foreach (['title','reset','increase','decrease','navMore','guideLink','profileTitle','tabNavigate'] as $key) {
            $value = $release['labels'][$key] ?? null;
            if (is_string($value) && strlen($value) <= 180) {
                $labels[$key] = sanitize_text_field($value);
            }
        }
        $state['release'] = ['revision' => $release['revision'], 'labels' => $labels];
    }
    return $state;
