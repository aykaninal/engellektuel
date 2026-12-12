(() => {
  'use strict';
  const options = document.getElementById('secenekler');
  const previews = document.querySelectorAll('.selected-name');
  const status = document.getElementById('active-choice');

  function showSelection() {
    const selected = options.querySelector('input:checked');
    const card = selected.closest('label');
    const url = card.querySelector('img.name').getAttribute('src');
    for (const preview of previews) preview.setAttribute('src', url);
    status.textContent = 'Seçili biçim: ' + card.querySelector('strong').textContent;
  }

  options.addEventListener('change', showSelection);
  window.addEventListener('pageshow', showSelection);
  showSelection();
})();
