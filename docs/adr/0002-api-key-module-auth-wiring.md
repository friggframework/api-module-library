# ADR 0002: Wire static-credential modules into the framework authorization callback and persistence

## Status

Accepted (recorded from code comments)

## Context

Framework callbacks and credential persistence make assumptions about non-OAuth2 modules that the modules have to satisfy explicitly. The reasoning below was originally written as comments in the source and was moved here during the comment cleanup; it is preserved verbatim.

### Covered files and symbols

- `packages/v1-ready/quo/definition.js` (pre-cleanup line 64): `Definition.requiredAuthMethods.testAuthRequest`
- `packages/v1-ready/quo/definition.js` (pre-cleanup line 97): `Definition.requiredAuthMethods.apiPropertiesToPersist`
- `packages/v1-ready/quo/api.js` (pre-cleanup line 19): `Api.constructor`
- `packages/v1-ready/gong/definition.js` (pre-cleanup line 27): `Definition.requiredAuthMethods.setAuthParams`
- `packages/v1-ready/fireflies/definition.js` (pre-cleanup line 16): `Definition.requiredAuthMethods.setAuthParams`

### Recorded reasoning

#### `packages/v1-ready/quo/definition.js` - `Definition.requiredAuthMethods.testAuthRequest`

Original comment:

> Any authenticated call verifies the key. listPhoneNumbers is cheap
> and always available on a valid workspace token.

What the code does: testAuthRequest is implemented as api.listPhoneNumbers().

#### `packages/v1-ready/quo/definition.js` - `Definition.requiredAuthMethods.apiPropertiesToPersist`

Original comment:

> ApiKeyRequester stores the key; persist it as access_token so the
> Api constructor rehydrates it on the next instantiation.

What the code does: apiPropertiesToPersist.credential is ['access_token', 'api_key']; the Api constructor reads api_key or access_token from params.

#### `packages/v1-ready/quo/api.js` - `Api.constructor`

Original comment:

> Accept either `api_key` or `access_token` (Frigg credential persistence
> uses access_token for API-key modules by convention).

What the code does: The constructor resolves the key from params.api_key, then params.access_token, then process.env.QUO_API_KEY, and calls setApiKey when one is found.

#### `packages/v1-ready/gong/definition.js` - `Definition.requiredAuthMethods.setAuthParams`

Original comment:

> On the auth callback the user-entered Access Key + Secret arrive in
> `params` (flat or nested under `params.data`). Wire them onto the
> BasicAuthRequester so the Base64(accessKey:accessKeySecret) header is
> built for testAuthRequest and every subsequent call. Without this the
> form credentials are silently dropped and requests run unauthenticated.

What the code does: setAuthParams reads the access key and secret from the callback params (flat or under params.data) and sets them on the BasicAuthRequester instance (username/password plus the Gong-native names) so the Basic auth header is built.

#### `packages/v1-ready/fireflies/definition.js` - `Definition.requiredAuthMethods.setAuthParams`

Original comment:

> Core's process-authorization-callback calls setAuthParams(api, params)
> for every non-oauth2 module. Without it, the real callback throws
> `TypeError: setAuthParams is not a function`. Set the key onto the api.

What the code does: setAuthParams takes the API key from the callback params and sets it on the Api instance; it exists because the framework calls it for every non-OAuth2 module during the authorization callback.

## Decision

Modules implement setAuthParams so callback credentials reach the requester, persist the key under access_token by convention, accept either api_key or access_token in the Api constructor, and verify the key with a cheap authenticated call.

## Consequences

- Omitting setAuthParams makes the real callback throw or silently drop the form credentials (see the recorded reasoning).
