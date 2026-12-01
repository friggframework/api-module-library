# ADR 0003: Bypass the JSON-parsing helpers for endpoints that return an empty body

## Status

Accepted (recorded from code comments)

## Context

Some provider endpoints answer with no body (204 No Content or an empty 2xx). The shared _post/_patch helpers parse a JSON body and fail on these. The reasoning below was originally written as comments in the source and was moved here during the comment cleanup; it is preserved verbatim.

### Covered files and symbols

- `packages/v1-ready/hubspot/api.js` (pre-cleanup line 564): `Api.bulkArchiveCustomObjects`
- `packages/needs-updating/clyde/api.js` (pre-cleanup line 257): `Api.bulkArchiveOrderss`
- `packages/needs-updating/front/api.js` (pre-cleanup line 98): `Api.updateContact`
- `packages/v1-ready/zoho-crm/src/api.ts` (pre-cleanup line 322): `Api.searchContacts`
- `packages/v1-ready/zoho-crm/src/api.ts` (pre-cleanup line 377): `Api.searchLeads`
- `packages/v1-ready/zoho-crm/src/api.ts` (pre-cleanup line 431): `Api.searchAccounts`

### Recorded reasoning

#### `packages/v1-ready/hubspot/api.js` - `Api.bulkArchiveCustomObjects`

Original comment:

> Using _request because it's a post request that returns an empty body

What the code does: bulkArchiveCustomObjects builds a POST by hand (JSON body, JSON headers, optional hapikey) and calls this._request directly instead of this._post, which would try to parse a body.

#### `packages/needs-updating/clyde/api.js` - `Api.bulkArchiveOrderss`

Original comment:

> Using _request because it's a post request that returns an empty body

What the code does: Same pattern as the HubSpot module it was copied from: a hand-built POST sent through this._request rather than this._post because the endpoint returns no body.

#### `packages/needs-updating/front/api.js` - `Api.updateContact`

Original comment:

> Using this._request instead of this._patch because Front endpoint returns 204 no content

What the code does: updateContact builds a PATCH request by hand and calls this._request(url, options) directly rather than the _patch helper, then handles the response itself.

#### `packages/v1-ready/zoho-crm/src/api.ts` - `Api.searchContacts`

Original comment:

> Zoho returns 204 No Content with empty body when no results found
> This causes JSON parsing to fail with "Unexpected end of JSON input"

What the code does: The search method catches errors from the request and, when the message is a JSON-parse failure on an empty body, returns an empty result instead of rethrowing.

#### `packages/v1-ready/zoho-crm/src/api.ts` - `Api.searchLeads`

Original comment:

> Zoho returns 204 No Content with empty body when no results found

What the code does: searchLeads applies the same catch as searchContacts: a JSON-parse failure on an empty body is turned into an empty result instead of an error.

#### `packages/v1-ready/zoho-crm/src/api.ts` - `Api.searchAccounts`

Original comment:

> Zoho returns 204 No Content with empty body when no results found

What the code does: searchAccounts applies the same catch as searchContacts: a JSON-parse failure on an empty body is turned into an empty result instead of an error.

## Decision

The affected methods either build the request by hand and call this._request directly, or catch the JSON-parse failure and return an empty result.

## Consequences

- The hand-built requests duplicate part of the helper logic (headers, optional hapikey) and must be kept in step manually.
