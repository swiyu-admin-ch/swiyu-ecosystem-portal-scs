package ch.admin.bj.swiyu.app.infrastructure.web.controller;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

@ActiveProfiles("test")
@AutoConfigureMockMvc
@SpringBootTest(properties = "app.frontend.eportal.mock-widget=true")
class EportalWidgetMockControllerIT {

    @Autowired
    MockMvc mockMvc;

    @Test
    void widgetConfigIsReachableWithoutAuthentication() throws Exception {
        mockMvc
            .perform(MockMvcRequestBuilders.get("/api/v2/widget/config"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.logout.url").value("http://localhost:4501/ui"))
            .andExpect(jsonPath("$.data.pollingInterval").isNumber());
    }

    @Test
    void widgetStateIsReachableWithoutAuthentication() throws Exception {
        mockMvc
            .perform(MockMvcRequestBuilders.get("/api/widget/state"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.loginState").value("OK_FULL"));
    }

    @Test
    void widgetNotificationCountIsReachableWithoutAuthentication() throws Exception {
        mockMvc
            .perform(MockMvcRequestBuilders.get("/api/widget/notifications/count"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data").value(0));
    }
}
