const assert = require('node:assert/strict');
const test = require('node:test');
const { Api, Config, Definition } = require('..');
const { ARTIFACTKIT_API_VERSION, createLeadClient } = require('../lead-client');

const artifact = 'art_0123456789abcdef';
const id = 'b5941afe-c7c4-4048-b4ef-3bb621eacbee';
const accountKey = 'ak_' + '0'.repeat(64);
const leadKey = 'akl_' + 'a'.repeat(64);

test('connector client emits the Cloud lead and webhook contract', async () => {
    const calls = [];
    const client = createLeadClient({ artifactId: artifact, request: (call) => calls.push(call) });
    const prefix = '/api/artifacts/' + artifact;
    await client.listLeads();
    await client.listLeads('10');
    await client.subscribe('https://example.com/callback');
    await client.getLeadForEvent(id);
    await client.getSubscription(id);
    await client.unsubscribe(id);
    assert.deepEqual(calls, [
        { method: 'GET', path: prefix + '/leads' },
        { method: 'GET', path: prefix + '/leads?after=10' },
        { method: 'POST', path: prefix + '/webhooks', body: { url: 'https://example.com/callback', kind: 'artifact.lead.captured' } },
        { method: 'GET', path: prefix + '/leads/events/' + id },
        { method: 'GET', path: prefix + '/webhooks/' + id },
        { method: 'DELETE', path: prefix + '/webhooks/' + id },
    ]);
    assert.throws(() => client.getLeadForEvent('../secret'), /event ID/);
    assert.throws(() => client.subscribe('http://example.com/callback'), /HTTPS/);
    assert.throws(() => client.subscribe('https://example.com/callback', 'private.event'), /event kind/);
    assert.throws(() => createLeadClient({ artifactId: '../../account' }), /artifact ID/);
    assert.equal(calls.length, 6);
});

test('Frigg requester sends the version and scoped bearer to the fixed Cloud origin', async () => {
    const api = new Api();
    const auth = Definition.requiredAuthMethods;
    const calls = [];
    api._request = async (url, options) => {
        calls.push({ url, ...options, headers: await api.addAuthHeaders(options.headers) });
        return [];
    };
    assert.equal(Config.name, Definition.getName());
    await auth.setAuthParams(api, { api_key: leadKey, artifact_id: artifact });
    await auth.testAuthRequest(api);
    const credential = await auth.getCredentialDetails(api, 'example-user');
    assert.match(credential.identifiers.externalId, /^[0-9a-f]{64}$/);
    assert(!JSON.stringify(credential).includes(leadKey));
    await auth.setAuthParams(api, { access_token: accountKey });
    await auth.testAuthRequest(api);
    await api.updateArtifact(artifact, { expectedVersion: 1, html: '<h1>Updated</h1>' });
    assert.equal(calls[0].url, 'https://api.artifactkit.dev/api/artifacts/' + artifact + '/leads');
    assert.equal(calls[0].headers.Authorization, 'Bearer ' + leadKey);
    assert.equal(calls[0].headers['ArtifactKit-Version'], ARTIFACTKIT_API_VERSION);
    assert.equal(calls[0].redirect, 'error');
    assert.equal(calls[1].url, 'https://api.artifactkit.dev/api/artifacts');
    assert.equal(calls[1].headers.Authorization, 'Bearer ' + accountKey);
    assert.equal(calls[2].method, 'PATCH');
    assert.equal(JSON.parse(calls[2].body).expectedVersion, 1);
    await assert.rejects(auth.setAuthParams(api, { api_key: leadKey }), /artifact ID/);
});
