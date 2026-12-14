package ch.admin.bj.swiyu.app.infrastructure.web.controller;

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
@SpringBootTest
class EportalWidgetMockDisabledIT {

    @Autowired
    MockMvc mockMvc;

    @Test
    void widgetEndpointsDoNotExistWhenTheMockIsDisabled() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/widget/state")).andExpect(status().isNotFound());
        mockMvc.perform(MockMvcRequestBuilders.get("/api/v2/widget/config")).andExpect(status().isNotFound());
    }
}
