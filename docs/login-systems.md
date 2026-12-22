# Login systems

This document explains the two independent authentication layers of the portal, the four environments/mocks that can
be combined locally, and what has to be configured for each combination.

## Two independent layers

| Layer                            | Who authenticates                                                                                                                          | Session lives in                                                 | Decided by                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Portal login (OIDC)**          | the SPA against the configured issuer (`authConfig.issuer` from `/api/app-config`) using `angular-oauth2-oidc` (authorization code + PKCE) | tokens in the browser storage; the issuer's SSO session (cookie) | `jeap.security.oauth2.resourceserver.authorization-server.issuer` in the backend |
| **Header widget (PAMS/ePortal)** | Oblique's service navigation against the PAMS widget API (`api/v2/widget/config`, `api/widget/state`, `api/widget/notifications/count`)    | PAMS session cookie (ePortal SSO) or nothing (mock)              | `app.frontend.eportal.*` in the backend, surfaced in `/api/app-config`           |

```
                    ┌─────────────────────────────┐
  browser ────────► │ Angular UI (4501 / deployed) │
                    └───────┬─────────────┬───────┘
                            │ OIDC        │ widget API (GET, with credentials)
                            ▼             ▼
                 ┌────────────────┐   ┌──────────────────────────────┐
                 │ IdP / issuer   │   │ OB_PAMS_CONFIGURATION rootUrl │
                 │ oauth mock or  │   │ • backend mock (same origin)  │
                 │ DEV keycloak   │   │ • http://localhost:8207 (proxy)│
                 └────────────────┘   │ • PAMS default (deployed)     │
                                      └──────────────────────────────┘
                            │ /api calls with bearer token
                            ▼
                 ┌───────────────────────────────┐
                 │ portal backend (8501)         │
                 │ validates tokens (introspection)│
                 └───────────────────────────────┘
```

The portal login works even when the header widget cannot (both DEV and local run this way when no PAMS is reachable).
The widget never authenticates the API calls; it only drives the ePortal header (login state, logout button, inbox).

## Portal login (OIDC)

Backend configuration (`application.yml`, overridable per profile):

| Property                                                          | Meaning                                                          | Local value                                                                                  |
| ----------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `jeap.security.oauth2.resourceserver.authorization-server.issuer` | OIDC issuer; also handed to the SPA as `authConfig.issuer`       | DEV oauth mock server (see `application-local.yml`; alternatives are commented there)        |
| `app.frontend.auth.client-id`                                     | registered client id                                             | `bj-swiyu-ecosystem` (from `jeap…resource-id`)                                               |
| `app.frontend.auth.scope`                                         | requested scopes, `offline_access` needed for refresh tokens     | `openid profile email offline_access`                                                        |
| `app.frontend.auth.response-type`                                 | must stay `code` (PKCE)                                          | `code`                                                                                       |
| `app.frontend.auth.require-https`                                 | allow `http://localhost` redirect URIs                           | `false` (local), `true` elsewhere                                                            |
| `app.frontend.token-refresh-enabled`                              | background token refresh                                         | `false` in `local`/`shared-dev`, `${TOKEN_REFRESH_ENABLED:true}` elsewhere                   |
| `jeap…introspection.*`                                            | how the backend authenticates against the introspection endpoint | `secret` for the oauth mock; a **client secret from Keycloak** when the DEV keycloak is used |

The SPA builds its `AuthConfig` in `app-config.service.ts`: redirect URI `${origin}/ui`, post-logout fallback to the
redirect URI, `strictDiscoveryDocumentValidation: false`.

Flow on startup (`auth.service.ts`): load discovery document → `tryLogin()` → if there is no valid access token,
`initLoginFlow(currentUrl)`. **Background refresh**: with `responseType: code` (and no `useSilentRefresh`)
`setupAutomaticSilentRefresh()` refreshes via the `refresh_token` grant at 75% of the token lifetime — no iframe. A
failed refresh (`token_refresh_error`/`silent_refresh_error`) clears the local session and restarts the login.

## Header widget (PAMS/ePortal)

Oblique's service navigation needs a PAMS widget API. The frontend only configures it when one is reachable
(`pams-widget.util.ts`, `AppConfigService.pamsWidgetAvailable`):

- `mockWidget: true` (from `/api/app-config`) → widget configured, `rootUrl = <origin>/` (the backend serves the mock)
- `pamsEnvironment: DEV` → **not** configured (DEV demo environment has no widget API), unless the mock is enabled
- no PAMS environment at all → not configured
- localhost without the mock → not configured
- otherwise (a real PAMS environment) → configured; on localhost the root URL is the PAMS proxy
  `http://localhost:8207/`, elsewhere the PAMS default derived from the environment

When the widget is not configured, `displayAuthentication` is `false`: the header shows no login/logout button instead
of a broken one, and no widget error notifications appear.

Backend configuration:

| Property                           | Meaning                                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| `app.frontend.eportal.pams-app-id` | ePortal application id (`PAMS_APP_ID`)                                                         |
| `app.frontend.eportal.registries-contact-email` | registries contact address shown in the UI (`REGISTRIES_CONTACT_EMAIL`, default `registries@swiyu.admin.ch`, `registries-test@swiyu.admin.ch` on int-prod) |
| `app.frontend.eportal.environment` | PAMS environment (`PAMS_ENVIRONMENT`: DEV/TEST/REF/ABN/PROD), required when the widget is used |
| `app.frontend.eportal.mock-widget` | serve the widget API from the backend (`MOCK_WIDGET`, `true` in `local` and `dev`)                     |
| `app.frontend.eportal-url`         | ePortal base URL exposed to the SPA (links to ePortal user management)                         |
| `app.frontend.environments.primary-base-url` | public frontend URL (`ENVIRONMENT_PRIMARY_BASE_URL`); the widget mock derives its links from it, so it must be an absolute `http(s)` URL |

### The ePortal (PAMS) mock

`EportalWidgetMockController` (backend, `@ConditionalOnBooleanProperty`, `@Hidden` from the API docs) answers the three
widget GETs with a static, always-logged-in state (`Local Developer`, no applications, count 0). Its GET paths are
permitAll in `WebSecurityConfig`; it logs a WARN at startup and must never be enabled in ABN/PROD. The logout URL it
returns is a placeholder — with the mock the SPA performs the OIDC logout itself. Its URLs are the configured
`app.frontend.environments.primary-base-url` resolved with `/ui`, so that value must be an absolute `http(s)` URL; the
service fails at startup otherwise.

### The ePortal proxy (PAMS proxy)

FOITT-internal proxy that exposes a real PAMS (with a real PAMS session) on `http://localhost:8207/` for local
development. Used when `MOCK_WIDGET=false`; see the README section "PAMS API Proxy". Note that the PAMS session cookie
belongs to `.admin.ch`, so a browser may still refuse it for `localhost` depending on cookie and CORS policy.

## Setups

### 1. Local default — DEV oauth mock server + backend widget mock

- profiles: `local` (`mvn spring-boot:run -Dspring-boot.run.profiles=local`)
- `application-local.yml`: issuer = `https://swiyu-oauth-mock-server-d…` (the deployed mock), `mock-widget: true`,
  `environment: REF`, `require-https: false`
- result: login via the DEV mock server's user list, header widget served by the backend, logout is an OIDC logout
  against the mock server (its discovery document provides `end_session_endpoint`)

### 2. Local oauth mock server (port 8480) + backend widget mock

- run the mock locally: `swiyu-oauth-mock-server` with profile `local` (port 8480, issuer `http://localhost:8480`)
- `application-local.yml`: activate the commented block
  `issuer: http://localhost:8480`, `jwk-set-uri: …`, `introspection.client-secret: "secret"`, `uri: …/oauth2/introspect`
- no other setting changes needed; the mock's registered client `bj-swiyu-ecosystem` must allow
  `http://localhost:4501/ui` (it does in the repo's `application.yml`)

### 3. Local + DEV keycloak (`https://auth-d.trust-infra.swiyu.admin.ch/realms/bj-swiyu-ecosystem`)

- `application-local.yml` (or `application-shared-dev.yml`): activate the keycloak block
  - `issuer: https://auth-d.trust-infra.swiyu.admin.ch/realms/bj-swiyu-ecosystem`
  - `jwk-set-uri: https://swiyu-oauth-server-d.apps.p-szb-ros-shrd-npr-01.cloud.admin.ch/realms/bj-swiyu-ecosystem/protocol/openid-connect/certs`
  - **`introspection.client-secret` is mandatory** — the backend introspects tokens against keycloak, and jeap
    fails at startup with `client-secret must be provided` without it. Do not commit the secret; provide it via an
    environment variable, e.g. `introspection.client-secret: "${KEYCLOAK_INTROSPECTION_CLIENT_SECRET}"` and
    `export KEYCLOAK_INTROSPECTION_CLIENT_SECRET='…'` (or an IntelliJ run configuration env variable)
- the keycloak client `bj-swiyu-ecosystem` must allow `http://localhost:4501/ui` as a redirect URI (and as a
  post-logout redirect URI if the mock-mode logout should return to the app)
- widget: keep `mock-widget: true`; without it localhost has no widget (keycloak mode does not change the widget layer)

### 4. Local + real PAMS via the ePortal proxy

- `MOCK_WIDGET=false` (e.g. `MOCK_WIDGET=false mvn spring-boot:run -Dspring-boot.run.profiles=local`)
- keep a PAMS environment (`environment: REF`) and `pams-app-id`
- run `pams-proxy` (see README) so the widget API answers on `http://localhost:8207/`
- the frontend then configures the widget with that root URL; a missing proxy shows the widget error notification
  ("Service unavailable … login process") because a configured widget API is not reachable

### 5. Deployed stages

- issuer per stage from GitOps (`auth-<env>.trust-infra…`), tokens introspected with the stage client secret
- `mock-widget` defaults to `false` (`MOCK_WIDGET`); the widget talks to the stage PAMS. DEV has no working widget
  API, so the authentication area is hidden there instead of showing errors — or DEV enables `MOCK_WIDGET=true`
  (GitOps), which serves the widget from the backend itself and shows a mock logged-in user

## Logout

`serviceNavigation.handleLogout = false`: the SPA takes over on `ObMasterLayoutHeaderService.logoutUrl$`.

- **real PAMS**: clear the local OIDC tokens (`logOut(true)`) and navigate to the emitted PAMS logout URL (a keycloak
  end-session URL). The keycloak session ends and the browser lands on ePortal — by design.
- **widget mock**: perform the OIDC logout (`oauthService.logOut()`), which uses the discovery document's
  `end_session_endpoint`; if the document has none, clear the session and reload so the login flow restarts.

Without this handling the PAMS redirect would leave the portal's stateless JWT in the browser and the user would appear
logged in after coming back.

## Troubleshooting

| Symptom                                                                                        | Cause                                                                                                       | Fix                                                                                             |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| "Service unavailable — technical problem with the login process"                               | the widget is configured but its API is not reachable (proxy not running, wrong root URL, DEV without mock) | run the widget mock, start `pams-proxy`, or disable the widget by removing the PAMS environment |
| "Error — …" after API calls                                                                    | backend cannot validate the bearer token (wrong introspection secret for keycloak, issuer mismatch)         | fix `introspection.client-secret` / issuer; restart                                             |
| App does not start with `Could not resolve placeholder 'KEYCLOAK_INTROSPECTION_CLIENT_SECRET'` | env variable not set                                                                                        | export it before starting the backend                                                           |
| App does not start with `client-secret must be provided`                                       | keycloak issuer without introspection secret                                                                | see above                                                                                       |
| CORS error on `api/v2/widget/…`                                                                | widget root URL points at another origin with `withCredentials`                                             | keep the backend mock same-origin (`<origin>/`) or use the proxy                                |
| Logout appears to do nothing                                                                   | tokens survive the PAMS/SSO redirect                                                                        | see "Logout" above                                                                              |
| Login redirects in a loop                                                                      | issuer/redirect URI not registered with the IdP                                                             | register `http://localhost:4501/ui` on the IdP client                                           |
| Header has no login/logout button                                                              | no widget API reachable (`displayAuthentication=false`)                                                     | intended; enable the widget mock or a PAMS                                                      |
