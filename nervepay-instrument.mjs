// Print one line for each fetch() call that a Node.js program makes to an external host.
//
// Usage: node --import ./nervepay-instrument.mjs your-agent.js
// Set NERVEPAY_AUTO_TRACK=false to turn it off.

const originalFetch = globalThis.fetch;

function report(url, method, success, startTime) {
  const result = success ? 'success' : 'failure';
  console.error(`[NervePay] ${method} ${url.hostname} ${url.pathname} ${result} ${Date.now() - startTime}ms`);
}

async function trackedFetch(input, options) {
  const url = new URL(input instanceof Request ? input.url : input);
  if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    return originalFetch(input, options);
  }

  const method = (options?.method ?? input.method ?? 'GET').toUpperCase();
  const startTime = Date.now();
  try {
    const response = await originalFetch(input, options);
    report(url, method, response.ok, startTime);
    return response;
  } catch (error) {
    report(url, method, false, startTime);
    throw error;
  }
}

if (process.env.NERVEPAY_AUTO_TRACK !== 'false') {
  globalThis.fetch = trackedFetch;
}
