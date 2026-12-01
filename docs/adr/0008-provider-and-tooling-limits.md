# ADR 0008: Provider limits and tooling constraints recorded from code comments

## Status

Accepted (recorded from code comments)

## Context

A set of standalone constraints (provider limits and test/tooling choices) that did not belong to a larger subsystem decision. The reasoning below was originally written as comments in the source and was moved here during the comment cleanup; it is preserved verbatim.

### Covered files and symbols

- `packages/v1-ready/frontify/api.js` (pre-cleanup line 1497): `Api._nestedFoldersQuery`
- `packages/v1-ready/helpscout/definition.js` (pre-cleanup line 47): `Definition.env`
- `packages/v1-ready/unbabel-projects/api.js` (pre-cleanup line 108): `Api.cancelProject`
- `packages/v1-ready/fireflies/tests/spec-sync.test.js` (pre-cleanup line 24): `normalize`
- `services/frigg-scale-test-lambda/src/hybrid.ts` (pre-cleanup line 203): `findContactIndexByUUID`

### Recorded reasoning

#### `packages/v1-ready/frontify/api.js` - `Api._nestedFoldersQuery`

Original comment:

> Frontify has a max query depth of 20
> Given the base query structure, we should limit folder nesting to 5 levels
> to stay well within the limit while accounting for other fields

What the code does: _nestedFoldersQuery sets maxDepth = 5 and recursively emits a nested `folders { ... }` GraphQL fragment up to that depth.

#### `packages/v1-ready/helpscout/definition.js` - `Definition.env`

Original comment:

> HELP SCOUT doesn't provide any information about scopes
> scope: process.env.HELPSCOUT_SCOPE,

What the code does: Definition.env lists client_id, client_secret and redirect_uri for Help Scout OAuth; the scope entry was left commented out and no scope is sent.

#### `packages/v1-ready/unbabel-projects/api.js` - `Api.cancelProject`

Original comment:

> only works on pre-submitted projects

What the code does: cancelProject sends a DELETE to the project-by-id URL; the Unbabel Projects API only accepts it before the project has been submitted.

#### `packages/v1-ready/fireflies/tests/spec-sync.test.js` - `normalize`

Original comment:

> GraphQL ignores insignificant whitespace; compare on a normalized form so the
> manifest is coupled to the operation/fields/variables, not to indentation.

What the code does: The spec-sync test compares each GraphQL query the client sends with the query recorded in fireflies.operations.json; both sides pass through normalize(), which collapses whitespace runs to one space and trims.

#### `services/frigg-scale-test-lambda/src/hybrid.ts` - `findContactIndexByUUID`

Original comment:

> For UUID-based IDs, we need to search through indices to find a match
> This is acceptable for scale test purposes with 10k contacts

What the code does: findContactIndexByUUID recovers a contact's seed index by regenerating the deterministic UUID for every index up to CONTACT_SEED_COUNT and comparing each with the target, an O(n) scan per lookup.

## Decision

Each constraint is honoured in the code listed below.

## Consequences

- findContactIndexByUUID is an O(n) scan, accepted for scale-test purposes only.
