# ADR 0004: Provider-specific OAuth token exchange, refresh and rotation handling

## Status

Accepted (recorded from code comments)

## Context

Token endpoints in these providers have constraints that the generic OAuth2Requester flow violates: stray Bearer headers, single-use grants, PKCE verifiers, query-string tokens and rotating tokens. The reasoning below was originally written as comments in the source and was moved here during the comment cleanup; it is preserved verbatim.

### Covered files and symbols

- `packages/v1-ready/asana/api.js` (pre-cleanup line 60): `Api.getTokenFromCode`
- `packages/v1-ready/asana/api.js` (pre-cleanup line 70): `Api.setTokens`
- `packages/v1-ready/ironclad/api.js` (pre-cleanup line 61): `Api.getTokenFromCode`
- `packages/v1-ready/salesforce/api.js` (pre-cleanup line 17): `Api.STATE_VERIFIER_DELIMITER`
- `packages/v1-ready/salesforce/api.js` (pre-cleanup line 82): `Api.getAuthorizationUri`
- `packages/v1-ready/salesforce/api.js` (pre-cleanup line 175): `Api.getAccessToken`
- `packages/v1-ready/freshbooks/api.js` (pre-cleanup line 84): `Api._rawRequest`
- `packages/v1-ready/freshbooks/api.js` (pre-cleanup line 93): `Api._refreshAuthOnce`
- `packages/needs-updating/yotpo/api/appDeveloperApi.js` (pre-cleanup line 21): `appDeveloperApi._request`
- `packages/needs-updating/personio/api.js` (pre-cleanup line 50): `Api.getToken`

### Recorded reasoning

#### `packages/v1-ready/asana/api.js` - `Api.getTokenFromCode`

Original comment:

> The token request will fail if Bearer header is applied
> Therefore,  there happens to be an access_token, remove it

What the code does: getTokenFromCode deletes this.access_token before delegating to OAuth2Requester.getTokenFromCode so no Authorization: Bearer header is sent on the token exchange.

#### `packages/v1-ready/asana/api.js` - `Api.setTokens`

Original comment:

> Asana provides only one long lived refresh token, so we don't need to replace it.

What the code does: setTokens sets the access token unconditionally but overwrites this.refresh_token only when the token response actually contains one.

#### `packages/v1-ready/ironclad/api.js` - `Api.getTokenFromCode`

Original comment:

> The token request will fail if Bearer header is applied
> Therefore,  there happens to be an access_token, remove it

What the code does: getTokenFromCode deletes any existing this.access_token before delegating to the parent implementation, so the token request goes out without a Bearer Authorization header.

#### `packages/v1-ready/salesforce/api.js` - `Api.STATE_VERIFIER_DELIMITER`

Original comment:

> URL-unreserved and outside the base64url alphabet.

What the code does: STATE_VERIFIER_DELIMITER ("~") separates the caller's OAuth state from the PKCE code verifier packed into the state parameter, and is used to split them again on the callback.

#### `packages/v1-ready/salesforce/api.js` - `Api.getAuthorizationUri`

Original comment:

> Recreate oauth2 with a fresh PKCE verifier for this auth flow only.
> We don't keep useVerifier: true on the long-lived instance because
> jsforce would send the stale verifier on every token refresh, which
> Salesforce rejects with "unexpected code verifier".

What the code does: The authorization-URL path replaces this.oauth2 with a new jsforce.OAuth2 instance that has useVerifier enabled, so a PKCE verifier exists for this one authorization flow only.

#### `packages/v1-ready/salesforce/api.js` - `Api.getAccessToken`

Original comment:

> Clear verifier so it is not sent on future token refreshes

What the code does: After the authorization-code exchange succeeds, the PKCE code verifier is nulled on both this.oauth2 and this.conn.oauth2 (jsforce would otherwise resend it on token refresh, which Salesforce rejects).

#### `packages/v1-ready/freshbooks/api.js` - `Api._rawRequest`

Original comment:

> FreshBooks refresh tokens and codes are single-use: a retry after a
> lost 2xx re-sends a grant FreshBooks already consumed. Starting past
> the last backoff slot sends the token request once.

What the code does: _rawRequest overrides the requester so that token-endpoint requests start with the attempt counter past the last backoff slot, which disables retries for them; other requests keep normal backoff.

#### `packages/v1-ready/freshbooks/api.js` - `Api._refreshAuthOnce`

Original comment:

> A 401 on the token request itself must not start a refresh: that
> would post a second single-use grant.

What the code does: _refreshAuthOnce is overridden so that a 401 returned by the token request itself does not trigger another token refresh.

#### `packages/needs-updating/yotpo/api/appDeveloperApi.js` - `appDeveloperApi._request`

Original comment:

> Making sure we append the access_token to the query since that;s the only way it works

What the code does: Overrides OAuth2Requester._request to copy this.access_token into options.query before delegating to super, because the Yotpo App Developer API only accepts the token as a query parameter.

#### `packages/needs-updating/personio/api.js` - `Api.getToken`

Original comment:

> Makes a POST request to the auth url to get a token in JSON response
> The token should be changed before each new request

What the code does: getToken POSTs to the Personio auth URL and stores the returned token in API_KEY_VALUE; the overridden _request then replaces API_KEY_VALUE with the token from each response's Authorization header, because Personio rotates the token on every request.

## Decision

Each module overrides the relevant requester step as described by the recorded reasoning below.

## Consequences

- Behaviour depends on overriding internal requester hooks; changes to OAuth2Requester must be checked against these overrides.
