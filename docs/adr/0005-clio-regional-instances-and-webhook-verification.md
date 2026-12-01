# ADR 0005: Clio regions as separate instances and constant-time webhook verification

## Status

Accepted (recorded from code comments)

## Context

Clio runs separate regional instances, each with its own OAuth server and apps, and the module verifies webhook signatures and custom-action nonces. The reasoning below was originally written as comments in the source and was moved here during the comment cleanup; it is preserved verbatim.

### Covered files and symbols

- `packages/v1-ready/clio/src/api.ts` (pre-cleanup line 34): `REGION_HOSTS`
- `packages/v1-ready/clio/src/api.ts` (pre-cleanup line 85): `Api.constructor`
- `packages/v1-ready/clio/src/definition.ts` (pre-cleanup line 22): `Definition.requiredAuthMethods.getToken`
- `packages/v1-ready/clio/src/definition.ts` (pre-cleanup line 167): `Definition.env`
- `packages/v1-ready/clio/src/api.ts` (pre-cleanup line 451): `Api.verifyWebhookSignature`
- `packages/v1-ready/clio/src/api.ts` (pre-cleanup line 525): `Api.verifyCustomActionNonce`

### Recorded reasoning

#### `packages/v1-ready/clio/src/api.ts` - `REGION_HOSTS`

Original comment:

> Each region is a separate Clio instance with its own OAuth server and apps

What the code does: REGION_HOSTS maps each Clio region (us, eu, ca, au) to its own host; the Api builds base, authorize and token URLs from the selected region and picks per-region client credentials.

#### `packages/v1-ready/clio/src/api.ts` - `Api.constructor`

Original comment:

> Entities saved without a region (null or '') are US accounts

What the code does: The Api constructor reads `region` from params and calls setRegion, defaulting null or empty string to "us" so entities persisted before regions existed keep working.

#### `packages/v1-ready/clio/src/definition.ts` - `Definition.requiredAuthMethods.getToken`

Original comment:

> The code must be exchanged in the region that issued it

What the code does: getToken reads an optional 'region' from the callback params and calls api.setRegion(region) before exchanging the authorization code for tokens.

#### `packages/v1-ready/clio/src/definition.ts` - `Definition.env`

Original comment:

> Note: Clio scopes are configured directly in the Developer Portal, not via OAuth scope.

What the code does: End of the Definition.env block holding per-region Clio client id/secret settings; no scope entry is defined there.

#### `packages/v1-ready/clio/src/api.ts` - `Api.verifyWebhookSignature`

Original comment:

> Check lengths match before comparing to prevent timingSafeEqual from throwing

What the code does: Webhook signature verification computes an HMAC and compares it with crypto.timingSafeEqual; the length check returns false first because timingSafeEqual throws on buffers of different length.

#### `packages/v1-ready/clio/src/api.ts` - `Api.verifyCustomActionNonce`

Original comment:

> Check lengths match before comparing to prevent timingSafeEqual from throwing

What the code does: Custom-action nonce verification compares the received nonce to the expected HMAC with crypto.timingSafeEqual; the length check returns false first because timingSafeEqual throws on buffers of different length.

## Decision

REGION_HOSTS maps each region to its own host and credentials; entities saved without a region default to us; the code exchange happens in the issuing region; HMAC comparisons use crypto.timingSafeEqual after a length check.

## Consequences

- Scopes are configured in the Developer Portal rather than in code.
