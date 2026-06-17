const http = require('http');
const PORT = 8888;

const testHTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>React Bundle Test</title>
  <link rel="stylesheet" href="http://localhost:3000/static/css/main.42f281ac.css">
  <style>
    #status { padding: 10px; margin: 10px; font-family: monospace; }
    .ok { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
    .error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
    .loading { background: #fff3cd; color: #856404; border: 1px solid #ffeaa7; }
  </style>
</head>
<body>
  <h2 style="padding:10px;">React Bundle Y\u00fckleme Testi</h2>
  <div id="status" class="loading">Bundle y\u00fckleniyor...</div>
  <div id="error-log" style="display:none;position:fixed;bottom:0;left:0;right:0;max-height:300px;overflow:auto;background:#1a1a2e;color:#eee;padding:15px;font-family:monospace;font-size:13px;z-index:99999;white-space:pre-wrap;"></div>
  <div id="root">Loading React...</div>
  
  <script>
    var errorLog = document.getElementById('error-log');
    var statusEl = document.getElementById('status');
    
    function logError(msg) {
      errorLog.style.display = 'block';
      errorLog.textContent += msg + '\\n';
      console.error(msg);
    }
    
    window.onerror = function(msg, url, line, col, error) {
      logError('JS ERROR: ' + msg + ' (line ' + line + ')');
      statusEl.className = 'error';
      statusEl.textContent = 'HATA: ' + msg;
    };
    
    window.addEventListener('unhandledrejection', function(e) {
      logError('PROMISE ERROR: ' + e.reason);
    });
    
    console.log('Page loaded, loading React bundle...');
    
    // Check after 5 seconds
    setTimeout(function() {
      var root = document.getElementById('root');
      if (root && root.children.length > 0) {
        statusEl.className = 'ok';
        statusEl.textContent = 'BASARILI: React y\u00fcklendi! (' + root.children.length + ' child element)';
      } else {
        statusEl.className = 'error';
        statusEl.textContent = 'BASARISIZ: Root div hala bos (React yuklenmedi)';
        logError('Root div has ' + (root ? root.children.length : 0) + ' children');
        logError('Root innerHTML: ' + (root ? root.innerHTML.substring(0, 200) : 'null'));
      }
    }, 5000);
  </script>
  <script src="http://localhost:3000/static/js/main.de79a503.js" onerror="logError('SCRIPT LOAD FAILED: Bundle indirilemedi!')"></script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(testHTML);
});

server.listen(PORT, () => {
  console.log('Test server: http://localhost:' + PORT);
  console.log('Bu sayfayi tarayicinizda acin ve sonucu paylasın.');
  console.log('Sayfa React bundle\'i yukleyip hatalari gosterecek.');
});
