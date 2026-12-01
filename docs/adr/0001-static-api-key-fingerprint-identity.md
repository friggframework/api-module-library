# ADR 0001: Derive entity and credential identity from a SHA-256 fingerprint of static API keys

## Status

Accepted (recorded from code comments)

## Context

Several API modules authenticate with a single static key (or key pair) and receive no account or workspace id at auth time, yet Frigg needs a stable externalId for the entity and credential. The reasoning below was originally written as comments in the source and was moved here during the comment cleanup; it is preserved verbatim.

### Covered files and symbols

- `packages/v1-ready/quo/definition.js` (pre-cleanup line 7): `keyFingerprint`
- `packages/v1-ready/quo/definition.js` (pre-cleanup line 69): `Definition.requiredAuthMethods.getEntityDetails`
- `packages/v1-ready/gong/definition.js` (pre-cleanup line 7): `keyFingerprint`
- `packages/v1-ready/otter/definition.js` (pre-cleanup line 7): `keyFingerprint`
- `packages/v1-ready/reevo/definition.js` (pre-cleanup line 6): `keyFingerprint`

### Recorded reasoning

#### `packages/v1-ready/quo/definition.js` - `keyFingerprint`

Original comment:

> Quo (OpenPhone) authenticates with a single static API key and returns no
> stable account/workspace id at auth time. We derive a stable, non-reversible
> identifier from the API key itself (mirroring the gong/otter modules) so the
> same credential always maps to the same entity/credential. A phone-number id
> is NOT stable — reordering or deleting a number would change it and fork a new
> entity on re-auth — and a shared constant collides across accounts, so
> neither is acceptable as the externalId.

What the code does: keyFingerprint returns sha256(apiKey) hex and throws when no key is present; it is used as externalId in getEntityDetails and getCredentialDetails.

#### `packages/v1-ready/quo/definition.js` - `Definition.requiredAuthMethods.getEntityDetails`

Original comment:

> externalId is a stable sha256 fingerprint of the API key — unique
> per credential and unchanged across phone-number churn. The
> workspace's first phone number is still used only for a friendly
> display name (best-effort), never for identity.

What the code does: getEntityDetails sets externalId = keyFingerprint(api.api_key), then tries listPhoneNumbers to pick a display name from the first number, swallowing any error.

#### `packages/v1-ready/gong/definition.js` - `keyFingerprint`

Original comment:

> Gong issues a static Access Key + Secret (Basic auth, no OAuth), so there is
> no external account id returned at auth time. We derive a stable,
> non-reversible identifier from the access key so the same credentials always
> map to the same entity/credential.

What the code does: keyFingerprint returns the sha256 hex digest of the Gong access key; getEntityDetails and getCredentialDetails use it as the externalId because Gong Basic auth returns no account id.

#### `packages/v1-ready/otter/definition.js` - `keyFingerprint`

Original comment:

> Otter issues a static API key (Bearer token, no OAuth), so there is no
> external account id returned at auth time. We derive a stable, non-reversible
> identifier from the raw token so the same key always maps to the same
> entity/credential.

What the code does: keyFingerprint returns the sha256 hex digest of the Otter API token; entity and credential details use it as the externalId because Otter API-key auth returns no account id.

#### `packages/v1-ready/reevo/definition.js` - `keyFingerprint`

Original comment:

> Reevo issues a static API key (no OAuth), so there is no external account id
> returned at auth time. We derive a stable, non-reversible identifier from the
> key itself so the same key always maps to the same entity/credential.

What the code does: keyFingerprint returns the sha256 hex digest of the Reevo API key; entity and credential details use it as the externalId because Reevo API-key auth returns no account id.

## Decision

Each affected module defines a keyFingerprint helper returning the SHA-256 hex digest of the key and uses it as the externalId in getEntityDetails and getCredentialDetails.

## Consequences

- The same credential always maps to the same entity and credential record.
- Identity does not change when phone numbers are reordered or deleted (Quo).
- Where a display name is wanted it is best-effort only and never used for identity.
