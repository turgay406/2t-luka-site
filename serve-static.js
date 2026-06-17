const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

const buildPath = path.join(__dirname, 'client', 'build');

function isAssetRequest(requestPath = '') {
  const cleanPath = String(requestPath || '').split('?')[0];
  return cleanPath.startsWith('/static/') || path.extname(cleanPath) !== '';
}

app.use(express.static(buildPath, { index: false }));

function getInlineReactHtml() {
  const indexPath = path.join(buildPath, 'index.html');
  if (!require('fs').existsSync(indexPath)) {
    return null;
  }

  const fs = require('fs');
  const readAssetText = (assetUrl) => {
    const relativePath = String(assetUrl || '').replace(/^\/+/, '').split('?')[0];
    if (!relativePath) return null;
    const assetPath = path.join(buildPath, ...relativePath.split('/'));
    if (!fs.existsSync(assetPath)) {
      return null;
    }
    return fs.readFileSync(assetPath, 'utf8');
  };
  const toDataUrl = (mimeType, content) => `data:${mimeType};base64,${Buffer.from(String(content || ''), 'utf8').toString('base64')}`;

  let html = fs.readFileSync(indexPath, 'utf8');
  const cssMatch = html.match(/<link[^>]+href="([^"]*\/static\/css\/main\.[^"]+\.css)"[^>]*rel="stylesheet"[^>]*>/i);
  const jsMatch = html.match(/<script[^>]+src="([^"]*\/static\/js\/main\.[^"]+\.js)"[^>]*><\/script>/i);

  if (cssMatch) {
    const cssContent = readAssetText(cssMatch[1]);
    if (cssContent) {
      html = html.replace(cssMatch[0], `<link data-inline-main-css="true" rel="stylesheet" href="${toDataUrl('text/css', cssContent)}">`);
    }
  }

  if (jsMatch) {
    const jsContent = readAssetText(jsMatch[1]);
    if (jsContent) {
      html = html.replace(jsMatch[0], `<script defer data-inline-main-js="true" src="${toDataUrl('text/javascript', jsContent)}"></script>`);
    }
  }

  return html;
}

app.get('*', (req, res) => {
  if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/health')) {
    return res.status(404).json({ message: 'Endpoint bulunamadi' });
  }
  if (isAssetRequest(req.path)) {
    return res.status(404).json({ message: 'Static asset bulunamadi' });
  }
  const inlineHtml = getInlineReactHtml();
  if (inlineHtml) {
    res.setHeader('Cache-Control', 'no-store');
    return res.send(inlineHtml);
  }
  res.sendFile(path.join(buildPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Frontend http://localhost:${PORT} adresinde calisiyor`);
});
