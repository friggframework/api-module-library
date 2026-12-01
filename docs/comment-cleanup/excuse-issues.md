# Excuse issue drafts

Drafts only. No GitHub issues have been created; each section is for the owner to approve before filing. Generated from comments that admitted a shortcut, TODO, workaround or known gap and were removed in the comment cleanup. Duplicates are merged. Line numbers refer to the pre-cleanup files.


## 1. The four views.* wrappers pass an undocumented body straight through

**File and symbol**

- `packages/needs-updating/slack/api.js` (line 564): Api.openView / updateView / pushView / publishView

**What the shortcut is**

The four views.* wrappers pass an undocumented body straight through; the accepted arguments were never looked up.

**Original comment(s)**

> // Args:
> // Need args from Slack (repeated above openView, updateView, pushView and publishView at lines 564-565, 578, 591, 604)

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Document the views.open/update/push/publish arguments (trigger_id, view, view_id, external_id, hash, user_id) as JSDoc on each method, or validate them.


## 2. findQuote ships although the upstream quotes search endpoint is known to return 404

**File and symbol**

- `packages/needs-updating/fastspring-iq/api.js` (line 584): Api.findQuote

**What the shortcut is**

findQuote ships although the upstream quotes search endpoint is known to return 404; its test is commented out in test/index.test.js ('Endpoint under construction').

**Original comment(s)**

> // Search for a quote by one of the words in its title. Currently not working in API/postman, returns 404 when it shouldn't

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Re-test the endpoint against the current SalesRight/FastSpring IQ API; either fix the URL/params and restore the test, or remove findQuote.


## 3. Empty or skipped placeholder tests in needs-updating/clyde/test/Api.test.js

**File and symbol**

- `packages/needs-updating/clyde/test/Api.test.js` (line 61): describe('Products') / describe('Orders')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: 'should create a product', 'should delete product' (twice) are empty tests that assert nothing and rely on before/after hooks whose bodies are commented out; 'should list orders' is skipped pending the API.

**Original comment(s)**

> //Hope the before happens (lines 61, 150)
> // Hope the after works! (lines 70, 172)
> // TODO once API is ready (line 132, on it.skip('should list orders'))

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Give create/delete real assertions (or delete the placeholder tests), and un-skip or remove the list-orders test once the endpoint status is known.


## 4. The invoice is created with a hardcoded line item (ItemRef name 'Services', value '1')...

**File and symbol**

- `packages/needs-updating/qbo/api.js` (line 221): Api.createInvoiceAndPayment

**What the shortcut is**

The invoice is created with a hardcoded line item (ItemRef name 'Services', value '1') and no due date because the default behaviour was never agreed with the client.

**Original comment(s)**

> // TODO we need to ask them what they want us to do by default

**Why it matters**

The value is fixed in code, so other environments, regions or tenants cannot be served without a code change.

**Suggested fix**

Decide the default item/due date (or take them as parameters) and remove the hardcoded ItemRef.


## 5. The entity is always keyed on the individual user (userDetails.id)

**File and symbol**

- `packages/needs-updating/sharepoint/manager.js` (line 73): Manager.processAuthorizationCallback

**What the shortcut is**

The entity is always keyed on the individual user (userDetails.id); org/tenant-level tokens are not modelled, and the getOrganization call was commented out because Graph returns 500 for personal Microsoft accounts.

**Original comment(s)**

> // TODO determine if there's a good flag to make for this, where we have individual tokens vs. org/tenant tokens
> //  The issue here is that the Entity should reflect "on whose behalf are we making api requests", and in the
> //  individual user case, it's a user. In the org/tenant case, it's a tenant.
> //  The catch is that personal microsoft users do not have an org. So the graph API throws a 500 error.
> // const orgDetails = await this.api.getOrganization();

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Add an explicit user-vs-tenant mode (flag or separate module) and only call getOrganization for work/school accounts, handling the personal-account failure.


## 6. Entity lookup is by (user, externalId) and throws when more than one matches, so a user...

**File and symbol**

- `packages/needs-updating/sharepoint/manager.js` (line 94): Manager.findOrCreateEntity

**What the shortcut is**

Entity lookup is by (user, externalId) and throws when more than one matches, so a user cannot hold several SharePoint entities.

**Original comment(s)**

> // TODO-new... this doesn't allow for multiple entities for a specific User.

**Why it matters**

With multiple matching records the code does not choose deliberately, so it can act on the wrong credential or entity or refuse legitimate setups.

**Suggested fix**

Support multiple entities per user (or document the 1:1 constraint as intended).


## 7. Credentials are 1:1 with the user

**File and symbol**

- `packages/needs-updating/sharepoint/manager.js` (line 141): Manager.receiveNotification

**What the shortcut is**

Credentials are 1:1 with the user; when several are found the code only calls debug() and carries on with this.credential unset (the comment says 'with an error' but nothing is thrown).

**Original comment(s)**

> // TODO-new globally... multiple credentials should be allowed, this is 1:1 (line 141)
> // Handling multiple credentials found with an error for the time being (line 155)

**Why it matters**

With multiple matching records the code does not choose deliberately, so it can act on the wrong credential or entity or refuse legitimate setups.

**Suggested fix**

Either support multiple credentials per user or throw in the multiple-match branch so the token update does not silently no-op.


## 8. Each module manager hand-rolls its own deauthorize (wipe api, delete credential, clear...

**File and symbol**

- `packages/needs-updating/sharepoint/manager.js` (line 177): Manager.deauthorize

**What the shortcut is**

Each module manager hand-rolls its own deauthorize (wipe api, delete credential, clear entity.credential).

**Original comment(s)**

> // TODO-new (globally) normalize "deauthorization"

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Move a single deauthorization implementation into the shared base class and delete the per-module copies.


## 9. The Deals, Companies BATCH and Contacts BATCH suites are describe.skip, and individual...

**File and symbol**

- `packages/v1-ready/hubspot/tests/api.test.js` (line 69): describe('HS Deals') / ('HS Companies') / ('HS Companies BATCH') / ('HS Contacts') / ('HS Contacts BATCH')

**What the shortcut is**

The Deals, Companies BATCH and Contacts BATCH suites are describe.skip, and individual Companies/Contacts tests are skipped, because the inherited tests are buggy.

**Original comment(s)**

> // Skipping tests... inherited with bugs, needs refactor (lines 69, 161, 271)
> // Some tests skipped ... inherited with bugs, needs refactor (lines 90, 229)

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Refactor and re-enable the skipped HubSpot suites, or delete the ones that will not be fixed.


## 10. Empty or skipped placeholder tests in v1-ready/hubspot/tests/api.test.js

**File and symbol**

- `packages/v1-ready/hubspot/tests/api.test.js` (line 157): describe('HS Companies') > it('should delete a company')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: 'should delete a company' is an empty test that asserts nothing and relies on the afterAll hook.

**Original comment(s)**

> // Hope the after works!

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Assert the archive call in the test itself or remove the placeholder.


## 11. The create-employee test does not check the rotated token Personio returns, and the ret...

**File and symbol**

- `packages/needs-updating/personio/test/Api.test.js` (line 33): describe('Employees')

**What the shortcut is**

The create-employee test does not check the rotated token Personio returns, and the retrieve test is unsure it passes the right slice of the response to assignAttributes.

**Original comment(s)**

> // TODO - test for new token in response (line 33)
> // Should it be data[arg1]? (line 41, above testedApi.assignAttributes(data))

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Assert the new token after each call and settle the assignAttributes input shape with a fixture.


## 12. Attendance times are not zero-padded to HH:MM

**File and symbol**

- `packages/needs-updating/personio/test/Api.test.js` (line 93): describe('Attendances') / describe('Absences')

**What the shortcut is**

Attendance times are not zero-padded to HH:MM; the delete-attendance and delete-absence tests have their status assertion commented out and assert nothing; the retrieve-absence response is not parsed properly.

**Original comment(s)**

> // TODO - add a method to pad the times so its always 'HH:MM' (line 93)
> // TODO (line 126, above it('delete an attendance'))
> // TODO - response is mangled - parse out objects individually (line 169, above it('retrieve an absence'))

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Add a time-padding helper, restore assertions on the delete tests, and parse the absence response per object.


## 13. findOrCreateEntity is unmodified module-template boilerplate (identifier/name) that was...

**File and symbol**

- `packages/v1-ready/unbabel-projects/manager.js` (line 76): Manager.findOrCreateEntity

**What the shortcut is**

findOrCreateEntity is unmodified module-template boilerplate (identifier/name) that was never adapted to Unbabel.

**Original comment(s)**

> // TODO this should be a changed to your entity needs

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Confirm the identifier/name mapping is right for Unbabel Projects (note `credentialSearch === 1` in updateOrCreateCredential compares an array to a number).


## 14. getInstance is copied from another module with a 'tangled' entity/credential lookup ins...

**File and symbol**

- `packages/needs-updating/marketo/manager.js` (line 23): Manager.getInstance

**What the shortcut is**

getInstance is copied from another module with a 'tangled' entity/credential lookup instead of using a shared base-class implementation.

**Original comment(s)**

> // (Noting for posterity... this is definitely based on a different module that uses a tangled concept... should be cleaner and hence the refactor you'll see in the crossbeam API module. Also may benefit from just removing altogether from the Manager class and making it part of the ModuleManager base class)

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Port the cleaner crossbeam-module getInstance, or hoist it into ModuleManager.


## 15. When several services are authorised the callback arbitrarily uses created[0] as the en...

**File and symbol**

- `packages/needs-updating/marketo/manager.js` (line 146): Manager.processAuthorizationCallback

**What the shortcut is**

When several services are authorised the callback arbitrarily uses created[0] as the entity/credential for the api and the return value.

**Original comment(s)**

> // TODO how to pick one?

**Why it matters**

With multiple matching records the code does not choose deliberately, so it can act on the wrong credential or entity or refuse legitimate setups.

**Suggested fix**

Define which service is primary (or return all created entity/credential ids).


## 16. Credential lookup results are checked only by count, with no schema/shape validation

**File and symbol**

- `packages/needs-updating/monday/manager.js` (line 65): Manager.processAuthorizationCallback

**What the shortcut is**

Credential lookup results are checked only by count, with no schema/shape validation.

**Original comment(s)**

> // TODO schema?

**Why it matters**

Unvalidated caller input is persisted as-is, so malformed data can reach the database.

**Suggested fix**

Decide whether a schema check is needed; otherwise nothing to do.


## 17. The class extends an OAuth2 requester but authenticates with x-api-key/x-client-id logi...

**File and symbol**

- `packages/needs-updating/airwallex/api.js` (line 49): Api.getTokenFromApiKey / Api.refreshAuth

**What the shortcut is**

The class extends an OAuth2 requester but authenticates with x-api-key/x-client-id login and overrides refreshAuth to re-login, as a stopgap until OAuth2 is supported.

**Original comment(s)**

> //Remove both getTokenFromApiKey and refreshAuth when ready for OAuth2

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Implement the OAuth2 flow (authorizationUri/tokenUri) and delete getTokenFromApiKey and the refreshAuth override.


## 18. findOrCreateCredential builds and persists the record from caller-supplied params witho...

**File and symbol**

- `packages/needs-updating/clyde/manager.js` (line 128): Manager.findOrCreateCredential

**What the shortcut is**

findOrCreateCredential builds and persists the record from caller-supplied params without validating them against the options the API offers.

**Original comment(s)**

> // validate choices!!!

**Why it matters**

Unvalidated caller input is persisted as-is, so malformed data can reach the database.

**Suggested fix**

Validate the submitted entity choice against getEntityOptions() (or the API) before creating the entity, and add a test for an invalid choice.


## 19. findOrCreateEntity builds and persists the entity from caller-supplied params without v... (3 places)

**File and symbol**

- `packages/needs-updating/clyde/manager.js` (line 154): Manager.findOrCreateEntity
- `packages/needs-updating/microsoft-teams/manager.js` (line 120): Manager.findOrCreateEntity
- `packages/needs-updating/outreach/manager.js` (line 93): Manager.findOrCreateEntity

**What the shortcut is**

findOrCreateEntity builds and persists the entity from caller-supplied params without validating them against the options the API offers.

**Original comment(s)**

> // validate choices!!!

**Why it matters**

Unvalidated caller input is persisted as-is, so malformed data can reach the database.

**Suggested fix**

Validate the submitted entity choice against getEntityOptions() (or the API) before creating the entity, and add a test for an invalid choice.


## 20. Entity lookup searches by user only, so a user can never have more than one Microsoft T...

**File and symbol**

- `packages/needs-updating/microsoft-teams/manager.js` (line 114): Manager.findOrCreateEntity

**What the shortcut is**

Entity lookup searches by user only, so a user can never have more than one Microsoft Teams entity (e.g. two tenants).

**Original comment(s)**

> // TODO-new... this doesn't allow for multiple entities for a specific User.

**Why it matters**

With multiple matching records the code does not choose deliberately, so it can act on the wrong credential or entity or refuse legitimate setups.

**Suggested fix**

Key the entity lookup on user plus an external identifier (tenant id) so multiple entities per user are supported.


## 21. deauthorize is implemented ad hoc per module (reset the Api, delete the credential, unl...

**File and symbol**

- `packages/needs-updating/microsoft-teams/manager.js` (line 184): Manager.deauthorize

**What the shortcut is**

deauthorize is implemented ad hoc per module (reset the Api, delete the credential, unlink it from the entity) with no shared, normalized deauthorization routine.

**Original comment(s)**

> // TODO-new (globally) normalize "deauthorization"

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Move deauthorization into a shared base implementation in the module manager and have modules call it.


## 22. Empty or skipped placeholder tests in needs-updating/terminus/test/Api.test.js

**File and symbol**

- `packages/needs-updating/terminus/test/Api.test.js` (line 27): it('should create a folder')
- `packages/needs-updating/terminus/test/Api.test.js` (line 52): it('should create account list')
- `packages/needs-updating/terminus/test/Api.test.js` (line 86): it('should add an account to a list')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: The test body is empty; it passes whenever the before/after hook does not throw, so the behaviour named in the test title is never asserted.

**Original comment(s)**

> // Hope the before works!

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Move the create/delete call and its assertions into the test body (or assert on the value captured by the hook) so the test fails for the reason its name states.


## 23. instanceUrl is copied from the jsforce connection after the code exchange because the a...

**File and symbol**

- `packages/v1-ready/salesforce/api.js` (line 170): Api.getAccessToken

**What the shortcut is**

instanceUrl is copied from the jsforce connection after the code exchange because the author was unsure whether setTokens already sets it; the assumption was never verified.

**Original comment(s)**

> // Set the instance URL because I'm not sure this gets set... Access and Refresh get set by setTokens,
> //   which then invokes `notify` to do the token update in the DB. The idea, though, is that auth and refresh
> //   automatically re-set the access token for future requests of the instance of the class and tells the
> //   delegate to update the DB for future requests.

**Why it matters**

The call fails or is skipped at runtime, so the guarantee it implies does not hold.

**Suggested fix**

Check whether setTokens/notify already persists instanceUrl; then either delete the redundant assignment or keep it and cover it with a test asserting instanceUrl after getAccessToken.


## 24. A leftover "todo update the database" marker sits on the token-update notification path... (2 places)

**File and symbol**

- `packages/needs-updating/front/manager.js` (line 110): Manager.receiveNotification
- `packages/needs-updating/qbo/manager.js` (line 101): Manager.receiveNotification

**What the shortcut is**

A leftover "todo update the database" marker sits on the token-update notification path, leaving it unclear whether persistence there is complete.

**Original comment(s)**

> // todo update the database

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Confirm the token update is fully persisted on DLGT_TOKEN_UPDATE (credential upsert plus entity link) and remove the marker, or implement what is missing.


## 25. Empty or skipped placeholder tests in needs-updating/gorgias/test/Api.test.js

**File and symbol**

- `packages/needs-updating/gorgias/test/Api.test.js` (line 123): it('should create a customer')
- `packages/needs-updating/gorgias/test/Api.test.js` (line 127): it('should delete a customer')
- `packages/needs-updating/gorgias/test/Api.test.js` (line 181): it('should create a integration')
- `packages/needs-updating/gorgias/test/Api.test.js` (line 185): it('should delete a integration')
- `packages/needs-updating/gorgias/test/Api.test.js` (line 484): it('should create a widget')
- `packages/needs-updating/gorgias/test/Api.test.js` (line 488): it('should delete a widget')
- `packages/needs-updating/gorgias/test/Api.test.js` (line 64): it('should create a ticket')
- `packages/needs-updating/gorgias/test/Api.test.js` (line 68): it('should delete a ticket')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: The test body is empty; it passes whenever the before/after hook does not throw, so the behaviour named in the test title is never asserted.

**Original comment(s)**

> // Hope the before works
> // Hope the after works

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Move the create/delete call and its assertions into the test body (or assert on the value captured by the hook) so the test fails for the reason its name states.


## 26. The method only supports the /users/{id} form

**File and symbol**

- `packages/needs-updating/microsoft-teams/api/graph.js` (line 144): graphApi.getInstalledAppsForUser

**What the shortcut is**

The method only supports the /users/{id} form; the equivalent /me form for delegated auth is not implemented.

**Original comment(s)**

> //this is also valid for /me but not implementing yet

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Accept an optional userId and fall back to the /me path when it is omitted, as getJoinedTeams does.


## 27. The note is copied from the per-user method onto the per-team method: a delegated-auth...

**File and symbol**

- `packages/needs-updating/microsoft-teams/api/graph.js` (line 176): graphApi.getInstalledAppsForTeam

**What the shortcut is**

The note is copied from the per-user method onto the per-team method: a delegated-auth variant of the installed-apps lookup is acknowledged as valid but not implemented.

**Original comment(s)**

> //this is also valid for /me but not implementing yet

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Decide whether a delegated (/me) variant is needed for installed apps; implement it for the user method and drop the note from the team method.


## 28. listChannelMembers takes no OData query options, so callers cannot search or filter cha...

**File and symbol**

- `packages/needs-updating/microsoft-teams/api/graph.js` (line 248): graphApi.listChannelMembers

**What the shortcut is**

listChannelMembers takes no OData query options, so callers cannot search or filter channel members.

**Original comment(s)**

> //TODO: add search odata options

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Accept a query parameter ($filter/$search/$top) and pass it through to the request.


## 29. appKey for the App Developer API is read from store_id instead of app_key, a "temporary...

**File and symbol**

- `packages/needs-updating/yotpo/manager.js` (line 93): Manager.processAuthorizationCallback

**What the shortcut is**

appKey for the App Developer API is read from store_id instead of app_key, a "temporary" override made for one specific implementation.

**Original comment(s)**

> // vv TDOO temporary for specific implementation override. Don't do this at home.

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Read app_key from params.data again (fall back to store_id only if a caller really needs it) and make the override explicit configuration.


## 30. Credential lookup is by user only, so the manager supports exactly one Yotpo credential...

**File and symbol**

- `packages/needs-updating/yotpo/manager.js` (line 190): Manager.receiveNotification

**What the shortcut is**

Credential lookup is by user only, so the manager supports exactly one Yotpo credential per user.

**Original comment(s)**

> // TODO-new globally... multiple credentials should be allowed, this is 1:1

**Why it matters**

With multiple matching records the code does not choose deliberately, so it can act on the wrong credential or entity or refuse legitimate setups.

**Suggested fix**

Key credential lookup on user plus store id so multiple credentials per user are possible.


## 31. When more than one credential matches, the code only logs a debug message and carries o... (3 places)

**File and symbol**

- `packages/needs-updating/gorgias/manager.js` (line 187): Manager.receiveNotification
- `packages/needs-updating/outreach/manager.js` (line 160): Manager.receiveNotification
- `packages/needs-updating/yotpo/manager.js` (line 204): Manager.receiveNotification

**What the shortcut is**

When more than one credential matches, the code only logs a debug message and carries on without selecting or updating a credential.

**Original comment(s)**

> // Handling multiple credentials found with an error for the time being

**Why it matters**

With multiple matching records the code does not choose deliberately, so it can act on the wrong credential or entity or refuse legitimate setups.

**Suggested fix**

Decide the multi-credential behaviour (throw a typed error, or pick by a stable key) and implement it; cover it with a test.


## 32. The OAuth authorize URL is hardcoded to the Deel sandbox (demo.letsdeel.com)

**File and symbol**

- `packages/v1-ready/deel/api.js` (line 23): Api.constructor

**What the shortcut is**

The OAuth authorize URL is hardcoded to the Deel sandbox (demo.letsdeel.com); the production URL is commented out, and baseUrl points at api-staging as well.

**Original comment(s)**

> // PROD
> // `https://app.deel.com/oauth2/authorize?response_type=code` +
> // SANDBOX

**Why it matters**

The value is fixed in code, so other environments, regions or tenants cannot be served without a code change.

**Suggested fix**

Select sandbox vs production hosts from a constructor param or env var, defaulting to production.


## 33. The token URL is hardcoded to the Deel sandbox (auth-demo.letsdeel.com)

**File and symbol**

- `packages/v1-ready/deel/api.js` (line 32): Api.constructor

**What the shortcut is**

The token URL is hardcoded to the Deel sandbox (auth-demo.letsdeel.com); the production URL is commented out.

**Original comment(s)**

> // PROD
> // this.tokenUri = 'https://auth.letsdeel.com/oauth2/tokens';
> //SANDBOX

**Why it matters**

The value is fixed in code, so other environments, regions or tenants cannot be served without a code change.

**Suggested fix**

Select sandbox vs production hosts from a constructor param or env var, defaulting to production.


## 34. The resumable-upload session request sets Content-Type for the metadata body but not Co...

**File and symbol**

- `packages/v1-ready/google-drive/api.js` (line 125): Api.getFileUploadSession

**What the shortcut is**

The resumable-upload session request sets Content-Type for the metadata body but not Content-Length, which the Drive API may require.

**Original comment(s)**

> // TODO: might require adding Content-Length

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Verify against the Drive resumable-upload docs and set Content-Length (and X-Upload-Content-* headers) when a metadata body is sent.


## 35. getFileUploadSession always POSTs, which creates a new file

**File and symbol**

- `packages/v1-ready/google-drive/api.js` (line 127): Api.getFileUploadSession

**What the shortcut is**

getFileUploadSession always POSTs, which creates a new file; updating an existing file needs a PUT to /files/{id} and is not supported.

**Original comment(s)**

> // if file exists already, this needs to be a _put

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Accept an optional fileId and issue a PUT against the file-specific upload URL when it is given.


## 36. The whole "Channel Requests" suite is skipped to stay under the tenant's private-channe...

**File and symbol**

- `packages/needs-updating/microsoft-teams/test/graph-user.test.js` (line 70): describe('Channel Requests')

**What the shortcut is**

The whole "Channel Requests" suite is skipped to stay under the tenant's private-channel limit, so channel creation has no running test.

**Original comment(s)**

> // skip channel creation tests to avoid private channel limitations
> // unskip at any time to test Channel creation behavior

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Mock the Graph API for these tests (nock/recorded fixtures) so they can run without creating real private channels.


## 37. The assertion on the app-installation response status is commented out because the API... (2 places)

**File and symbol**

- `packages/needs-updating/microsoft-teams/test/graph-user.test.js` (line 117): it('Should install app')
- `packages/needs-updating/microsoft-teams/test/graph-user.test.js` (line 154): it('Should install app')

**What the shortcut is**

The assertion on the app-installation response status is commented out because the API returns an empty string instead of a 201; the test asserts nothing about the installation result.

**Original comment(s)**

> // installation response is coming back as an empty string rather than a 201 status.
> //expect(installationResponse.status).toBe(201);

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Return the full response (status) from the install call and assert on it, or assert the installation by listing installed apps afterwards.


## 38. The setup creates the manager instance but never verifies that it has an associated Api...

**File and symbol**

- `packages/needs-updating/monday/test/Manager.test.js` (line 23): beforeAll

**What the shortcut is**

The setup creates the manager instance but never verifies that it has an associated Api instance.

**Original comment(s)**

> // TODO verify instance with API class associated

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Add an assertion that the manager's api is an instance of the Monday Api class.


## 39. The test only checks that the returned ids object has the expected keys, not that the v... (2 places)

**File and symbol**

- `packages/needs-updating/monday/test/Manager.test.js` (line 43): beforeAll
- `packages/needs-updating/rollworks/test/Manager.test.js` (line 43): beforeAll

**What the shortcut is**

The test only checks that the returned ids object has the expected keys, not that the values are non-empty.

**Original comment(s)**

> // TODO Should not be empty (any key)

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Assert that credential_id, entity_id and type are defined and non-empty.


## 40. Empty or skipped placeholder tests in needs-updating/monday/test/Manager.test.js

**File and symbol**

- `packages/needs-updating/monday/test/Manager.test.js` (line 48): it('Should get Auth Requirements, go through OAuth Flow, and processAuthorizationCallback')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: The test body is empty; it passes whenever the before/after hook does not throw, so the behaviour named in the test title is never asserted.

**Original comment(s)**

> // Hope the before works!

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Move the create/delete call and its assertions into the test body (or assert on the value captured by the hook) so the test fails for the reason its name states.


## 41. importAsset appends folderId to the form with no default and no handling of the root fo...

**File and symbol**

- `packages/needs-updating/netx/api.js` (line 182): Api.importAsset

**What the shortcut is**

importAsset appends folderId to the form with no default and no handling of the root folder; the author did not know what the root folder id is.

**Original comment(s)**

> // Some variable for folderId, or a default? what's root?

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Look up NetX's root folder id, default folderId to it (or require the argument and validate it), and document the parameter.


## 42. testAuth calls this.api.getUserDetails(), a method the Personio Api class does not defi...

**File and symbol**

- `packages/needs-updating/personio/manager.js` (line 127): Manager.testAuth

**What the shortcut is**

testAuth calls this.api.getUserDetails(), a method the Personio Api class does not define, so testAuth throws a TypeError instead of testing auth.

**Original comment(s)**

> // TODO - this method doesn't exist in API

**Why it matters**

The call fails or is skipped at runtime, so the guarantee it implies does not hold.

**Suggested fix**

Call an endpoint that exists (e.g. list employees with limit 1) and return a boolean; add a test.


## 43. A 401 from getBillProfile during processAuthorizationCallback is not caught here

**File and symbol**

- `packages/needs-updating/revio/manager.js` (line 56): Manager.processAuthorizationCallback

**What the shortcut is**

A 401 from getBillProfile during processAuthorizationCallback is not caught here; the caller (route) is expected to handle bad credentials but nothing enforces that.

**Original comment(s)**

> // May have a 401 error we'll need to catch in the route for bad credentials

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Catch the auth error in processAuthorizationCallback and throw a typed invalid-credentials error the route can map to a 401.


## 44. The created target account is deleted inside the test body, so a failing assertion befo... (2 places)

**File and symbol**

- `packages/needs-updating/rollworks/test/Api.test.js` (line 127): it('should return target account list details')
- `packages/needs-updating/rollworks/test/Api.test.js` (line 46): it('should return target account lists')

**What the shortcut is**

The created target account is deleted inside the test body, so a failing assertion before that line leaves the record behind.

**Original comment(s)**

> // TODO Move to after

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Move the delete into an after/afterAll hook.


## 45. Empty or skipped placeholder tests in v1-ready/zoho-crm/src/test/Api.test.ts

**File and symbol**

- `packages/v1-ready/zoho-crm/src/test/Api.test.ts` (line 166): it('should create a new Profile')
- `packages/v1-ready/zoho-crm/src/test/Api.test.ts` (line 170): it('should get the newly created Profile by ID')
- `packages/v1-ready/zoho-crm/src/test/Api.test.ts` (line 174): it('should update the newly created Profile by ID')
- `packages/v1-ready/zoho-crm/src/test/Api.test.ts` (line 178): it('should receive the updated values when getting the newly created Profile by ID')
- `packages/v1-ready/zoho-crm/src/test/Api.test.ts` (line 182): it('should delete the newly created Profile by ID')
- `packages/v1-ready/zoho-crm/src/test/Api.test.ts` (line 186): it('should throw error when trying to create with empty params')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: The Profile create/get/update/delete test is an empty it.skip placeholder; that operation has no test coverage.

**Original comment(s)**

> // TODO

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Implement the test against the mocked API (or delete the placeholder if the operation is out of scope).


## 46. Empty or skipped placeholder tests in needs-updating/rollworks/test/Manager.test.js

**File and symbol**

- `packages/needs-updating/rollworks/test/Manager.test.js` (line 48): it('Should get Auth Requirements and go through OAuth Flow and processAuthorizationCallback')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: The test body is empty; it passes whenever the before/after hook does not throw, so the behaviour named in the test title is never asserted.

**Original comment(s)**

> // Hope the before works!

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Move the create/delete call and its assertions into the test body (or assert on the value captured by the hook) so the test fails for the reason its name states.


## 47. The suite authenticates with client credentials only

**File and symbol**

- `packages/v1-ready/helpscout/tests/api.test.js` (line 18): beforeAll

**What the shortcut is**

The suite authenticates with client credentials only; the authorization_code flow was commented out, so token refresh is not tested.

**Original comment(s)**

> // Note: Bring back the authorization_code flow to test refreshing a token

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Restore an authorization_code path (mocked token endpoint) and add a refresh-token test.


## 48. The list call returns only the first page of results

**File and symbol**

- `packages/v1-ready/ironclad/api.js` (line 333): Api.getWorkflowParticipants

**What the shortcut is**

The list call returns only the first page of results; pagination is not handled.

**Original comment(s)**

> // TODO: Handle pagination for this api call

**Why it matters**

Results beyond the first page are silently dropped.

**Suggested fix**

Accept page/pageSize parameters (or iterate pages) and return all results or a cursor.


## 49. userId sometimes arrives as an object ({ userId }) instead of a scalar (2 places)

**File and symbol**

- `packages/v1-ready/ironclad/definition.js` (line 20): getEntityDetails
- `packages/v1-ready/ironclad/definition.js` (line 38): getCredentialDetails

**What the shortcut is**

userId sometimes arrives as an object ({ userId }) instead of a scalar; the code unwraps it in place as a "temporary fix" instead of fixing the caller.

**Original comment(s)**

> // TODO: This is a temporary fix to handle the case where the userId is an object
> // we should handle this in a more robust way, but for now this is working

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Find which caller passes the object form, normalize userId at that boundary (or in one shared helper), and remove the per-method unwrapping.


## 50. The test appends "#" to the password read from the environment because dotenv treats an...

**File and symbol**

- `packages/v1-ready/unbabel/tests/api.test.js` (line 13): describe('Unbabel LanguageOS API Tests')

**What the shortcut is**

The test appends "#" to the password read from the environment because dotenv treats an unquoted # as a comment start and truncates the value.

**Original comment(s)**

> //hack to workaround dotenv eating the #

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Quote the value in .env (PASSWORD="...#") and drop the appended character from the test.


## 51. The "Cancel a translation" test is skipped because machine-only translations finish bef...

**File and symbol**

- `packages/v1-ready/unbabel/tests/api.test.js` (line 78): it('Cancel a translation')

**What the shortcut is**

The "Cancel a translation" test is skipped because machine-only translations finish before they can be cancelled.

**Original comment(s)**

> // for now cancel will fail because the translation completes before we can cancel
> // once we have pipeline ids for pipelines with a human step, we should be good to test

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Run the test against a pipeline with a human step, or mock the API so cancel can be exercised.


## 52. Empty or skipped placeholder tests in needs-updating/front/test/Api.test.js

**File and symbol**

- `packages/needs-updating/front/test/Api.test.js` (line 101): it('should delete contact')
- `packages/needs-updating/front/test/Api.test.js` (line 65): it('should create a contact')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: The test body is empty; it passes whenever the before/after hook does not throw, so the behaviour named in the test title is never asserted.

**Original comment(s)**

> //Hope the before happens
> // Hope the after works!

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Move the create/delete call and its assertions into the test body (or assert on the value captured by the hook) so the test fails for the reason its name states.


## 53. The test uses a hard-coded team channel id from one tenant instead of selecting a team...

**File and symbol**

- `packages/needs-updating/microsoft-teams/test/concert.test.js` (line 35): it('Should retrieve team member details, create refs, and send message')

**What the shortcut is**

The test uses a hard-coded team channel id from one tenant instead of selecting a team from the groups it just fetched.

**Original comment(s)**

> // team could be selected from these, hard-coding for now

**Why it matters**

The value is fixed in code, so other environments, regions or tenants cannot be served without a code change.

**Suggested fix**

Pick the team/channel from the getGroups response or read the id from an env var.


## 54. The private-channel creation test is skipped because of the tenant's private-channel limit

**File and symbol**

- `packages/needs-updating/microsoft-teams/test/graph-app.test.js` (line 48): it('Create private channel')

**What the shortcut is**

The private-channel creation test is skipped because of the tenant's private-channel limit.

**Original comment(s)**

> // skip private channel creation due to private channel number limits

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Mock the Graph API for this test, or delete the channel in a cleanup hook so the limit is not reached.


## 55. The app-catalog $filter test is known not to work (the filter does not narrow results)...

**File and symbol**

- `packages/needs-updating/microsoft-teams/test/graph-app.test.js` (line 134): it('Should filter for specific app')

**What the shortcut is**

The app-catalog $filter test is known not to work (the filter does not narrow results) and the cause was never found.

**Original comment(s)**

> // can't figure out why the filter isn't working but this is not needed at this time

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Debug the $filter encoding in getAppCatalog (quote/encode handling) and fix it, or mark the test skipped with a linked issue.


## 56. A query call that kept failing was commented out of the test without understanding what...

**File and symbol**

- `packages/needs-updating/monday/test/Api.test.js` (line 45): it('should get board data')

**What the shortcut is**

A query call that kept failing was commented out of the test without understanding what it verified.

**Original comment(s)**

> // not sure what this does or why it's important to the test..
> // but it keeps failing, so commenting out
> // await mondayApi.query({ query: '{boards { name }}' });

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Find out why mondayApi.query({boards{name}}) fails; restore it with an assertion or delete it for good.


## 57. getAuthorizationRequirements still returns the legacy `fields` array instead of a JSON...

**File and symbol**

- `packages/needs-updating/huggg/manager.js` (line 55): Manager.getAuthorizationRequirements

**What the shortcut is**

getAuthorizationRequirements still returns the legacy `fields` array instead of a JSON Schema form definition.

**Original comment(s)**

> //TODO Let's refactor to use JSON Schema

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Return jsonSchema/uiSchema as the other modules do and remove the legacy fields array.


## 58. The manager has no testAuth method, so credentials are never verified after authorization

**File and symbol**

- `packages/needs-updating/huggg/manager.js` (line 65): Manager

**What the shortcut is**

The manager has no testAuth method, so credentials are never verified after authorization.

**Original comment(s)**

> //TODO add async testAuth()

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Implement async testAuth() calling a cheap authenticated endpoint and use it in processAuthorizationCallback.


## 59. The Bot Framework base URL is hard-coded to the Americas region (smba.trafficmanager.ne...

**File and symbol**

- `packages/needs-updating/microsoft-teams/api/botFramework.js` (line 8): botFrameworkApi.constructor

**What the shortcut is**

The Bot Framework base URL is hard-coded to the Americas region (smba.trafficmanager.net/amer), so tenants in other regions will hit the wrong service URL.

**Original comment(s)**

> // will have localization issues with this

**Why it matters**

The value is fixed in code, so other environments, regions or tenants cannot be served without a code change.

**Suggested fix**

Take the serviceUrl from the incoming activity / conversation reference, or make the region configurable.


## 60. The test does not read the Entity back from the database to confirm what was persisted

**File and symbol**

- `packages/needs-updating/microsoft-teams/test/manager.test.js` (line 50): describe('findOrCreateEntity() tests')

**What the shortcut is**

The test does not read the Entity back from the database to confirm what was persisted.

**Original comment(s)**

> // TODO maybe... retrieve Entity from DB to confirm it's the returned value?

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Load the entity by id and assert it matches the returned value.


## 61. The test does not read the Credential back from the database to confirm what was persisted

**File and symbol**

- `packages/needs-updating/microsoft-teams/test/manager.test.js` (line 53): describe('findOrCreateCredential() tests')

**What the shortcut is**

The test does not read the Credential back from the database to confirm what was persisted.

**Original comment(s)**

> // TODO maybe... retrieve Credential from DB to confirm it's the returned value?

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Load the credential by id and assert it matches the returned value.


## 62. createItem was written for the Crossbeam integration: it runs an extra boards query and...

**File and symbol**

- `packages/needs-updating/monday/api.js` (line 60): Api.createItem

**What the shortcut is**

createItem was written for the Crossbeam integration: it runs an extra boards query and maps column titles to column ids before creating the item, behaviour that is neither generic nor documented.

**Original comment(s)**

> // TODO this is too specific to the Crossbeam integration. Need to make it a bit more generic,
> //  or describe how it's intended to be helpful

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Split a plain create-item call (column ids in, item out) from the title-to-id mapping helper, and document the helper or move it into the Crossbeam integration.


## 63. Only one auth-failure path (bad access token) is tested

**File and symbol**

- `packages/needs-updating/outreach/test/Api.test.js` (line 148): it('should refresh bad auth token')

**What the shortcut is**

Only one auth-failure path (bad access token) is tested; other error types are not covered.

**Original comment(s)**

> // TODO expand on other error types.

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Add tests for expired refresh token, 403 and 5xx responses.


## 64. getPaymentById sits in the wrong place in the class and takes a params object where the...

**File and symbol**

- `packages/needs-updating/revio/api.js` (line 193): Api.getPaymentById

**What the shortcut is**

getPaymentById sits in the wrong place in the class and takes a params object where the author considered a plain id argument; neither was resolved.

**Original comment(s)**

> // MOVE TO SOMEWHERE ELSE
> // TODO Also feel free to switch this away from params, although I like the reinforcement

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Move the method next to the other payment methods and settle the signature (id vs params) consistently across the Api.


## 65. Definition carries both getName() and moduleName: config.name, with an unresolved note... (12 places)

**File and symbol**

- `packages/needs-updating/microsoft-teams/definition.js` (line 11): Definition.moduleName
- `packages/needs-updating/slack/definition.js` (line 11): Definition.moduleName
- `packages/v1-ready/42matters/definition.js` (line 12): Definition.moduleName
- `packages/v1-ready/connectwise/definition.js` (line 12): Definition.moduleName
- `packages/v1-ready/contentful/definition.js` (line 11): Definition.moduleName
- `packages/v1-ready/contentstack/definition.js` (line 11): Definition.moduleName
- `packages/v1-ready/deel/definition.js` (line 11): Definition.moduleName
- `packages/v1-ready/google-calendar/definition.js` (line 11): Definition.moduleName
- `packages/v1-ready/google-drive/definition.js` (line 11): Definition.moduleName
- `packages/v1-ready/linear/definition.js` (line 13): Definition.moduleName
- `packages/v1-ready/unbabel-projects/definition.js` (line 12): Definition.moduleName
- `packages/v1-ready/unbabel/definition.js` (line 12): Definition.moduleName

**What the shortcut is**

Definition carries both getName() and moduleName: config.name, with an unresolved note that moduleName may be redundant. Nobody verified whether Frigg core still reads it.

**Original comment(s)**

> //maybe not required

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Check whether @friggframework/core (Auther/module factory) and the test helpers read Definition.moduleName; if not, drop the field across all module definitions, otherwise keep it and document it as required in the module definition contract.


## 66. Empty or skipped placeholder tests in needs-updating/yotpo/test/manager.test.js

**File and symbol**

- `packages/needs-updating/yotpo/test/manager.test.js` (line 58): describe('findOrCreateEntity() tests')
- `packages/needs-updating/yotpo/test/manager.test.js` (line 61): describe('findOrCreateCredential() tests')

**What the shortcut is**

Test(s) with no body or that are skipped placeholders, passing only when the setup/teardown hooks do not throw. Details: The findOrCreateEntity() describe block is empty; no test exists.

**Original comment(s)**

> // TODO maybe... retrieve Entity from DB to confirm it's the returned value?
> // TODO maybe... retrieve Credential from DB to confirm it's the returned value?

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Add a test that calls findOrCreateEntity and reads the Entity back from the DB to confirm it matches the returned value, or delete the empty describe block.

Add a test that calls findOrCreateCredential and reads the Credential back from the DB to confirm it matches the returned value, or delete the empty describe block.


## 67. api.sendProactive() returns undefined even on success, so the test makes no assertion a...

**File and symbol**

- `packages/needs-updating/microsoft-teams/test/bot.test.js` (line 46): sendProactive test

**What the shortcut is**

api.sendProactive() returns undefined even on success, so the test makes no assertion at all on the result.

**Original comment(s)**

> // resp is undefined for now, even when message is sent

**Why it matters**

Test coverage is weaker than the test names suggest: the suite reports green without exercising the behaviour, so regressions here would not be caught.

**Suggested fix**

Make sendProactive return the send result (activity id / resource response) and assert on it in the test; at minimum assert that the adapter send was invoked.


## 68. companyId is declared with JSON Schema type 'number' without confirming that is the rig...

**File and symbol**

- `packages/needs-updating/personio/authFields.js` (line 21): authFields jsonSchema.properties.companyId

**What the shortcut is**

companyId is declared with JSON Schema type 'number' without confirming that is the right type for the field (or for the form renderer).

**Original comment(s)**

> // not sure if this is the correct type name?

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Confirm what Personio's company ID looks like and what the Frigg form renderer supports; use 'integer' or 'string' as appropriate and cover it with a schema validation test.


## 69. refreshAccessToken defends against a non-string refresh token because an inherited call...

**File and symbol**

- `packages/v1-ready/stripe/api.js` (line 54): Api.refreshAccessToken

**What the shortcut is**

refreshAccessToken defends against a non-string refresh token because an inherited caller passes { refresh_token: null }; the root cause upstream was not fixed, and the method also console.logs the refresh token.

**Original comment(s)**

> //check if refreshToken is not a String, wierd value has been bubbled up from inheritence of { refresh_token: null }

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Find the caller in the OAuth2Requester inheritance chain that passes { refresh_token: null } and fix the argument contract there; then simplify the guard and remove the console.log that prints the refresh token.


## 70. The test appends a literal '#' to UNBABEL_TEST_PASSWORD because dotenv treats an unquot...

**File and symbol**

- `packages/v1-ready/unbabel/tests/auther.test.js` (line 9): testAuthData.password

**What the shortcut is**

The test appends a literal '#' to UNBABEL_TEST_PASSWORD because dotenv treats an unquoted # as a comment start and strips it from the value.

**Original comment(s)**

> //hack to workaround dotenv eating the #

**Why it matters**

The shortcut was only recorded in a code comment; with the comment removed it would otherwise be undocumented, and the underlying gap remains.

**Suggested fix**

Quote the password in .env (UNBABEL_TEST_PASSWORD="...#") so dotenv keeps the #, and remove the hardcoded suffix from the test.
