const isAbortSignal = (value) => value && typeof value.aborted === 'boolean' && typeof value.addEventListener === 'function';

export const fetchWithTimeout = async (input, init = {}, timeoutMs = 4000) => {
  const controller = new AbortController();
  const externalSignal = isAbortSignal(init.signal) ? init.signal : null;
  let timeoutTriggered = false;
  let timeoutId = null;

  const handleExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', handleExternalAbort, { once: true });
    }
  }

  if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
    timeoutId = window.setTimeout(() => {
      timeoutTriggered = true;
      controller.abort();
    }, timeoutMs);
  }

  try {
    return await fetch(input, {
      ...init,
      cache: init.cache || 'no-store',
      signal: controller.signal
    });
  } catch (error) {
    if (timeoutTriggered) {
      const timeoutError = new Error('Istek zaman asimina ugradi');
      timeoutError.name = 'TimeoutError';
      throw timeoutError;
    }
    throw error;
  } finally {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
    if (externalSignal) {
      externalSignal.removeEventListener('abort', handleExternalAbort);
    }
  }
};
