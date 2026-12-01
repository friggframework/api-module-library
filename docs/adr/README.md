# Architecture decision records

Index of ADRs for this repository. No ADRs existed before the comment cleanup; ADRs 0001-0008 were recorded from code comments that explained non-obvious decisions.

| Number | Title | Status | Area |
|---|---|---|---|
| [0001](0001-static-api-key-fingerprint-identity.md) | Derive entity and credential identity from a SHA-256 fingerprint of static API keys | Accepted (recorded from code comments) | API-key modules (Quo, Gong, Otter, Reevo) |
| [0002](0002-api-key-module-auth-wiring.md) | Wire static-credential modules into the framework authorization callback and persistence | Accepted (recorded from code comments) | API-key modules (Quo, Gong, Fireflies) |
| [0003](0003-requests-with-empty-or-no-body-responses.md) | Bypass the JSON-parsing helpers for endpoints that return an empty body | Accepted (recorded from code comments) | HubSpot, Clyde, Front and Zoho CRM modules |
| [0004](0004-oauth-token-exchange-and-refresh-handling.md) | Provider-specific OAuth token exchange, refresh and rotation handling | Accepted (recorded from code comments) | Asana, Ironclad, Salesforce, FreshBooks, Yotpo, Personio modules |
| [0005](0005-clio-regional-instances-and-webhook-verification.md) | Clio regions as separate instances and constant-time webhook verification | Accepted (recorded from code comments) | Clio module (packages/v1-ready/clio) |
| [0006](0006-hubspot-paging-cursor-and-webhook-fanout.md) | HubSpot paging cursor handling and parallel webhook fan-out | Accepted (recorded from code comments) | HubSpot module (packages/v1-ready/hubspot) |
| [0007](0007-microsoft-teams-graph-api-constraints.md) | Microsoft Graph constraints in the Teams module | Accepted (recorded from code comments) | Microsoft Teams module (packages/needs-updating/microsoft-teams) |
| [0008](0008-provider-and-tooling-limits.md) | Provider limits and tooling constraints recorded from code comments | Accepted (recorded from code comments) | Frontify, Help Scout, Unbabel Projects, Fireflies tests, frigg-scale-test-lambda |

The comment cleanup also produced draft issues for shortcuts that comments admitted: see [../comment-cleanup/excuse-issues.md](../comment-cleanup/excuse-issues.md).
