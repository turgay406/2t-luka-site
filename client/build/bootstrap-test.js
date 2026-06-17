window.__dbgReport && window.__dbgReport('T', 'bootstrap test script loaded', {
  href: window.location.href
});

window.addEventListener('load', function() {
  var status = document.getElementById('status');
  if (status) {
    status.textContent = 'Harici JS basariyla calisti.';
    status.className = 'ok';
  }

  if (window.__testLog) {
    window.__testLog('HTML yuklendi', 'ok');
    window.__testLog('bootstrap-test.js calisti', 'ok');
    window.__testLog('window load olayi alindi', 'ok');
  }

  window.__dbgReport && window.__dbgReport('T', 'bootstrap test load finished', {
    href: window.location.href
  });
});
