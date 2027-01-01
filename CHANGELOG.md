# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 2.3.4

### Changed

- Upgrade ch.admin.bit.jeap:jeap-spring-boot-parent from 44.3.0 to 44.6.1
- Renew the Snyk ignore for SNYK-JS-FLAT-22148819 in both .snyk files until 2027-01-21

### Fixed

- Override npm needle to ^3.5.3 (less) and ^2.9.2 (probe-image-size) to remediate SNYK-JS-NEEDLE-24922350, SNYK-JS-NEEDLE-24922351 (high) and SNYK-JS-NEEDLE-24922354 (critical)
- Override npm serialize-javascript to ^7.1.6 to remediate SNYK-JS-SERIALIZEJAVASCRIPT-24922338 and SNYK-JS-SERIALIZEJAVASCRIPT-24922348 (high)
- Override npm ws to ^8.23.4 to remediate SNYK-JS-WS-24922366, SNYK-JS-WS-24922369, SNYK-JS-WS-24922372 and SNYK-JS-WS-24922375 (high)
- Override npm minimatch to ^11.0.31 to remediate SNYK-JS-MINIMATCH-24922290, SNYK-JS-MINIMATCH-24922292 and SNYK-JS-MINIMATCH-25031286 (high) and update @isaacs/nonrecursive-glob-match to 1.1.14 to remediate SNYK-JS-ISAACSNONRECURSIVEGLOBMATCH-25031287 (high)

## 2.3.3

### Changed

- Upgrade ch.admin.bit.jeap:jeap-spring-boot-parent from 43.1.0 to 44.3.0
- Move the npm overrides for undici (^7.30.4), domutils (^4.1.0) and css-select (^7.0.0) to top level and set the webpack-dev-server override to ^5.2.7
- Add 21-day Snyk ignores for SNYK-JS-CSSSELECT-24785834, SNYK-JS-CSSSELECT-24789174 and SNYK-JS-HTTPPROXY-24788770 (no fixed version available)

### Fixed

- Override npm undici to ^7.30.4 to remediate SNYK-JS-UNDICI-22291102 etc (critical)
- Override npm domutils to ^4.1.0 to remediate SNYK-JS-DOMUTILS-23745867 etc (high)
- Override npm webpack-dev-server to ^5.2.7 to remediate SNYK-JS-WEBPACKDEVSERVER-21431002 (high)

### Removed

- Remove obsolete tools.jackson.core and com.fasterxml.jackson.core dependency overrides from the POM now managed by the parent

## 2.3.2

### Fixed

- Rename Grafana credentials

## 2.3.1

### Fixed

- Remove the unnecessary non-null assertion and the redundant `content` filter in the trust onboarding documents step
  (SonarQube `typescript:S4325`, flagged on the regenerated paged models)

## 2.3.0

### Added

- `app.frontend.eportal.registries-contact-email` (`REGISTRIES_CONTACT_EMAIL`, default `registries@swiyu.admin.ch`) makes the
  registries contact address stage-configurable and exposes it as `eportalConfig.registriesContactEmail` in `/api/app-config`
- `docs/login-systems.md` documents the new property

### Changed

- The registries contact in the onboarding mailto links and the admin overview profile-limit notice comes from the configured
  address, so int-prod shows `registries-test@swiyu.admin.ch`
- The handover and technical-verification mailto links now address the registries contact
- The accessibility contact in the footer is `ecosystem@swiyu.admin.ch`
- Regenerated the Angular API client: `EportalConfig.registriesContactEmail` is added, and the paged models and
  `PageMetadata` fields are no longer optional

### Fixed

- The privacy policy and terms of use in the partner and trust onboarding link to the swiyu.admin.ch pages in the current
  language again

## 2.2.31

### Changed

- Upgrade ch.admin.bit.jeap:jeap-spring-boot-parent from 42.9.0 to 43.1.0

### Added

- Add npm overrides for open ^11.0.0 and websocket-driver ^0.8.3 in swiyu-ecosystem-portal-ui/package.json and update package-lock.json

## 2.2.30

### Changed

- Upgrade ch.admin.bit.jeap:jeap-spring-boot-parent from 42.8.0 to 42.9.0
- Remove the obsolete websocket-driver npm override

### Fixed

- Override tools.jackson.core:jackson-core and jackson-databind to 3.3.1 to remediate SNYK-JAVA-TOOLSJACKSONCORE-24426172 (high)
- Override com.fasterxml.jackson.core:jackson-core and jackson-databind to 2.23.1 to remediate SNYK-JAVA-COMFASTERXMLJACKSONCORE-24426171 (high)

## 2.2.29

### Changed

- Upgrade ch.admin.bit.jeap:jeap-spring-boot-parent from 42.7.0 to 42.8.0

### Fixed

- Upgrade webpack-dev-server from 5.2.7 to 6.3.0 to remediate SNYK-JS-OPEN-22112123 and drop the Snyk ignore

## 2.2.28

### Changed

- Upgrade ch.admin.bit.jeap:jeap-spring-boot-parent from 42.6.1 to 42.7.0

## 2.2.27

### Added

- Backend mock of the ePortal service-navigation widget, enabled with `app.frontend.eportal.mock-widget` (`MOCK_WIDGET`,
  `true` in `local`, `false` by default) and hidden from the API docs. It answers the three widget GETs with a static,
  always-logged-in state and logs a warning at startup
- `mockWidget` flag in the `EportalConfig` of `/api/app-config`
- `docs/login-systems.md` explains how the portal login (OIDC), the oauth mock, the DEV keycloak, the widget mock and
  the ePortal proxy interact, and what each setup needs

### Changed

- Where no PAMS widget API is reachable (DEV without the mock, stages without a PAMS environment) the widget is no
  longer configured and the authentication area is hidden. The login error notifications and the disabled login button
  are gone
- On localhost without the mock the widget points at the PAMS proxy `http://localhost:8207/`; with the mock it is
  served same-origin by the backend

### Fixed

- Logout now also clears the portal's own OIDC tokens. In real PAMS environments the browser still navigates to the
  PAMS/Keycloak logout URL (→ ePortal, by design); with the widget mock the frontend performs the OIDC logout itself
- A failed background token refresh now clears the stale local session and starts the login again when the refresh
  token is no longer valid. Transient failures (offline, 5xx) keep the session
- The ePortal widget mock derives its links from the configured base URL with `URI.resolve`; string concatenation,
  slash stripping and the regular expression are gone
- `app.frontend.environments.primary-base-url` is an absolute URL in the `local` and `test` profiles, and enabling the
  mock with a value that is not absolute `http(s)` now fails at startup with a clear message

## 2.2.26

### Changed

- Upgrade ch.admin.bit.jeap:jeap-spring-boot-parent from 42.3.0 to 42.6.1

## 2.2.25

### Changed

- Improve overall accessibility focusing on keyboard navigation, HTML semantics and aria label announcements

## 2.2.24

### Changed

- Upgrade the container base image from bit-base-images-docker-hosted.nexus.bit.admin.ch/bit/eclipse-temurin:25-jre-ubi9-minimal
  to bit-base-images-docker-hosted.nexus.bit.admin.ch/bit/eclipse-temurin:25-jre-ubi10-minimal

## 2.2.23

### Changed

- Upgrade ch.admin.bit.jeap:jeap-spring-boot-parent from 42.2.0 to 42.3.0
- Trim the UI CVE overrides in package.json to the seven still required after re-resolving the dependency
  tree: @angular/build > undici ^7.30.4, @angular/build > domutils ^4.1.0, @angular/build >
  css-select ^7.0.0, http-proxy-middleware ^3.0.11, msgpackr ^2.1.4, webpack-dev-server 5.2.7 and
  websocket-driver ^0.8.3
- The flat (SNYK-JS-FLAT-22148819) and open (SNYK-JS-OPEN-22112123) findings remain ignored until
  2026-12-22 and 2026-12-21 respectively (no compatible fix)
- Re-scan the dependency tree (Maven and npm) and the container image with Snyk: no open high or critical
  findings

## 2.2.22

### Changed

- Upgrade the jEAP Spring Boot parent from 42.0.0 to 42.2.0
- Update the npm overrides: undici 7.30.4 (@angular/build, node-gyp) and 8.14.1 (jsdom), vite 7.3.8, domutils 4.1.0,
  postcss-selector-parser 7.1.8, msgpackr 2.1.4, http-proxy-middleware 4.2.2, websocket-driver 0.8.3 and
  webpack-dev-server 5.2.7; drop the basic-ftp, parse5, axios, ws, websocket-extensions and get-uri overrides
- Update @openapitools/openapi-generator-cli from 2.42.0 to 2.43.0 (basic-ftp findings)
- Add a 14-day Snyk ignore for SNYK-JS-OPEN-22112123; the flat ignore stays until 2026-12-22

## 2.2.21

### Changed

- Upgrade the jEAP Spring Boot parent from 41.45.1 to 42.0.0
- Keep the npm overrides for ws, http-proxy-middleware, websocket-driver and vite: they fix high/critical
  findings reached only through build and test tooling (webpack-dev-server, jsdom, @angular-devkit/build-angular)
  and are not part of the shipped bundle
- Re-scan the dependency trees, the UI dependency tree and the container image with Snyk: no open high or
  critical findings. The unfixed flat finding SNYK-JS-FLAT-22148819 stays ignored until 2026-12-22

## 2.2.20

### Changed

- Upgrade the jEAP Spring Boot parent from 41.45.0 to 41.45.1
- Add npm overrides for ws 8.23.1 and http-proxy-middleware 4.2.2 to fix the newly published high findings
  SNYK-JS-WS-23188836 and SNYK-JS-HTTPPROXYMIDDLEWARE-23188842. They are reached only through build and test
  tooling (webpack-dev-server, jsdom, @angular-devkit/build-angular) and are not part of the shipped bundle
- Re-scan the dependency trees, the UI dependency tree and the container image with Snyk: no open high or
  critical findings. The unfixed flat finding SNYK-JS-FLAT-22148819 stays ignored until 2026-12-22

## 2.2.19

### Changed

- Upgrade the jEAP Spring Boot parent from 41.44.0 to 41.45.0
- Keep the npm overrides: without them the UI scan reports 10 findings again (9 high, 1 critical) in undici,
  webpack-dev-server, websocket-driver and open
- Raise the websocket-driver override from 0.8.0 to 0.8.2 to fix three newly published high findings
  (SNYK-JS-WEBSOCKETDRIVER-23188800, -23188803 and -23188815) reached via faye-websocket
- Add a vite override to 7.3.8 to fix the newly published critical finding SNYK-JS-VITE-23188818 in
  vite 7.3.7, pulled in by @angular/build
- Renew the flat ignore SNYK-JS-FLAT-22148819 until 2026-12-22 in the root and in the UI policy file: it had
  expired on 2026-12-01, and no fixed flat release exists for the range webpack-merge requires
- Cross-reference the root and the UI policy file, so a renewal can no longer miss the file the UI scan reads
- Re-scan the dependency trees, the UI dependency tree and the container image with Snyk: no open high or
  critical findings
- Load Vault secrets as env variables in the entrypoint

## 2.2.18

### Added

- Import the texts of the reference content sheet: 489 of 590 keys got a new text (de 279, fr 413, it 427,
  en 385)

## 2.2.17

### Changed

- Upgrade the jEAP Spring Boot parent from 41.42.0 to 41.44.0
- Remove the Spring Boot 4.1.3, Spring Framework 7.0.11 and Spring Security 7.1.3 overrides: the parent now
  manages Spring Boot 4.2.0, Spring Framework 7.1.0 and Spring Security 7.2.0
- Add jackson-datatype-jsr310 to swiyu-ecosystem-portal-service: Spring Boot 4.2 defaults to Jackson 3 and no
  longer provides the Jackson 2 datatype modules used by the OpenAPI-generated client code
- Re-scan the dependency trees, the UI dependency tree and the container image with Snyk after the upgrade:
  no open high or critical findings. The unfixed flat finding SNYK-JS-FLAT-22148819 stays ignored until
  2026-12-11

## 2.2.16

### Changed

- Upgrade the jEAP Spring Boot parent from 41.41.0 to 41.42.0
- Re-scan the dependency trees, the UI dependency tree and the container image with Snyk: no open high or
  critical findings. The existing Spring Boot 4.1.3, Spring Framework 7.0.11 and Spring Security 7.1.3
  overrides and the UI overrides stay in place: the parent still manages Spring Boot 4.1.2

## 2.2.15

### Changed

- Override Spring Boot to 4.1.3, Spring Framework to 7.0.11 and Spring Security to 7.1.3 to fix the new
  Spring Snyk findings (three critical, eleven high) in spring-boot-actuator, spring-boot-security,
  spring-beans, spring-core, spring-web, spring-security-core, spring-security-web and
  spring-security-oauth2-client; the latest jEAP parent 41.41.0 still manages Spring Boot 4.1.2 and pins the
  Spring versions literally
- Override msgpackr to 2.1.4, parse5 to 8.1.1, websocket-driver to 0.8.0 and websocket-extensions to 0.2.0
  to fix four high Snyk findings in the UI build tooling
- Re-scan the dependency trees and the container image with Snyk: no open high or critical findings. The
  flat finding SNYK-JS-FLAT-22148819 stays ignored: no fixed release is compatible with webpack-merge

## 2.2.14

### Changed

- Update ngx-extended-pdf-viewer from 25.6.4 to 32.0.1
- Update stylelint from 16.26.1 to 18.1.0
- Update stylelint-config-standard-scss from 13.1.0 to 18.0.0
- Update stylelint-scss from 6.14.0 to 7.5.0
- Update maven from 3.9.16 to 3.10.2
- Update org.codehaus.mojo:build-helper-maven-plugin from 3.6.2 to 3.8.0
- Update org.openapitools:openapi-generator-maven-plugin from 7.25.0 to 7.27.0
- Update org.openapitools:jackson-databind-nullable from 0.2.11 to 0.2.13
- Update com.diffplug.spotless:spotless-maven-plugin from 3.10.2 to 3.12.0
- Update com.tngtech.archunit:archunit-junit5 from 1.5.0 to 1.5.1
- Update ch.admin.bit.jeap:jeap-spring-boot-parent from 41.37.0 to 41.41.0

## 2.2.13

### Changed

- Re-verify the backend dependency tree, the UI dependency tree and the container image with Snyk: no open
  high or critical findings. The jEAP Spring Boot parent 41.37.0 is already the latest release, so no
  dependency update was required
- Drop the SNYK-JS-BRACES-19963945 ignore from the Snyk policies: the UI scan no longer reports that
  finding
- Renew the ignore for the unfixed flat finding SNYK-JS-FLAT-22148819 until 2026-12-01: webpack-merge 6.0.1
  still requires flat ^5.0.2

## 2.2.12

### Changed

- Upgrade the jEAP Spring Boot parent from 41.36.0 to 41.37.0
- Re-run the Snyk Maven, Node and container scans: no open high or critical findings. The braces and flat
  ignores stay in place, both still match a finding and remain unfixed upstream

## 2.2.11

### Changed

- Re-verify the backend dependency tree, the UI dependencies and the container image with Snyk: no open high or
  critical findings. The jEAP Spring Boot parent 41.36.0 is already the latest release, so no dependency update
  was required
- Drop the now redundant `jsdom > undici` npm override: jsdom 30.1.3 requires undici `^8.12.1`, which already
  resolves to the fixed 8.12.4 recorded in the lock file
- Keep the braces and flat Snyk ignores: both still match a finding and remain unfixed upstream

## 2.2.10

### Fixed

- The success notice on a business partner's page no longer tells an organisation whose verification is about to expire, or is being re-verified, that it was successfully entered in the trust register; it is only shown while the verification is current. Its text now states the validity the system actually grants: three years instead of five, and the Italian version, which was in French, is now in Italian

## 2.2.9

### Fixed

- Fix route of overview button in trust onboarding if auto approval is disabled
- Add data-cy for tests on back to BP overview button

## 2.2.8

### Changed

- Upgrade the jEAP Spring Boot parent from 41.34.0 to 41.36.0
- Drop the Snyk ignores that no longer match any finding: the ubi9 base-image curl/libacl entries, plus vite,
  image-size, fasturi, undici, picomatch, uri-js and http-cache-semantics - the dependency upgrades and the
  `undici` override in the UI's package.json cover them now
- Override undici to 8.12.4 inside jsdom: jsdom 30.1.3 resolves undici 8.12.3, which is affected by the critical
  SNYK-JS-UNDICI-22291102 and the five high SNYK-JS-UNDICI findings
- Renew the flat ignore in both policy files for 14 days: webpack-merge still requires the unfixed flat 5.x

## 2.2.7

### Fixed

- Name the Core Business Service consistently in the health check log messages of the portal service; the final error log no longer claimed that the check was for the management business service, which pointed operators at the wrong service when the Core Business Service health check failed

## 2.2.6

### Fixed

- Override `undici` 7.30.2 inside `@angular/build`: it pins `undici` 7.30.1, which is affected by five high and critical advisories (SNYK-JS-UNDICI-22290988/-22291066/-22291102/-22291127/-22370261; CVE-2026-116592 is the critical one). The override is deliberately scoped to `@angular/build`: a global `undici` override clashes with `jsdom` 30, which requires `undici` 8
- Override `basic-ftp` 6.2.6 inside `get-uri`: `@openapitools/openapi-generator-cli` > `proxy-agent` > `pac-proxy-agent` > `get-uri` resolves `basic-ftp` 5.3.1 (SNYK-JS-BASICFTP-20419408, CVE-2026-102990), and `get-uri` 8.0.1 still declares `basic-ftp ^5.3.1`, so there is no upstream upgrade path. 6.2.6 additionally closes the path traversal in `downloadToDir` (GHSA-2w5v-vj22-jp27) and the other issues fixed in 6.2.2 to 6.2.6
- Refresh the expired `SNYK-JS-BRACES-19963945` ignore (CVE-2026-93687): `braces` 3.0.3 is the latest published release, so there is nothing to upgrade to, and the vulnerable paths only expand glob patterns taken from project configuration
- Refresh the 11 expired RHEL9 base-image ignores for `curl-minimal`/`libcurl-minimal` 7.76.1-40.el9_8.9 to 2027-02-09: no fix is available for them in `eclipse-temurin:25-jre-ubi9-minimal`

## 2.2.5

### Changed

- Upgrade the jEAP Spring Boot parent from 41.33.0 to 41.34.0
- Remove the obsolete `@angular-devkit/build-angular` npm override: the Angular build tooling still resolves to 21.2.29 without it

## 2.2.4

### Changed

- Upgrade the jEAP Spring Boot parent from 41.31.0 to 41.33.0

## 2.2.3

### Changed

- Upgrade the jEAP Spring Boot parent from 41.30.0 to 41.31.0

## 2.2.2

### Fixed

- Fix sonar finding Duplicate id "partnerType"

## 2.2.1

### Changed

- Upgrade the jEAP Spring Boot parent from 41.29.1 to 41.30.0

### Fixed

- Pin `@angular-devkit/build-angular` 21.2.29 with an npm override: it is only installed as a peer dependency of `@angular-builders/jest` and stayed on 21.2.25, which brought its own `undici` 7.29.1 and `vite` 7.3.6 (SNYK-JS-UNDICI-21181005/-21181009/-21181011/-21181013/-21181015/-21181017/-21181019/-21185768, SNYK-JS-VITE-21282024)
- Override `open` 11 inside `webpack-dev-server`: it still declared `open` 10, which is vulnerable (SNYK-JS-OPEN-22112123)
- Refresh the UI lock file so that `webpack-dev-server` > `express` 4 resolves `body-parser` 1.20.9 instead of 1.20.8 (SNYK-JS-BODYPARSER-21431495)
- Remove the obsolete `handlebars`, `basic-ftp` and `follow-redirects` overrides: the current dependency graph no longer resolves vulnerable versions of them
- Ignore SNYK-JS-FLAT-22148819 for 14 days: no fixed `flat` release exists for the `flat ^5.0.2` range required by `webpack-merge` 6.0.1

## 2.2.0

### Changed

- Remove the deprecated flat contact fields `contactEmailAddress` and `contactPhone` from `BusinessPartner`; contact data is now read only from the nested `contact` object

## 2.1.9

### Changed

- Upgrade the jEAP Spring Boot parent from 41.28.0 to 41.29.1 and remove the obsolete Jackson overrides: the parent now manages Jackson 2.22.4 / 3.2.4

### Fixed

- Fix the open high and critical findings in the UI development dependencies: upgrade the Angular build tooling to `@angular/build` / `@angular/cli` 21.2.29, `eslint` 10.14.0 and `prettier-eslint` 17, and pin `handlebars` 4.7.10, `webpack-dev-server` 5.2.7, `basic-ftp` 6.2.2 and `follow-redirects` 1.16.2 (SNYK-JS-HANDLEBARS-20557395, SNYK-JS-HANDLEBARS-20574183, SNYK-JS-WEBPACKDEVSERVER-21431002, SNYK-JS-BASICFTP-20419408, SNYK-JS-FOLLOWREDIRECTS-21762031, SNYK-JS-MINIMATCH-15309438/-15353387/-15353389)
- Ignore SNYK-JS-URIJS-19963963 and SNYK-JS-HTTPCACHESEMANTICS-19964064/-19964068 for 14 days: no fixed release exists (uri-js 4.4.1 is the latest; http-cache-semantics is only replaced by the Angular CLI 22 major upgrade)
- Declare `@eslint/js` 10.0.1 explicitly in the UI (eslint 10 no longer brings it) and attach the original error as `cause` in the i18n test, which the updated recommended rule set requires

## 2.1.8

### Added

- Add data-cy
- fix navigation issue

## 2.1.7

### Added

- The business partner profile shows a dialog if changes were not saved when leaving or changing the form.

## 2.1.6

### Changed

- Upgrade the jEAP Spring Boot parent from 41.23.0 to 41.28.0 and remove the obsolete Tomcat override: the parent now manages Tomcat 11.0.27

### Fixed

- Override Jackson to 2.22.4 / 3.2.4 to fix the critical deserialization findings SNYK-JAVA-COMFASTERXMLJACKSONCORE-21761837 and SNYK-JAVA-TOOLSJACKSONCORE-21761838
- Ignore Snyk high severity finding SNYK-JS-PICOMATCH-21248802 (ReDoS, CVE-2026-112366) for 14 days; no fixed picomatch release exists yet, the vulnerable code is still present in the latest 4.0.7

## 2.1.5

### Added

- The Business Partner detail page now displays an additional notification after a DID is initialized. This behavior is triggered by the notification query parameter in the link included in the success notification email.

## 2.1.4

### Changed

- `app-process-step` now takes the current step, the total number of steps and the title as inputs and always derives
  its accessible title as "Step {step} of {total}: {title}". The `titleAriaLabel` input is removed, all usages are
  adapted

### Fixed

- Override the embedded Tomcat to 11.0.27 to fix six Snyk findings on Tomcat 11.0.25 (four critical and two high, including CVE-2026-101356 and CVE-2026-101296); 11.0.26 was no longer sufficient; remove the obsolete npm overrides for basic-ftp, undici and vite, no findings remain for them

## 2.1.3

### Changed

- Upgrade the jEAP Spring Boot parent from 41.14.0 to 41.23.0
- Update `@openapitools/openapi-generator-cli` to 2.42.0 and `concurrently` to 10.0.6: the newer `concurrently` manages `shell-quote` 1.12.0, which fixes Snyk critical severity finding SNYK-JS-SHELLQUOTE-20250993 (command injection), previously remediated by the removed `shell-quote` override
- Remove the obsolete npm overrides for `shell-quote`, `piscina`, `qs`, `picomatch`, `launch-editor`, `jsdom`, `node-gyp`, `micromatch`, `anymatch` and `webpack-dev-server`: their Snyk findings are no longer reported after the dependency updates

## 2.1.2

### Changed

- protected verification overview renders now a `data-cy` attribute for each submission row. so it is easier to
  integrate in e2e test

## 2.1.1

### Fixed

- Update launch-editor to 2.14.2 and vite to 7.3.7 via npm overrides to fix the Snyk high severity findings
  SNYK-JS-LAUNCHEDITOR-21282025 and SNYK-JS-VITE-21282024 (arbitrary command injection). Both are build-time-only
  transitive dependencies pulled in by `@angular-devkit/build-angular` (via `webpack-dev-server` and `@angular/build`)
  and are not shipped to production

## 2.1.0

### Added

- implemented trust renewal flows. users can now renew and update their information as it is published to trust
  registry. UI now handles all types of submissions (REGISTRATION, RENEWAL, PROFILE_CHANGE_VOLUNTARY and
  PROFILE_CHANGE_MANDATORY).

## 2.0.12

### Fixed

- Ignore Snyk high severity finding SNYK-JS-PICOMATCH-21248802 (CVE-2026-112366, regular expression denial of service)
  in `swiyu-ecosystem-portal-ui/.snyk` until 2026-11-09. The 2.0.11 root override to picomatch 4.0.7 did not resolve it:
  there is no patched picomatch release (4.0.7 is the latest and is affected), and the `@angular-devkit/build-angular`
  22.x upgrade Snyk suggests pins picomatch 4.0.7 as well. picomatch is a build-time-only transitive dependency and is
  not shipped to production

## 2.0.11

### Fixed

- Override picomatch to 4.0.7 at the root to fix Snyk high severity finding SNYK-JS-PICOMATCH-21248802 (regular
  expression denial of service), pulled in transitively as 4.0.4 via `@angular-devkit/build-angular`, `@angular/build`
  and `@angular-devkit/core`. The picomatch 2.x consumers (`micromatch`, `anymatch`, `webpack-dev-server`) stay on the
  patched 2.3.2, so this avoids the `@angular-devkit/build-angular` 22.x upgrade Snyk suggests

## 2.0.10

### Fixed

- Override undici to a patched release per major (7.30.1 at the root, 8.12.2 under jsdom, 6.29.1 under node-gyp) to fix
  the Snyk critical and high severity findings SNYK-JS-UNDICI-21181005, -21181009, -21181011, -21181013, -21181015,
  -21181017, -21181019 and -21185768
- Override qs to 6.16.1 to fix Snyk high severity finding SNYK-JS-QS-20943482 (uncaught exception)

## 2.0.9

### Fixed

- Override Tomcat to 11.0.26 to fix Snyk critical severity finding SNYK-JAVA-ORGAPACHETOMCATEMBED-20552494
  (authentication bypass by alternate name)

## 2.0.8

### Changed

- Frontend dependency updates

## 2.0.7

### Changed

- Frontend dependency updates

## 2.0.6

### Added

- add GitHub action for SBOM generation

### Fixed

- Resolve Snyk findings: update jeap-spring-boot-parent to 41.14.0 (brings Jackson 2.22.3 and 3.2.3), update Angular
  framework packages to 21.2.25 and force shell-quote 1.11.0 via npm override

## 2.0.5

### Changed

- Adopt CBS contract for localized organization names: entityName instead of deprecated name, correspondence language
  only on contactPerson
- Validate localized maps with `@ValidLocalizedMap` and take their locale keys from the localized map contract instead
  of the correspondence language enum

## 2.0.4

### Changed

- Trust onboarding wizard steps, fields and static notifications are now driven by a per-flow configuration so that
  registration, profile change and renewal can share the same components. The registration flow is configured to behave
  exactly as before.

## 2.0.3

### Fixed

- Remove trustVerificationStatus as sortable column in business partner list view

## 2.0.2

### Added

- fix SonarQube issue

## 2.0.1

### Added

- Added snyk ignore for CVE-2026-93687

## 2.0.0

### Changed

- Contract onboarding v1

## 1.22.5

### Changed

- Update contact email

## 1.22.4

### Changed

- Update @angular/build from 21.2.23 to 21.2.24
- Update @angular/cli from 21.2.23 to 21.2.24
- Update @angular/common from 21.2.22 to 21.2.23
- Update @angular/compiler from 21.2.22 to 21.2.23
- Update @angular/compiler-cli from 21.2.22 to 21.2.23
- Update @angular/core from 21.2.22 to 21.2.23
- Update @angular/forms from 21.2.22 to 21.2.23
- Update @angular/platform-browser from 21.2.22 to 21.2.23
- Update @angular/router from 21.2.22 to 21.2.23
- Update @schematics/angular from 21.2.23 to 21.2.24
- Use the typescript-eslint meta package instead of the individual eslint-plugin
- Update zone.js from 0.15.1 to 0.16.3
- Update ch.admin.bit.jeap:jeap-spring-boot-parent from 40.10.0 to 40.13.0
- Update com.diffplug.spotless:spotless-maven-plugin from 3.8.0 to 3.10.2
- Update com.tngtech.archunit:archunit-junit5 from 1.4.2 to 1.5.0
- Update org.codehaus.mojo:build-helper-maven-plugin from 3.6.1 to 3.6.2
- Update org.openapitools:jackson-databind-nullable from 0.2.10 to 0.2.11
- Update org.openapitools:openapi-generator-maven-plugin from 7.23.0 to 7.25.0

## 1.22.3

### Changed

- - Resolve Snyk npm findings: override `fast-uri` to 3.1.7 and `undici@^8` to 8.10.2, and ignore `undici@7.29.0` (via
    `@angular/build`) until the Angular 22 upgrade

## 1.22.2

### Changed

- Update jeap-spring-boot-parent -> 40.10.0
- Update frontend dependencies

## 1.22.1

### Changed

- Remove security exceptions for frontend api client generation

## 1.22.0

### Changed

- Add inline edit option to change irrelevant data
- Add inline edit option for change relevant date for untrusted business partners
- Add entrypoint for relevant information change

## 1.21.24

### Added

- Request additional information flow

## 1.21.23

### Changed

- Updated jeap-spring-boot-parent -> 40.4.0
- Remove CVE overrides

## 1.21.22

### Changed

- Send trust onboarding correspondence language as part of `contactPerson.correspondingLanguage`
- Aligned the base onboarding profile creation with the trust onboarding contract: the contact section now captures
  first name, last name and a mandatory correspondence language, and the address is sent as a nested object

## 1.21.21

### Fixed

- Move async navigation in ProtectedVerificationStepConfirmationComponent out of the constructor into ngOnInit to
  satisfy the quality gate

## 1.21.20

### Added

- Add protected verification submissions for AHV request

## 1.21.19

### Fixed

- Fix mapping for submitted submission after passing the profile change flow

## 1.21.18

### Fixed

- Align different states of "Profile verifizieren" tile

## 1.21.17

### Fixed

- Improve trust onboarding wizard route validation to prevent bypassing required steps

## 1.21.16

### Fixed

- Replace generic `throws Exception` in `WebSecurityConfig` with a specific `SecurityFilterChainConfigurationException`
- Avoid `NullPointerException` in `DefaultExceptionHandler` when no tracing span is active

## 1.21.15

### Fixed

- Retry core business service health check to tolerate rolling deployments

## 1.21.14

### Changed

- Migrate to Spring Boot 4 / Spring Framework 7 (jeap-spring-boot-parent 36.1.1)
- Adopt Jackson 3's strict `FAIL_ON_NULL_FOR_PRIMITIVES` default (no request DTOs use primitive fields)

### Fixed

- Add `spring-boot-security-test` dependency so `@WithJeapAuthenticationToken` works again with MockMvc-based
  integration tests

## 1.21.13

### Fixed

- fixed wrongfully showing pop success message in partner details when partner has no DIDs uploaded

## 1.21.12

### Fixed

- Add CVE overrides

## 1.21.11

### Changed

- Adapted the base onboarding product and env selection to reflect new issuer / verifier contstraints

## 1.21.10

### Fixed

- Use correct onboarding / cookbook documentation link
- Set npm project version in setVersion.sh script

## 1.21.9

### Changed

- Add validations on trust onboarding which types of BPs are allowed to onboard

## 1.21.8

### Changed

- Update maven from 3.9.12 to 3.9.16
- Update org.openapitools:openapi-generator-maven-plugin from 7.20.0 to 7.23.0
- Update org.apache.maven.plugins:maven-surefire-plugin from 3.5.5 to 3.5.6
- Update org.openapitools:jackson-databind-nullable from 0.2.9 to 0.2.10
- Update ch.qos.logback:logback-core from 1.5.36 to 1.5.38
- Update org.apache.commons:commons-lang3 from 3.18.0 to 3.20.0
- Update com.diffplug.spotless:spotless-maven-plugin from 3.2.1 to 3.8.0
- Update com.tngtech.archunit:archunit-junit5 from 1.4.1 to 1.4.2

## 1.21.7

### Changed

- Upgrade to Angular 21 and Oblique 15

## 1.21.6

### Changed

- Update README.md file

## 1.21.5

### Changed

- swagger ui is now disabled by default

## 1.21.4

### Fixed

- Bump angular build version to 20.3.31 to fix CRITICAL vulnerability

## 1.21.3

### Fixed

- Override ch.qos.logback:logback-core to 1.5.36 to fix HIGH vulnerability (CVE-2026-13006)

## 1.21.2

### Changed

- update information text for additional document uploade (gov)

## 1.21.1

### Fixed

- Force shell-quote version 1.9.0 to fix HIGH vulnerability

## 1.21.0

### Added

- Definition of entity name in multiple languages

## 1.20.3

### Fixed

- fix all CRITICAL and HIGH findings

## 1.20.2

### Fixed

- Fixed technical proof step texts

## 1.20.1

### Changed

- enable additional Documents upload for governmental

## 1.20.0

### Added

- Add status information for submissions in `INFORMATION_REQUESTED` state, informing users about the time limit to
  resubmit their data

## 1.19.0

### Added

- Trust onboarding documents step (formal proof): additional documents upload section shown only for BUSINESS partners
  that are not registered in the commercial register (no UID). Allows multiple PDF files up to 10 MB each and requires
  at least one document.
- Backend endpoint `POST /api/v1/trust-onboarding-submission/{id}/documents/other` to upload documents of type
  `TRUST_ONBOARDING_OTHER`. The endpoint now rejects (HTTP 400) uploads unless the submission's business partner is of
  type `BUSINESS` and is not registered in the commercial register, enforcing the same restriction as the frontend.
- Unguarded `/test/documents-step` route that renders the documents step with mocked services and test data for isolated
  testing.

## 1.18.4

### Added

- Add test for visual translation key toggle

## 1.18.3

### Added

- Add toggle (Ctr+shift+k) to display translation keys instead of value to enable designer to compare text keys with
  actual values

## 1.18.2

### Fixed

- Fixed small quality gate issue related to DefaultExceptionHandlerTest.java

## 1.18.1

### Fixed

- Log ClientAbortException at DEBUG level instead of ERROR

## 1.18.0

### Changed

- Add validation of declaration of intent to formal proof step of trust onboarding

## 1.17.1

### Changed

- Change email templates to correct text including the handover url.

## 1.17.0

### Added

- Add download of filled doi documents instead of having static mock file

## 1.16.0

### Added

- Added delete button for uploaded declaration of intent documents in the "Formellen Nachweis erbringen" step of the
  trust onboarding wizard, allowing users to remove a document before submitting.

## 1.15.0

### Added

- Copy data of base onboarding on initial trust onboarding submission

## 1.14.3

### Fixed

- Fixed start verification button not showing up when last submission was rejected.

## 1.14.2

### Fixed

- Fix stepper checkmarks not showing for all completed steps in both the base and trust onboarding wizards

## 1.14.1

### Fixed

- Adapt image and dependencies to fix several CVEs including CVE-2025-48924

## 1.14.0

### Fixed

- Fix validation in base onboadring process

## 1.13.3

### Fixed

- Fix sonar issues

## 1.13.2

### Fixed

- Fix validation in trust onboarding process and added properties to dto which have been forgotten to be mapped

## 1.13.1

### Added

- Extracted business partner detail action cards into a dedicated `BusinessPartnerDetailActionsComponent` with
  conditional actions: create identifier, sensitive data access, enter identifiers, supplement request, renew
  verification, verify profile, and partner profile.
- All action visibility logic is driven by computed signals based on `BusinessPartner` trust status,
  `IdentifierResponse` list, and remaining DID slots.

## 1.13.0

### Added

- Add signing rule and signatory definition to the trust onboarding submission.

## 1.12.37

### Changed

- "Continue later" in both onboarding wizards now persists progress to the backend when the form is valid, and warns
  about data loss via the unsaved-changes dialog when invalid.

### Fixed

- Make partner name error span the full grid width on the trust onboarding organisation details step.

## 1.12.36

### Fixed

- Handover details are only shown if proof of possession not provided yet
- Fix CVE-2026-32635 by upgrading to latest lts version of angular 20.3.20

### Changed

- Add listing of self-service portal apis in base onboarding
- Update identifier registry endpoint with didlog endpoint

## 1.12.35

### Changed

- Add the option to suppress api errors based on status codes.
- Use this functionality in the fetching of the latest trust onboarding submission.

## 1.12.34

### Fixed

- correctly redirect user after login flow

## 1.12.33

### Changed

- upgraded to core business api 3.23.1

## 1.12.32

### Added

- Added css / scss linting and formatting

## 1.12.31

### Fixed

- Add text for missing tooltips

## 1.12.30

### Fixed

- Remove `::ng-deep` usages: move `app-process-step` card styles into the component's own stylesheet using `:host`, and
  move Angular Material `mat-form-field` overrides in `did-details` to scoped global styles

## 1.12.29

### Fixed

- Fix usage of promise due to sonar finding

## 1.12.28

### Changed

- Updated setVersions script to ensure -SNAPSHOT suffix and CHANGELOG entry
- Added .git-hooks/pre-commit to block commits without entries in CHANGELOG.md

## 1.12.27

### Changed

- Improve accessibility of onboarding steppers: stepper headers are now hidden from screen readers and the tab order;
  step H1 headings include step position as aria-label; checkbox errors are linked via aria-invalid and aria-describedby

### Fixed

- Add missing tooltips and fix general ui issues
- Add base image to 25.0.3_9.1777631459-jdk-ubi9-minimal due to CVE-2026-4878

## 1.12.26

### Fixed

- fixed broken texts for partner limit alert

## 1.12.25

### Changed

- Update cookbook chapter links

## 1.12.24

### Changed

- Cleanup links, mailto links

## 1.12.23

### Changed

- added translated page title
- added missing alt-texts
- general AX improvements

## 1.12.22

### Fixed

- Resolved 26 npm vulnerabilities through dependency updates, including critical vulnerabilities in basic-ftp and
  handlebars
- Updated @openapitools/openapi-generator-cli from 2.18.4 to 2.31.1 to eliminate vulnerabilities in transitive
  dependencies
- CVE-2026-27699, CVE-2026-25639, CVE-2026-4800

## 1.12.21

### Fixed

- Exclude business partner role required to access API self-service-portal apimgmt%selfservice from token by using
  custom converter. Change was introduced by jeap with jeap-spring-boot-starters version 21.0.0.
  See https://bitbucket.bit.admin.ch/projects/JEAP/repos/jeap-spring-boot-starters/browse/CHANGELOG.md

## 1.12.20

### Changed

- Set links for new cookbook and update other external links

## 1.12.19

### Fixed

- Updated jeap-spring-boot-parent to 33.2.0 to resolve tomcat CVEs

## 1.12.18

### Changed

- version bump of basic-ftp to 5.2.0 to fix CVE-2026-27699

## 1.12.17

### Changed

- In the onboarding on DEV, use the additionalState for the redirect URL
- In the onboarding on DEV, display all businesspartner roles for the user.

## 1.12.16

### Changed

- Map core business service errors to dedicated business error codes and expose them consistently in API responses.
- Update Core Business Service API version to 3.22.6
- Handle backend business error codes in the UI error interceptor.

## 1.12.15

### Fixed

- Added pagination for dids

## 1.12.14

### Changed

- Set the `X-Frame-Options` to `SAMEORIGIN` for the silent-refresh.

## 1.12.13

### Changed

- Correct silent refresh for Keycloak Oauth Server
- Redirect to the correct page after reauthentication with the mock server and display the business partner information
  in a HTML dialog.

## 1.12.12

### Changed

- Product selection is now two-fold: environment is selected first, then products appear below after clicking continue
- No environment is pre-selected; selecting a different environment redirects to that environment's URL with the
  selection preserved
- Primary (production) environment card can be disabled via `primaryEnvironmentEnabled` functionality config flag

## 1.12.11

### Changed

- use url matching to determine which environment we are on

## 1.12.10

### Changed

- Reverted latest token handling change due to issue on local and dev environment

## 1.12.9

### Added

- preview product selection card

## 1.12.8

### Fixed

- Fixed token handling after creating new business partner

## 1.12.7

- Remove business partner trust chip on did detail page

## 1.12.6

- Added preview texts for partner creation

## 1.12.5

### Added

- Added Explainer Screen for adding additional DIDs

## 1.12.4

### Changed

- Make sure the pagination is displayed when there are more than 10 business partners.

## 1.12.3

### Fixed

- Update jeap-spring-boot-parent to 31.4.0 to resolve CVE CVE-2026-22732

## 1.12.2

### Changed

- allow configuration for disabling business partner types

## 1.12.1

### Changed

- Fixed start trust onboarding button not working.

## 1.12.0

### Changed

- Remove UI payment specific information when `payment-enabled` functionality is false.

## 1.11.7

### Changed

- Made base and trust onboarding wizard steppers stateful and linkable

## 1.11.6

### Changed

- Use correct introspection `client-id` for token introspection.

## 1.11.5

### Changed

- Fix broken dynamic links caused by wrong ICU MessageFormat syntax in translation strings

## 1.11.4

### Changed

- Change root url for service navigation on DEV

## 1.11.3

### Changed

- Use lightweight token mode to inspect pruned tokens therefore removing a technical limitation on roles per user.

## 1.11.2

### Fix

- Make linter work again and fix some linting issues

## 1.11.1

### Changed

- Increase parent jeap-spring-boot-parent to 30.19.0 to fix CVE GHSA-72hv-8253-57qq

## 1.11.0

### Changed

- Adapt base and onboarding flows with specific behaviour when automatic trust onboarding approval is enabled on
  swiyu-trust-management-scs site

## 1.10.3

### Fixed

- Shows configured identifier registry api url instead of hardcoded one

## 1.10.2

### Changed

- Fixes card overlap in case of small screen in did details screen

## 1.10.1

### Changed

- Refactored title translation of detail-section component

## 1.10.0

### Changed

- Updated java version from 21 to 25 and jeap parent from 30.10.0 to 30.15.0

## 1.9.23

### Changed

- updated trust onboarding flor for GOV partners

## 1.9.22

### Fixed

- Latest TrustOnboardingSubmission endpoint is now Business Partner aware

## 1.9.21

### Fixed

- Fixes slash duplication on identifier registry DID url

## 1.9.20

### Changed

- updated the gov onboarding flow process

## 1.9.19

### Changed

- updated jeap-spring-boot-parent to 30.10.0
- enabled support for detailed health metrics

## 1.9.18

### Fixed

- Fixed alert full row display in business partner detail view

## 1.9.17

### Fixed

- Rename uid field to uppercase UID so that it is saved by core service

## 1.9.16

### Fixed

- Handle case if no latest trust onboarding present yet
- Fix identifier api url path

## 1.9.15

### Fixed

- routing to new business partners ui is now also feature toggled

## 1.9.14

### Added

- Added data-cy attributes

## 1.9.13

### Fixed

- removed wrong unknown/start routing

## 1.9.12

### Fixed

- Refactored did-details component to use detail-section component, fixed some issues, extended detail-section with
  external links

## 1.9.11

### Fixed

- Fix starting trust onboarding not working due to missing partner ID

## 1.9.10

### Changed

- Fixed truncated text display in business partner detail view

## 1.9.9

### Changed

- Changed data-cy attributes in some fields

## 1.9.8

### Added

- Add DID-setup page

## 1.9.7

### Added

- Add radio-card component based on general design

## 1.9.6

### Added

- Add development handover step to base onboarding flow

## 1.9.5

### Fixed

- Fixed client id for oauth2 configuration

## 1.9.4

### Fixed

- English is now selectable as UI language

## 1.9.3

### Fixed

- default resource id is now bj-swiyu-ecosystem as configured in mock and real oauth server

## 1.9.2

### Fixed

- Register onboarding step translation keys in translateSetup to preserve them during i18n cleanup

## 1.9.1

### Added

- Partner profile detail page

## 1.9.0

### Added

- Partner registration view and welcome redirect component, which directs user to partner registration if no
  business partner is associated with the user.

## 1.8.2

### Added

- added data-cy attribute for onboarding fields

## 1.8.1

### Changed

- Cleanup app routes

## 1.8.0

### Added

- integrate service navigation into eportal

### Changed

- Make translations mandatory in build process

## 1.7.2

### Changed

- fixed loading of user profile

## 1.7.1

### Changed

- adapt feature toggle to allow old and new onboarding
- Cleanup routing logic

## 1.7.0

### Added

- Add business partner detail view

## 1.6.0

### Added

- UserProfile is now loaded after login via /api/user-profile. The UserProfile contains the information whether
  the user is within the governmental allowlist or not.

## 1.5.1

### Changed

- REST Endpoints are now secured by checking against the following roles:
  - ti*@trustonboardingsubmission*@read
  - ti*@trustonboardingsubmission*@write
  - ti*@identifier*#read
  - ti*@identifier*#write
  - ti*@businesspartner*#read
  - ti*@businesspartner*#write

## 1.5.0

### Changed

- Add partner profile creation

## 1.4.7

### Changed

- Internal UI refactoring around sw-page-container class

## 1.4.6

### Added

- Added static payment success screen

## 1.4.5

### Added

- Added data-cy to buttons

## 1.4.4

### Changed

- Fixed navigation on environment selection

## 1.4.3

### Changed

- PAMS_APP_ID is now a required env variable. The hardcoded PAMS-ID 301344 is removed.

## 1.4.2

### Changed

- Fix some sonar findings

## 1.4.1

### Changed

- Update ch.admin.bit.jeap:jeap-spring-boot-parent from 28.3.0 to 30.2.0

## 1.4.0

### Added

- Implement business partner admin overview page / switch to table concept

## 1.3.5

### Added

- Did Detail page

## 1.3.4

- fix onboarding stepper not advancing after successful submission

## 1.3.3

### Added

- add success badge when all proofs of possessions for an onboarding submission are valid.

## 1.3.2

### Changed

- fixed routing in trust onboarding introduction

## 1.3.1

### Changed

- change frontend validation of technical step to backend validation

## 1.3.0

### Added

- environment and product selection in base onboarding

## 1.2.38

### Changed

- only load trust onboarding submissions if user already has registered an organisation

## 1.2.37

### Added

- Base onboarding Skeleton

## 1.2.36

### Changed

- fixed step validation in trust onboarding flow

## 1.2.35

### Added

- Add technical verification step UI

## 1.2.34

### Added

- add data-cy attributes

## 1.2.33

### Changed

- Ignoring sonar issue for the moment which will be solved in upcoming story EID-5292

## 1.2.32

### Changed

- Update core internal api definition to provide business partner type for later promotion in base onboarding flow

## 1.2.31

### Changed

- Update org.openapitools:jackson-databind-nullable from 0.2.7 to 0.2.8
- Update org.openrewrite.maven:rewrite-maven-plugin from 6.19.0 to 6.23.0
- Update com.diffplug.spotless:spotless-maven-plugin from 2.46.1 to 3.1.0
- Update ch.admin.bit.jeap:jeap-spring-boot-parent from 27.3.0 to 28.3.0

## 1.2.30

### Added

- Add technical verification step UI

## 1.2.29

### Added

- add data-cy attributes

## 1.2.28

### Changed

- Service now uses input stream directly in trust onboarding document upload

## 1.2.27

### Added

- add letter of intent onboarding step including file upload

## 1.2.26

### Added

- add data-cy attributes

## 1.2.25

### Changed

- Upgraded to Oblique 14 and Angular 20

## 1.2.24

### Changed

- updated to latest core business api spec where Page is replaced by PagedModel

## 1.2.23

### Changed

- Use internal identifier endpoint instead of b2b one which caused 403 error before

### Changed

- Update Trust onboarding status chip

## 1.2.22

### Changed

- Update local setup to fix port clashes

## 1.2.21

### Changed

- Update maven from 3.9.10 to 3.9.11
- Update org.openapitools:openapi-generator-maven-plugin from 7.14.0 to 7.15.0
- Update org.apache.maven.plugins:maven-surefire-plugin from 3.5.2 to 3.5.4
- Update org.openapitools:jackson-databind-nullable from 0.2.6 to 0.2.7
- Update com.rudikershaw.gitbuildhook:git-build-hook-maven-plugin from 3.5.0 to 3.6.0
- Update org.openrewrite.maven:rewrite-maven-plugin from 6.12.1 to 6.19.0
- Update com.diffplug.spotless:spotless-maven-plugin from 2.45.0 to 2.46.1
- Update ch.admin.bit.jeap:jeap-spring-boot-parent from 27.1.1 to 27.2.0

## 1.2.20

### Changed

- feature toggle EIDARTFE_1122 can now be toggled via env variable FEATURES_EIDARTFE_1122

## 1.2.19

### Changed

- updated jeap-spring-boot-parent to 27.3.0

## 1.2.18

### Changed

- improved test coverage and solved sonar findings

## 1.2.17

### Added

- add MVP for new trust onboarding flow. Enabled by feature flag: EIDARTFE_1122

## 1.2.16

### Changed

- updated to latest jeap (which fixes CVE-2025-48989)

## 1.2.15

### Changed

- font is now loaded and does not result in 401 anymore

## 1.2.14

### Changed

- do not use enforced path segments for resources

## 1.2.13

### Changed

- Update maven from 3.9.9 to 3.9.10
- Update org.codehaus.mojo:build-helper-maven-plugin from 3.6.0 to 3.6.1
- Update org.openapitools:openapi-generator-maven-plugin from 7.13.0 to 7.14.0
- Update org.springframework.security:spring-security-crypto from 6.5.0 to 6.5.1
- Update org.openrewrite.maven:rewrite-maven-plugin from 6.9.0 to 6.12.1
- Update com.diffplug.spotless:spotless-maven-plugin from 2.44.4 to 2.45.0
- Update ch.admin.bit.jeap:jeap-spring-boot-parent from 26.50.1 to 26.68.0

## 1.2.12

### Other

- Update Interface Summaries

### Added

- new data-cy html attribute to locate the organization table for the front-end tests

## 1.2.11

### Changed

- Downgrade maven-surefire-plugin due to archunit incompatibility

## 1.2.10

### Changed

- Update maven from 3.9.7 to 3.9.9
- Update org.springframework.security:spring-security-crypto from 6.4.4 to 6.5.0
- Update org.openapitools:openapi-generator-maven-plugin from 7.7.0 to 7.13.0
- Update org.openrewrite.maven:rewrite-maven-plugin from 5.4.2 to 6.9.0
- Update com.tngtech.archunit:archunit-junit5 from 1.3.0 to 1.4.1
- Update ch.admin.bit.jeap:jeap-spring-boot-parent from 26.41.0 to 26.50.1

## 1.2.9

### Other

- Added spotless plugin

## 1.2.8

### Changed

- Set ui language based on url param so that eportal language is used when user navigates to the swiyu portal

## 1.2.7

### Changed

- Update openapi-generator-cli version to fix CVE-2025-27152

## 1.2.6

### Changed

- Adapt mail validation to use angular default Validators.email

## 1.2.5

### Changed

- Adapt mail template. Use "gemäss" instead of "gem" language

## 1.2.4

### Changed

- Adapt mail template. Use "preferred" instead of "default" language

### Added

- healthcheck of core business service as part of own health status

## 1.2.3

### Changed

- Internal UI improvements

## 1.2.2

### Changed

- Adapt onboarding mail template. Add missing language fr and add sample for did format

## 1.2.1

### Changed

- Display general error from backend as well which weren't sent over the excetiotn handler

## 1.2.0

### Added

- Now supports update of organisation name property.

## 1.1.10

### Changed

- Update jeap spring boot parent to latest version and exclude spring-security-crypto due to CVE-2025-22228

## 1.1.9

### Changed

- Renamed variable from STAGE to BANNER, because the sole usage is the oblique banner value. BANNER env variable is
  optional

## 1.1.8

### Changed

- Upgrade to Spring Boot Parent 26.38.0 to resolve CVE-2025-24813

## 1.1.7

### Changed

- Remove contact section from header widget because we don't wish to be contacted

## 1.1.6

### Changed

- Update translation in help section in header widget

## 1.1.5

### Changed

- Update mail validation to conform with html5 email validation

## 1.1.4

### Changed

- Updated different translations concerning legal texts/links

## 1.1.3

### Changed

- Updated different translations / overall naming and disable token refresh for local development because it is not
  supported by mockserver

## 1.1.2

### Fixed

- /actuator/prometheus is not any longer invoking health indicators

## 1.1.1

### Fixed

- Set connection timeout, read timeout and max redirects for rest client.

## 1.1.0

### Added

- Extending prometheus export with metrics for build

## 1.0.0

- Initial Release
