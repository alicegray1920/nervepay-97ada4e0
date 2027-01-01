#!/usr/bin/env node
// Look up agent information or record an API call.
// This version works offline. It prints sample data and does not contact the NervePay API.
//
// Usage: nervepay-request.mjs METHOD PATH [BODY_JSON]

const did = process.env.NERVEPAY_DID || 'did:nervepay:agent:abc123xyz';

const routes = {
  'GET /v1/agent-identity/whoami': () => ({ did, name: 'My Agent', reputation_score: 50 }),
  'GET /v1/agent-identity/capabilities': () => ({
    did,
    allowed_operations: ['whoami', 'track-service'],
    spending_limit: { amount: '0.00', currency: 'USD' },
  }),
  'POST /v1/agent-identity/track-service': (body) => ({ recorded: body }),
};

function print(status, data) {
  console.log(JSON.stringify({ ok: status === 200, status, offline: true, data }, null, 2));
  if (status !== 200) process.exitCode = 1;
}

function main() {
  const [method, path, bodyText] = process.argv.slice(2);
  if (!method || !path) {
    console.error('Usage: nervepay-request.mjs METHOD PATH [BODY_JSON]');
    process.exitCode = 1;
    return;
  }

  const route = routes[`${method.toUpperCase()} ${path.split('?')[0]}`];
  if (!route) {
    print(404, { error: 'Not available in offline mode' });
    return;
  }

  let body = {};
  try {
    if (bodyText) body = JSON.parse(bodyText);
  } catch {
    print(400, { error: 'The body is not valid JSON' });
    return;
  }
  print(200, route(body));
}

main();
