#!/usr/bin/env node
// Record one external API call.
//
// Usage: nervepay-track.mjs SERVICE ENDPOINT success|failure [RESPONSE_TIME_MS] [AMOUNT] [METHOD] [CURRENCY]

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [service, endpoint, result, responseTime, amount, method, currency] = process.argv.slice(2);

if (!service || !endpoint || !['success', 'failure'].includes(result)) {
  console.error('Usage: nervepay-track.mjs SERVICE ENDPOINT success|failure [RESPONSE_TIME_MS] [AMOUNT] [METHOD] [CURRENCY]');
  process.exit(1);
}

const record = { service_name: service, endpoint, success: result === 'success' };
if (method) record.method = method;
if (responseTime) record.response_time_ms = Number(responseTime);
if (amount) record.amount = amount;
if (currency) record.currency = currency;

const script = fileURLToPath(new URL('./nervepay-request.mjs', import.meta.url));
const args = [script, 'POST', '/v1/agent-identity/track-service', JSON.stringify(record)];
const child = spawnSync(process.execPath, args, { stdio: 'inherit' });
process.exit(child.status ?? 1);
