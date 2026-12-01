# ADR 0007: Microsoft Graph constraints in the Teams module

## Status

Accepted (recorded from code comments)

## Context

Graph endpoints differ between delegated and app-only authentication and have query-encoding and channel-creation requirements. The reasoning below was originally written as comments in the source and was moved here during the comment cleanup; it is preserved verbatim.

### Covered files and symbols

- `packages/needs-updating/microsoft-teams/api/graph.js` (pre-cleanup line 115): `graphApi.getTeams`
- `packages/needs-updating/microsoft-teams/api/graph.js` (pre-cleanup line 125): `graphApi.getJoinedTeams`
- `packages/needs-updating/microsoft-teams/api/graph.js` (pre-cleanup line 226): `graphApi.createChannel`

### Recorded reasoning

#### `packages/needs-updating/microsoft-teams/api/graph.js` - `graphApi.getTeams`

Original comment:

> not using the getGroups query passing because the single qoutes need to be encoded

What the code does: getTeams lists groups that are Teams by appending a hand-built, pre-encoded $filter query string to the groups URL instead of passing a query object the way getGroups does.

#### `packages/needs-updating/microsoft-teams/api/graph.js` - `graphApi.getJoinedTeams`

Original comment:

> no userId is only valid for delgated authentication

What the code does: getJoinedTeams builds the URL from /users/{id} when a userId is given and from /me otherwise; /me only resolves under delegated (user) auth, not app-only auth.

#### `packages/needs-updating/microsoft-teams/api/graph.js` - `graphApi.createChannel`

Original comment:

> creating a private channel as an application requires a member owner to be added at creation

What the code does: createChannel POSTs the caller-supplied body to the team's channels endpoint without adding members itself.

## Decision

getTeams hand-builds its encoded filter, getJoinedTeams switches between /users/{id} and /me, and createChannel passes the caller body through.

## Consequences

- None beyond the recorded reasoning above.
