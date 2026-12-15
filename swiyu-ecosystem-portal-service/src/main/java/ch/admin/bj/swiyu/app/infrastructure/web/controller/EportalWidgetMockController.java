package ch.admin.bj.swiyu.app.infrastructure.web.controller;

import ch.admin.bj.swiyu.app.infrastructure.web.config.FrontendProperties;
import io.swagger.v3.oas.annotations.Hidden;
import jakarta.annotation.PostConstruct;
import java.net.URI;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Mock of the PAMS ePortal service-navigation widget API, so the header widget works on a local
 * setup without a real PAMS (the local profile connects to the OAuth mock server, which does not
 * implement the widget API).
 *
 * <p>Only active when {@code app.frontend.eportal.mock-widget} is enabled (default: false).
 * Never expose this in deployed environments unless the mock is explicitly wanted: it returns a
 * static, always-logged-in state.
 */
@RestController
@RequiredArgsConstructor
@ConditionalOnBooleanProperty("app.frontend.eportal.mock-widget")
// infrastructure for local/DEV only, not part of the public API contract
@Hidden
@Slf4j
class EportalWidgetMockController {

    private static final String FRONTEND_PATH = "/ui";

    private final FrontendProperties frontendProperties;

    @PostConstruct
    void warnAboutEnabledMock() {
        requireAbsoluteHttpUrl(frontendProperties.environments().primaryBaseUrl());
        log.warn(
            "The ePortal service-navigation widget API is mocked (app.frontend.eportal.mock-widget=true): " +
            "every user is reported as logged in. This must only be enabled for local development or demo environments."
        );
    }

    @GetMapping("/api/v2/widget/config")
    public Map<String, Object> config() {
        var frontendUrl = frontendUrl();
        return Map.of(
            "data",
            Map.of(
                "login",
                Map.of(
                    // never used in practice: with loginState OK the logout button is rendered, not the login link
                    "url",
                    frontendUrl,
                    "params",
                    "?lang=<yourLanguageID>&returnUrl=<yourReturnURL>"
                ),
                "logout",
                // never navigated to: when the mock is active, the frontend performs the OIDC logout itself
                Map.of("url", frontendUrl),
                "inboxMail",
                Map.of("url", frontendUrl),
                "allServices",
                Map.of("url", frontendUrl),
                "pollingInterval",
                300,
                "pollingNotificationsInterval",
                300
            )
        );
    }

    @GetMapping("/api/widget/state")
    public Map<String, Object> state() {
        return Map.of(
            "data",
            Map.of(
                "loginState",
                // any value containing "OK" renders the service navigation as logged in
                "OK_FULL",
                "profile",
                Map.of("fullname", "Local Developer"),
                "lastUsedApps",
                List.of(),
                "favoriteApps",
                List.of()
            )
        );
    }

    @GetMapping("/api/widget/notifications/count")
    public Map<String, Object> notificationsCount() {
        return Map.of("data", 0);
    }

    /**
     * The frontend URL is the public address of the frontend (app.frontend.environments.primary-base-url, e.g.
     * {@code http://localhost:4501} in the local profile) resolved with the UI path.
     */
    private String frontendUrl() {
        var base = frontendProperties.environments().primaryBaseUrl().trim();
        return URI.create(base).resolve(FRONTEND_PATH).toString();
    }

    /**
     * The mock only makes sense with a base URL a browser can open. Deriving the widget links from a scheme-less
     * value would parse it as an opaque URI and silently produce a relative URL, so fail at startup instead.
     */
    private void requireAbsoluteHttpUrl(String value) {
        var uri = URI.create(value.trim());
        if (!"http".equals(uri.getScheme()) && !"https".equals(uri.getScheme())) {
            var message =
                "app.frontend.environments.primary-base-url must be an absolute http(s) URL while the " +
                "widget mock is enabled (for example http://localhost:4501), but was: " +
                value;
            throw new IllegalStateException(message);
        }
    }
}
