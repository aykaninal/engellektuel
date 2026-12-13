(function () {
    'use strict';
    const settings = document.getElementById('engellektuel-portal-settings');
    if (settings) window.HUB_PORTAL = JSON.parse(settings.textContent);
}());
