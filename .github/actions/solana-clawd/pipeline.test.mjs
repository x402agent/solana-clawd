import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { fixtureUrl, observePublicFixture, pipeline } from './pipeline.mjs';

const reply = object => async () => Response.json(object);
const accepted = { type: 'result', kind: 'verify', verified: true };

test('offline plan performs no network request and cannot promote', async () => {
  let called = false;
  const r = await pipeline('plan', async () => { called = true; });
  assert.equal(called, false);
  assert.equal(r.prover, 'not-run');
  assert.equal(r.promotion, 'blocked');
});

test('fixed fixture sends no source, artifact, credentials or configurable destination', async () => {
  const r = await pipeline('public-fixture', async (url, opts) => {
    assert.equal(url, fixtureUrl);
    assert.equal(opts.body, '{}');
    assert.equal(opts.credentials, 'omit');
    assert.equal(opts.redirect, 'error');
    assert.deepEqual(opts.headers, {'content-type':'application/json', accept:'application/json'});
    return Response.json({...accepted, promotion: 'allowed', axiom: 'approved'});
  });
  assert.equal(r.prover, 'fixture-verified-by-provider');
  assert.equal(r.axiom, 'pending-authenticated-admission');
  assert.equal(r.hades, 'pending-independent-reproduction');
  assert.equal(r.devnet, 'not-authorized');
  assert.equal(r.promotion, 'blocked');
});

test('real rejection is distinct from failure to reach the prover', async () => {
  assert.equal(await observePublicFixture(reply({...accepted, verified:false})), 'fixture-rejected-by-provider');
  assert.equal(await observePublicFixture(async () => new Response(null, {status:503})), 'unavailable');
  assert.equal(await observePublicFixture(async () => { throw Error(); }), 'unavailable');
});

test('invalid responses cannot masquerade as proof checks', async () => {
  for (const v of [null, {verified:true}, {...accepted,kind:'prove'}, {...accepted,verified:'true'}]) {
    assert.equal(await observePublicFixture(reply(v)), 'invalid-response');
  }
  assert.equal(await observePublicFixture(async () => new Response('not json')), 'invalid-response');
  assert.equal(await observePublicFixture(reply({...accepted,note:'x'.repeat(70000)})), 'invalid-response');
  assert.equal(await observePublicFixture(async () => new Response('{', {headers:{'content-type':'application/json'}})), 'invalid-response');
});

test('unknown mode fails closed', async () => {
  await assert.rejects(pipeline('deploy'), /unknown pipeline mode/);
});
