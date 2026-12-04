# ArtifactKit for Frigg

This module uses ArtifactKit Cloud's public API at `api.artifactkit.dev`. It pins `ArtifactKit-Version: 2026-12-04`.

Use an account agent token to publish or manage artifacts. For lead ingestion, use the artifact ID and a dedicated lead feed key. The key can only read leads or manage subscriptions for that artifact. Lead delivery remains a Cloud pilot.

```js
const { Api } = require('@friggframework/api-module-artifactkit');
const api = new Api({ api_key: process.env.ARTIFACTKIT_LEAD_KEY, artifact_id: process.env.ARTIFACTKIT_ARTIFACT_ID });
const leads = api.leads();
const { id } = await leads.subscribe('https://example.com/callback');
// Receive an opaque event ID; resolve the lead with the subscription's credential.
const lead = await leads.getLeadForEvent(eventId);
```

A delivery can be retried. Deduplicate by event or lead ID before writing to a downstream system, and unsubscribe when the destination is disconnected. Do not include lead data or keys in logs.

Connector runtimes that need their own request libraries can import `@friggframework/api-module-artifactkit/lead-client`. Supply a `request({ method, path, body })` function that targets `ARTIFACTKIT_API_ORIGIN`, adds bearer authorization and `ARTIFACTKIT_API_VERSION`, and returns parsed response data. The subpath does not load Frigg at runtime.

[Cloud REST reference](https://artifactkit.dev/docs/cloud/api/)
