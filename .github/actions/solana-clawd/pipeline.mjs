import { appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const fixtureUrl = 'https://prover.lean.trading/v1/demo/verify';

export async function observePublicFixture(request = fetch) {
  try {
    const response = await request(fixtureUrl, {
      method: 'POST', redirect: 'error', credentials: 'omit',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: '{}', signal: AbortSignal.timeout(60000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      return 'unavailable';
    }
    if (!response.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      await response.body?.cancel();
      return 'invalid-response';
    }
    if (!response.body) return 'invalid-response';
    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      size += chunk.byteLength;
      if (size > 65536) return 'invalid-response';
      chunks.push(chunk);
    }
    const result = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (result?.type !== 'result' || result.kind !== 'verify' ||
        typeof result.verified !== 'boolean') return 'invalid-response';
    return result.verified ? 'fixture-verified-by-provider' : 'fixture-rejected-by-provider';
  } catch (error) {
    return error instanceof SyntaxError ? 'invalid-response' : 'unavailable';
  }
}

export async function pipeline(mode, request = fetch) {
  if (!['plan', 'public-fixture'].includes(mode)) throw new Error('unknown pipeline mode');
  return {
    build: 'not-run',
    prover: mode === 'public-fixture' ? await observePublicFixture(request) : 'not-run',
    axiom: 'pending-authenticated-admission',
    hades: 'pending-independent-reproduction',
    devnet: 'not-authorized',
    promotion: 'blocked',
  };
}

export async function main(env = process.env) {
  const r = await pipeline(env.CLAWD_MODE ?? 'plan');
  const summary = [
    '## Solana Clawd verification',
    '',
    '- Program build: ' + r.build,
    '- prover.lean.trading (fixed public fixture only): ' + r.prover,
    '- AXIOM: ' + r.axiom,
    '- HADES: ' + r.hades,
    '- Devnet preview: ' + r.devnet,
    '',
    'Promotion blocked. A provider report is not authenticated admission, independent certification, or proof about a PR binary.',
    '',
  ].join('\n');
  if (env.GITHUB_STEP_SUMMARY) await appendFile(env.GITHUB_STEP_SUMMARY, summary);
  else process.stdout.write(summary);
  if (env.GITHUB_OUTPUT) await appendFile(env.GITHUB_OUTPUT,
    'prover=' + r.prover + '\npromotion=' + r.promotion + '\n');
  return env.CLAWD_MODE === 'public-fixture' && r.prover !== 'fixture-verified-by-provider' ? 1 : 0;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().then(code => { process.exitCode = code; }).catch(() => {
    console.error('Solana Clawd action could not record a result.');
    process.exitCode = 1;
  });
}
