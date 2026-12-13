(function () {
    'use strict';
    var source = document.currentScript;
    var choice = source && source.dataset.icon;
    if (['brand','eye','person'].indexOf(choice) < 0) return;
    function apply() {
        var api = window.ErisimDugmesi;
        if (api && typeof api.setLauncherIcon === 'function') api.setLauncherIcon(choice);
    }
    window.addEventListener('erisimdugmesi:ready', function () { setTimeout(apply,0); }, {once:true});
    if (window.ErisimDugmesi) apply();
})();
