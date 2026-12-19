# `@friggframework/api-module-google`

Frigg v2 API module for Google's multi-product OAuth surface: Gmail, Calendar,
Drive, Docs, Sheets, Analytics (Data + Admin), Search Console, and Google Ads
under one consent.

## Auth

- Authorize: `https://accounts.google.com/o/oauth2/v2/auth` (`access_type=offline`, `prompt=consent`)
- Token: `https://oauth2.googleapis.com/token`
- Identity: `GET https://openidconnect.googleapis.com/v1/userinfo` (`sub` → entity `externalId`)
- Env: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, optional `GOOGLE_SCOPE`, optional `GOOGLE_ADS_DEVELOPER_TOKEN`

## Docs

- [OAuth 2.0 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server)
- [OAuth 2.0 Scopes](https://developers.google.com/identity/protocols/oauth2/scopes)
- [OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)

## Tests

```bash
cd packages/v1-ready/google && npm test
```

## Calendar canary

This PR pins the [Core #755](https://github.com/friggframework/frigg/pull/755)
canary on top of [#754](https://github.com/friggframework/frigg/pull/754).
Use `getTokenFromCode(code, { codeVerifier })` for an authorization that used
PKCE. Core adds the verifier to that exchange only. Existing one-argument
calls keep their original behavior.

Google builds escaped paths and queries, so this module opts in to
`preserveUrlEscapes` on the requester. Test pagination, calendar IDs, event IDs
and time offsets with `npm test -w @friggframework/api-module-google`.
Before promoting this module, replace the canary pin with a compatible reviewed
Core release and repeat those transport tests. Applications using Calendar
reads should explicitly supply their approved read scopes.
