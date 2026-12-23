// Метка «Тестовая версия» и запрет для поисковиков. Работает только на пробном адресе github.io.
// На настоящем адресе ничего не делает.
if (location.hostname.endsWith('.github.io')) {
  document.head.insertAdjacentHTML('beforeend', '<meta name="robots" content="noindex">');
  document.querySelector('.foot').insertAdjacentHTML('beforebegin', '<p class="test-label">Тестовая версия сайта</p>');
}
