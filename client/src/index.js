// #region debug-point A:bootstrap-helper
const __dbg = (hypothesisId, msg, data = {}) => {
  if (window.logToPage) {
    const payload = data && Object.keys(data).length ? ` ${JSON.stringify(data)}` : '';
    window.logToPage(`[index:${hypothesisId}] ${msg}${payload}`);
  }
  if (window.__reportDebugEvent) {
    return window.__reportDebugEvent('client/src/index.js', hypothesisId, msg, data);
  }
  return Promise.resolve();
};
// #endregion

// #region debug-point A:runtime-scripts
window.setTimeout(() => {
  __dbg('A', 'runtime script snapshot', {
    href: window.location.href,
    currentScript: document.currentScript?.src || null,
    scripts: Array.from(document.querySelectorAll('script[src]')).map((node) => node.getAttribute('src')),
    performanceScripts: (window.performance?.getEntriesByType?.('resource') || [])
      .map((entry) => entry.name)
      .filter((name) => /static\/js\/main\.[a-f0-9]+\.js/i.test(String(name)))
      .slice(-5)
  });
}, 50);
// #endregion

const showBootstrapFatalError = (error) => {
  const rootElement = document.getElementById('root');
  if (!rootElement) return;
  rootElement.innerHTML = `
    <div style="padding:40px;font-family:sans-serif;max-width:960px;margin:0 auto;color:#721c24;background:#f8d7da;border-radius:8px;">
      <h1>Uygulama Baslatilamadi</h1>
      <p>Bootstrap asamasinda kritik bir hata olustu.</p>
      <pre style="text-align:left;background:white;padding:20px;overflow:auto;">${String(error || '')}</pre>
      <pre style="text-align:left;background:white;padding:20px;overflow:auto;margin-top:12px;">${error?.stack || ''}</pre>
    </div>
  `;
  if (window.__hideInitialLoader) {
    window.__hideInitialLoader();
  }
};

if (window.logToPage) window.logToPage('index.js module evaluation basladi');
if (window.__reportDebugEvent) {
  window.__reportDebugEvent('client/src/index.js', 'A', 'index module evaluation start', {
    href: window.location.href,
    readyState: document.readyState
  });
}

// #region debug-point B:global-error-hooks
window.addEventListener('error', (event) => {
  __dbg('B', 'window error event', {
    message: event?.message || null,
    filename: event?.filename || null,
    lineno: event?.lineno || null,
    colno: event?.colno || null,
    stack: event?.error?.stack || null
  });
});
window.addEventListener('unhandledrejection', (event) => {
  __dbg('B', 'window unhandledrejection event', {
    reason: String(event?.reason || ''),
    stack: event?.reason?.stack || null
  });
});
// #endregion

let React;
let ReactDOM;
let App;

try {
  if (window.logToPage) window.logToPage('React require basliyor...');
  React = require('react');
  if (window.logToPage) window.logToPage('React require tamamlandi', 'success');
  __dbg('A', 'react require success');

  if (window.logToPage) window.logToPage('ReactDOM require basliyor...');
  ReactDOM = require('react-dom/client');
  if (window.logToPage) window.logToPage('ReactDOM require tamamlandi', 'success');
  __dbg('A', 'react-dom require success');

  if (window.logToPage) window.logToPage('index.css require basliyor...');
  require('./index.css');
  if (window.logToPage) window.logToPage('index.css require tamamlandi', 'success');
  __dbg('A', 'index.css require success');
} catch (error) {
  if (window.logToPage) {
    window.logToPage('Bootstrap import hatasi: ' + error, 'error');
    window.logToPage('Stack: ' + (error?.stack || ''), 'error');
  }
  __dbg('B', 'bootstrap import failed', { error: String(error), stack: error?.stack || '' });
  throw error;
}

if (window.logToPage) window.logToPage('index.js dosyası yüklendi');
// #region debug-point A:index-loaded
__dbg('A', 'index.js loaded', { href: window.location.href });
// #endregion

try {
  if (window.logToPage) window.logToPage('App import edilmeye çalışılıyor...');
  // #region debug-point A:before-app-import
  __dbg('A', 'before App require');
  // #endregion
  App = require('./App').default;
  if (window.logToPage) window.logToPage('App başarıyla import edildi', 'success');
  // #region debug-point A:after-app-import
  __dbg('A', 'after App require success');
  // #endregion

  class ErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
      if (window.logToPage) window.logToPage('Hata yakalandı: ' + error, 'error');
      // #region debug-point B:boundary-derived
      __dbg('B', 'error boundary derived state', { error: String(error) });
      // #endregion
      return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
      console.error('React Rendering Error:', error, errorInfo);
      if (window.logToPage) window.logToPage('Component stack: ' + errorInfo.componentStack, 'error');
      // #region debug-point B:boundary-catch
      __dbg('B', 'error boundary caught render error', { error: String(error), stack: errorInfo?.componentStack || '' });
      // #endregion
    }
    render() {
      if (this.state.hasError) {
        return (
          <div style={{ padding: 40, fontFamily: 'sans-serif', textAlign: 'center', color: '#721c24', background: '#f8d7da', borderRadius: 8 }}>
            <h1>Bir Hata Oluştu</h1>
            <p>Uygulama yüklenirken bir render hatasıyla karşılaşıldı.</p>
            <pre style={{ textAlign: 'left', background: 'white', padding: 20, overflow: 'auto' }}>
              {this.state.error?.toString()}
            </pre>
            <pre style={{ textAlign: 'left', background: 'white', padding: 20, overflow: 'auto', marginTop: 12 }}>
              {this.state.error?.stack || ''}
            </pre>
          </div>
        );
      }
      return this.props.children;
    }
  }

  const rootElement = document.getElementById('root');
  if (window.logToPage) window.logToPage('Root elementi bulundu: ' + !!rootElement);
  // #region debug-point A:root-found
  __dbg('A', 'root lookup complete', { found: !!rootElement });
  // #endregion
  if (rootElement) {
    if (window.logToPage) window.logToPage('React root oluşturuluyor...');
    const root = ReactDOM.createRoot(rootElement);
    if (window.logToPage) window.logToPage('App render ediliyor...');
    // #region debug-point A:before-render
    __dbg('A', 'before root.render');
    // #endregion

    root.render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    );
    if (window.logToPage) window.logToPage('Render işlemi tamamlandı', 'success');
    // #region debug-point A:after-render
    __dbg('A', 'after root.render call');
    // #endregion

    window.setTimeout(() => {
      if (window.__markAppBootstrapped) {
        window.__markAppBootstrapped();
      } else if (window.__hideInitialLoader) {
        window.__hideInitialLoader();
      }
      __dbg('E', 'loader hidden after root.render');
    }, 150);

    // #region debug-point C:dom-snapshot
    window.setTimeout(() => {
      const rootHtml = rootElement?.innerHTML || '';
      const appNode = rootElement?.querySelector('.App');
      const rootRect = rootElement?.getBoundingClientRect?.();
      __dbg('C', 'post-render dom snapshot', {
        rootChildCount: rootElement?.childElementCount || 0,
        hasAppNode: !!appNode,
        rootHtmlLength: rootHtml.length,
        bodyBg: window.getComputedStyle(document.body).backgroundColor,
        rootDisplay: rootRect ? `${Math.round(rootRect.width)}x${Math.round(rootRect.height)}` : null,
        textSample: (rootElement?.textContent || '').trim().slice(0, 160)
      });
    }, 1200);
    // #endregion
  }
} catch (error) {
  console.error('Fatal Error:', error);
  if (window.logToPage) {
    window.logToPage('Fatal Hata: ' + error, 'error');
    window.logToPage('Stack: ' + error.stack, 'error');
  }
  // #region debug-point B:fatal
  __dbg('B', 'fatal bootstrap error', { error: String(error), stack: error?.stack || '' });
  // #endregion
  showBootstrapFatalError(error);
}
