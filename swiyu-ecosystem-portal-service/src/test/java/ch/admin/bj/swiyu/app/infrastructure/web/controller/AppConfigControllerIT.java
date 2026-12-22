package ch.admin.bj.swiyu.app.infrastructure.web.controller;

import static org.assertj.core.api.Assertions.assertThat;

import ch.admin.bj.swiyu.app.api.AppConfigDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import tools.jackson.databind.ObjectMapper;

@ActiveProfiles("test")
@AutoConfigureMockMvc
@SpringBootTest
class AppConfigControllerIT {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ObjectMapper objectMapper;

    @Test
    void getConfiguration() throws Exception {
        // GIVEN / WHEN
        var json = mockMvc
            .perform(MockMvcRequestBuilders.get("/api/app-config"))
            .andReturn()
            .getResponse()
            .getContentAsString();
        var appConfig = objectMapper.readValue(json, AppConfigDto.class);
        // THEN
        assertThat(appConfig.banner()).isEqualTo("test");
        assertThat(appConfig.authConfig()).isNotNull();
        assertThat(appConfig.eportalConfig()).isNotNull();
        assertThat(appConfig.eportalConfig().infoContactEmail()).isEqualTo("ecosystem@swiyu.admin.ch");
        assertThat(appConfig.eportalConfig().registriesContactEmail()).isEqualTo("registries@swiyu.admin.ch");
        assertThat(appConfig.eportalConfig().mockWidget()).isFalse();
        assertThat(appConfig.functionalityConfig()).isNotNull();
        assertThat(appConfig.functionalityConfig().primaryEnvironmentEnabled()).isTrue();
    }
}
