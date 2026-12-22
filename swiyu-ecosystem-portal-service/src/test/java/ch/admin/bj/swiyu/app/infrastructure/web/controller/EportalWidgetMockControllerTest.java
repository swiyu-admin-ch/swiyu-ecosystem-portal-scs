package ch.admin.bj.swiyu.app.infrastructure.web.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import ch.admin.bj.swiyu.app.infrastructure.web.config.FrontendProperties;
import java.util.Map;
import org.assertj.core.api.InstanceOfAssertFactories;
import org.junit.jupiter.api.Test;

class EportalWidgetMockControllerTest {

    private static final String LOCAL_FRONTEND_URL = "http://localhost:4501/ui";

    private final EportalWidgetMockController controller = new EportalWidgetMockController(
        propertiesWithBaseUrl("http://localhost:4501")
    );

    @Test
    void config_exposesFrontendUrlsOnly() {
        Map<String, Object> data = dataOf(controller);

        assertThat(mapOf(data, "login")).containsEntry("url", LOCAL_FRONTEND_URL);
        // never navigated to: the frontend performs the OIDC logout itself when the mock is active
        assertThat(mapOf(data, "logout")).containsEntry("url", LOCAL_FRONTEND_URL);
        assertThat(data).containsKeys("inboxMail", "allServices", "pollingInterval", "pollingNotificationsInterval");
    }

    @Test
    void config_appendsFrontendPathToBaseUrl() {
        var controllerWithPublicBaseUrl = new EportalWidgetMockController(
            propertiesWithBaseUrl("https://portal.example.ch/")
        );

        Map<String, Object> data = dataOf(controllerWithPublicBaseUrl);

        assertThat(mapOf(data, "login")).containsEntry("url", "https://portal.example.ch/ui");
    }

    @Test
    void warnAboutEnabledMock_rejectsBaseUrlThatIsNotAnAbsoluteHttpUrl() {
        var controllerWithoutScheme = new EportalWidgetMockController(propertiesWithBaseUrl("localhost:4501"));

        assertThatIllegalStateException()
            .isThrownBy(controllerWithoutScheme::warnAboutEnabledMock)
            .withMessageContaining("app.frontend.environments.primary-base-url");
    }

    @Test
    void state_reportsLoggedInUser() {
        Map<String, Object> data = dataOfState(controller);

        assertThat(data.get("loginState")).asString().contains("OK");
        assertThat(mapOf(data, "profile").get("fullname")).asString().isNotEmpty();
        assertThat(data.get("favoriteApps")).asInstanceOf(InstanceOfAssertFactories.LIST).isEmpty();
        assertThat(data.get("lastUsedApps")).asInstanceOf(InstanceOfAssertFactories.LIST).isEmpty();
    }

    @Test
    void notificationsCount_isZero() {
        assertThat(controller.notificationsCount()).containsEntry("data", 0);
    }

    private static Map<String, Object> dataOf(EportalWidgetMockController controller) {
        return mapOf(controller.config(), "data");
    }

    private static Map<String, Object> dataOfState(EportalWidgetMockController controller) {
        return mapOf(controller.state(), "data");
    }

    private static Map<String, Object> mapOf(Map<String, Object> response, String key) {
        @SuppressWarnings("unchecked")
        Map<String, Object> value = (Map<String, Object>) response.get(key);
        return value;
    }

    private static FrontendProperties propertiesWithBaseUrl(String primaryBaseUrl) {
        return new FrontendProperties(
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
                "registries@example.ch",
                FrontendProperties.PamsEnvironment.REF,
                true
            ),
            new FrontendProperties.EnvironmentsProperties(primaryBaseUrl, "")
        );
    }
}
