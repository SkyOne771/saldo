import test from 'node:test';
import assert from 'node:assert/strict';
import { testServer } from './helpers/http.mjs';

test('Folio can only publish totals to the paired profile and disconnect revokes the code', async () => {
  const origin = 'https://folio.example.test';
  const server = await testServer(3297, { FOLIO_ORIGIN: origin });
  try {
    const register = (email) =>
      server.request('auth/register', 'POST', {
        email,
        name: 'Portfolio test',
        password: 'fictional-test-password',
      });
    const owner = await register('owner@example.test');
    const other = await register('other@example.test');
    const state = (await server.request('state', 'GET', null, owner.cookie)).body.state;
    const profile = 'folio/' + state.profiles[0].id;
    const link = await server.request(profile, 'POST', {}, owner.cookie);
    assert.match(link.body.token, /^[a-f0-9]{64}$/);
    const headers = { Origin: origin, Authorization: 'Bearer ' + link.body.token };
    const amounts = { invested: 454.2, portfolio: 530, currency: 'PLN' };
    assert.equal(
      (
        await server.request('folio/push', 'POST', amounts, null, {
          ...headers,
          Origin: 'https://wrong.example.test',
        })
      ).status,
      403,
    );
    const pushed = await server.request('folio/push', 'POST', amounts, null, headers);
    assert.equal(pushed.status, 200);
    assert.equal(pushed.headers.get('access-control-allow-origin'), origin);
    const snapshot = (await server.request(profile, 'GET', null, owner.cookie)).body.snapshot;
    assert.deepEqual({ ...snapshot, updatedAt: undefined }, { ...amounts, updatedAt: undefined });
    assert.equal((await server.request(profile, 'GET', null, other.cookie)).body.snapshot, null);
    assert.equal((await server.request(profile, 'GET')).status, 401);
    assert.equal(
      (await server.request(profile, 'POST', { disconnect: true }, owner.cookie)).status,
      200,
    );
    assert.equal((await server.request('folio/push', 'POST', amounts, null, headers)).status, 401);
    assert.equal((await server.request(profile, 'GET', null, owner.cookie)).body.snapshot, null);
  } finally {
    await server.stop();
  }
});
