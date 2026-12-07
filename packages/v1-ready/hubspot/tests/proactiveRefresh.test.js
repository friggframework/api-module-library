/**
 * HubSpot access tokens live 1800 s, and a refresh returns the same refresh
 * token. So the module opts in to the core proactive refresh: the requester
 * refreshes a token that expires within 5 minutes before the request, and
 * HubSpot never sees the expired token (no 401 EXPIRED_AUTHENTICATION).
 *
 * A new invocation knows the expiry only when the credential stores it.
 */

const { Api } = require('../api');
const { Definition } = require('../definition');

const FIVE_MINUTES_MS = 5 * 60_000;

describe('HubSpot proactive token refresh', () => {
    it('opts in with a 5 minute window', () => {
        expect(Api.refreshBeforeExpiryMs).toBe(FIVE_MINUTES_MS);
    });

    it('persists the access token expiry with the credential', () => {
        expect(
            Definition.requiredAuthMethods.apiPropertiesToPersist.credential
        ).toEqual(['access_token', 'refresh_token', 'accessTokenExpire']);
    });
});
