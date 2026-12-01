# ADR 0006: HubSpot paging cursor handling and parallel webhook fan-out

## Status

Accepted (recorded from code comments)

## Context

HubSpot paging and webhook batches have constraints that shape listContacts and the webhook receiver. The reasoning below was originally written as comments in the source and was moved here during the comment cleanup; it is preserved verbatim.

### Covered files and symbols

- `packages/v1-ready/hubspot/api.js` (pre-cleanup line 256): `Api.listContacts`
- `packages/v1-ready/hubspot/tests/listContacts.test.js` (pre-cleanup line 23): `it('omits `after` from the query on the first page (no cursor)')`
- `packages/v1-ready/hubspot/extensions/webhooks/handlers.js` (pre-cleanup line 26): `webhook receiver handler (POST /webhooks)`

### Recorded reasoning

#### `packages/v1-ready/hubspot/api.js` - `Api.listContacts`

Original comment:

> HubSpot rejects `after=null`/`after=` with a 400, so only send the
> paging cursor once we actually have one (i.e. from the second page
> onward). Without this guard, paging past the first page is impossible
> and callers are forced onto the search endpoint, which is hard-capped
> at 10,000 results.

What the code does: listContacts builds the query as { limit, properties } and adds `after` only when it is not null/undefined/empty. Covered by tests/listContacts.test.js.

#### `packages/v1-ready/hubspot/tests/listContacts.test.js` - `it('omits `after` from the query on the first page (no cursor)')`

Original comment:

> HubSpot 400s on `after=null`; the first page must not send it at all.

What the code does: Unit test stubs Api._get and asserts that listContacts called without a cursor builds a query with no `after` property.

#### `packages/v1-ready/hubspot/extensions/webhooks/handlers.js` - `webhook receiver handler (POST /webhooks)`

Original comment:

> Parallel: each is an independent SQS send and HubSpot batches can be large.

What the code does: After verifying the v3 signature, the receiver maps over the events in the request body with Promise.all, enqueuing one HUBSPOT_WEBHOOK_RESOLVE message per event.

## Decision

listContacts sends the after cursor only when it has one; the webhook receiver enqueues one resolve message per event in parallel.

## Consequences

- The listContacts test pins the no-cursor behaviour (tests/listContacts.test.js).
