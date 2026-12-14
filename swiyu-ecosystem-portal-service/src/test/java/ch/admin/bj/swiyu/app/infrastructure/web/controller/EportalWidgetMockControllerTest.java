package ch.admin.bj.swiyu.app.infrastructure.web.controller;

import static org.assertj.core.api.Assertions.assertThat;

import ch.admin.bj.swiyu.app.infrastructure.web.config.FrontendProperties;
import java.util.Map;
import org.junit.jupiter.api.Test;

class EportalWidgetMockControllerTest {

    private final FrontendProperties properties = new FrontendProperties(
        "Local",
        "https://example.ch",
        "https://example.ch/trust",
        "https://example.ch/identifier",
        "https://example.ch/status",
        "https://example.ch/auth",
        "https://example.ch/identifier-registry",
        "Local",
        "#005b5b",
        "https://eportal-local.example.ch",
        false,
        50,
        new FrontendProperties.AuthProperties(
            "https://issuer.example.ch/realms/test",
            "bj-swiyu-ecosystem",
            "openid profile email",
            "code",
            false
        ),
        new FrontendProperties.EportalProperties(
            "301346",
            "ecosystem@example.ch",
            FrontendProperties.PamsEnvironment.REF,
            true
        ),
        new FrontendProperties.EnvironmentsProperties("localhost:4501", "")
    );

    private final EportalWidgetMockController controller = new EportalWidgetMockController(properties);

    @Test
    void config_exposesFrontendUrlsOnly() {
        Map<String, Object> response = controller.config();
        @SuppressWarnings("unchecked")
        Map<String, Object> data = (Map<String, Object>) response.get("data");

        @SuppressWarnings("unchecked")
        Map<String, Object> login = (Map<String, Object>) data.get("login");
        assertThat(login.get("url")).isEqualTo("http://localhost:4501/ui");

        @SuppressWarnings("unchecked")
        Map<String, Object> logout = (Map<String, Object>) data.get("logout");
        // never navigated to: the frontend performs the OIDC logout itself when the mock is active
        assertThat(logout.get("url")).isEqualTo("http://localhost:4501/ui");

        assertThat(data).containsKeys("inboxMail", "allServices", "pollingInterval", "pollingNotificationsInterval");
    }

    @Test
    void config_usesHttpsForNonLocalFrontendHosts() {
        var controller = new EportalWidgetMockController(
            new FrontendProperties(
                properties.banner(),
                properties.portalUrl(),
                properties.trustApiUrl(),
                properties.identifierRegistryApiUrl(),
                properties.statusRegistryApiUrl(),
                properties.apiGatewayAuthUrl(),
                properties.identifierRegistryUrl(),
                properties.productLabel(),
                properties.productLabelColor(),
                properties.eportalUrl(),
                properties.tokenRefreshEnabled(),
                properties.maxBusinessPartnerPerCustomer(),
                properties.auth(),
                properties.eportal(),
                new FrontendProperties.EnvironmentsProperties("portal.example.ch", "")
            )
        );

        @SuppressWarnings("unchecked")
        Map<String, Object> data = (Map<String, Object>) controller.config().get("data");

        @SuppressWarnings("unchecked")
        Map<String, Object> login = (Map<String, Object>) data.get("login");
        assertThat(login.get("url")).isEqualTo("https://portal.example.ch/ui");
    }

    @Test
    void state_reportsLoggedInUser() {
        Map<String, Object> response = controller.state();
        @SuppressWarnings("unchecked")
        Map<String, Object> data = (Map<String, Object>) response.get("data");

        assertThat(data.get("loginState")).asString().contains("OK");
        @SuppressWarnings("unchecked")
        Map<String, Object> profile = (Map<String, Object>) data.get("profile");
        assertThat(profile.get("fullname")).asString().isNotEmpty();
        assertThat(data.get("favoriteApps")).asList().isEmpty();
        assertThat(data.get("lastUsedApps")).asList().isEmpty();
    }

    @Test
    void notificationsCount_isZero() {
        assertThat(controller.notificationsCount()).containsEntry("data", 0);
    }
}
