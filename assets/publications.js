/* Client-side filtering of the statically rendered publication list. */
(function () {
  'use strict';
  var input = document.getElementById('pub-search');
  if (!input) return;
  var buttons = Array.from(document.querySelectorAll('[data-author]'));
  var entries = Array.from(document.querySelectorAll('.pub-entry'));
  var sections = Array.from(document.querySelectorAll('.pub-year-section'));
  var result = document.getElementById('pub-result-count');
  var params = new URLSearchParams(location.search);
  var author = ['zhou', 'zhang'].includes(params.get('author')) ? params.get('author') : 'all';
  input.value = params.get('q') || '';
  function update() {
    var query = input.value.trim().toLocaleLowerCase();
    var count = 0;
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.author === author));
    });
    entries.forEach(function (entry) {
      var show = (author === 'all' || entry.dataset.authors.split(' ').includes(author)) &&
        (!query || entry.dataset.search.toLocaleLowerCase().includes(query));
      entry.hidden = !show;
      if (show) count++;
    });
    sections.forEach(function (section) {
      section.hidden = !section.querySelector('.pub-entry:not([hidden])');
    });
    document.querySelectorAll('.side a[href^="#y"]').forEach(function (link) {
      var section = document.querySelector(link.getAttribute('href')).closest('.pub-year-section');
      var count = section.querySelectorAll('.pub-entry:not([hidden])').length;
      link.querySelector('.year-count').textContent = count;
      link.setAttribute('aria-disabled', String(count === 0));
    });
    document.getElementById('pub-empty').hidden = count !== 0;
    var en = document.documentElement.dataset.lang === 'en';
    result.textContent = en ? 'Showing ' + count + ' of ' + entries.length + ' papers' :
      '当前显示 ' + count + ' / ' + entries.length + ' 篇论文';
    var url = new URL(location.href);
    if (author === 'all') url.searchParams.delete('author');
    else url.searchParams.set('author', author);
    if (query) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    try { history.replaceState(null, '', url.toString()); } catch (e) {}
  }
  buttons.forEach(function (button) {
    button.addEventListener('click', function () { author = button.dataset.author; update(); });
  });
  input.addEventListener('input', update);
  document.addEventListener('langchange', update);
  update();
}());
