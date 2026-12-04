// Provider adapters supply their own HTTP transport and keep control of retries and credentials.
const ARTIFACTKIT_API_VERSION = '2026-12-04';
const ARTIFACTKIT_API_ORIGIN = 'https://api.artifactkit.dev';
const LEAD_CAPTURED = 'artifact.lead.captured';
const EVENT_KINDS = Object.freeze([
    LEAD_CAPTURED,
    'artifact.updated',
    'artifact.version.published',
    'artifact.share.created',
    'artifact.share.revoked',
]);
const ARTIFACT_ID = /^art_[a-z0-9]{16}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function valid(value, pattern, label) {
    if (typeof value !== 'string' || !pattern.test(value)) {
        throw new TypeError('Invalid ArtifactKit ' + label);
    }
    return value;
}

function artifactPath(artifactId) {
    return '/api/artifacts/' + valid(artifactId, ARTIFACT_ID, 'artifact ID');
}

function createLeadClient({ artifactId, request }) {
    const artifact = artifactPath(artifactId);
    const leads = artifact + '/leads';
    const webhooks = artifact + '/webhooks';
    const subscription = (id) => webhooks + '/' + valid(id, UUID, 'subscription ID');
    return {
        listLeads(after) {
            if (after === undefined) return request({ method: 'GET', path: leads });
            const cursor = valid(after, /^\d{1,19}$/, 'lead cursor');
            return request({ method: 'GET', path: leads + '?after=' + cursor });
        },
        subscribe(url, kind = LEAD_CAPTURED) {
            if (!EVENT_KINDS.includes(kind)) throw new TypeError('Unknown ArtifactKit event kind');
            const callback = new URL(url);
            if (callback.protocol !== 'https:' || callback.username || callback.password ||
                callback.hash || callback.port || callback.href.length > 2048) {
                throw new TypeError('Expected an ArtifactKit HTTPS callback URL');
            }
            return request({ method: 'POST', path: webhooks, body: { url: callback.href, kind } });
        },
        getSubscription(id) {
            return request({ method: 'GET', path: subscription(id) });
        },
        unsubscribe(id) {
            return request({ method: 'DELETE', path: subscription(id) });
        },
        getLeadForEvent(id) {
            return request({ method: 'GET', path: leads + '/events/' + valid(id, UUID, 'event ID') });
        },
    };
}

module.exports = {
    ARTIFACTKIT_API_VERSION,
    ARTIFACTKIT_API_ORIGIN,
    ARTIFACT_ID,
    EVENT_KINDS,
    LEAD_CAPTURED,
    artifactPath,
    createLeadClient,
};
