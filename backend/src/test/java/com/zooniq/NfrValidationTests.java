package com.zooniq;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.head;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Automated Non-Functional Requirement (NFR) validation for latency, caching,
 * keep-alive payload bounds, authz boundaries, and safe error responses.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class NfrValidationTests {

    private static final long MAX_WARM_LATENCY_MS = 200L;

    @Autowired
    private MockMvc mockMvc;

    @Test
    void keepAlivePingIsTinyAndFast() throws Exception {
        // Warmup request
        mockMvc.perform(get("/api/seo/ping")).andExpect(status().isOk());

        long startNs = System.nanoTime();
        MvcResult result = mockMvc.perform(get("/api/seo/ping"))
                .andExpect(status().isOk())
                .andReturn();
        long elapsedMs = (System.nanoTime() - startNs) / 1_000_000;

        byte[] body = result.getResponse().getContentAsByteArray();
        assertThat(body.length).isLessThanOrEqualTo(64);
        assertThat(elapsedMs).isLessThan(MAX_WARM_LATENCY_MS);

        mockMvc.perform(head("/api/seo/ping")).andExpect(status().isOk());
    }

    @Test
    void publicCatalogEndpointsMeetLatencyAndCachingBudgets() throws Exception {
        String[] endpoints = {
                "/api/products",
                "/api/breeds",
                "/api/catalog/filters",
                "/api/seo/sitemap.xml"
        };

        // Warmup
        for (String endpoint : endpoints) {
            mockMvc.perform(get(endpoint)).andExpect(status().isOk());
        }

        for (String endpoint : endpoints) {
            long startNs = System.nanoTime();
            mockMvc.perform(get(endpoint)).andExpect(status().isOk());
            long elapsedMs = (System.nanoTime() - startNs) / 1_000_000;
            assertThat(elapsedMs)
                    .as("Warm latency for %s", endpoint)
                    .isLessThan(MAX_WARM_LATENCY_MS);
        }

        mockMvc.perform(get("/api/breeds"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", containsString("public")))
                .andExpect(header().string("Cache-Control", containsString("max-age=3600")));

        mockMvc.perform(get("/api/catalog/filters"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", containsString("public")))
                .andExpect(header().string("Cache-Control", containsString("max-age=600")));
    }

    @Test
    void adminEndpointsEnforceAuthentication() throws Exception {
        String[] adminRoutes = {
                "/api/admin/kpis",
                "/api/admin/orders",
                "/api/admin/custom-orders",
                "/api/admin/products",
                "/api/admin/reviews"
        };
        for (String route : adminRoutes) {
            mockMvc.perform(get(route)).andExpect(status().isUnauthorized());
        }
    }

    @Test
    void errorResponsesNeverLeakStackTraces() throws Exception {
        MvcResult notFound = mockMvc.perform(get("/api/products/non-existent-slug-nfr-check"))
                .andExpect(status().isNotFound())
                .andReturn();
        String notFoundBody = notFound.getResponse().getContentAsString();
        assertThat(notFoundBody).doesNotContain("java.lang.", "at com.zooniq", "\"trace\"");

        MvcResult badRequest = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andReturn();
        String badRequestBody = badRequest.getResponse().getContentAsString();
        assertThat(badRequestBody).doesNotContain("java.lang.", "at com.zooniq", "\"trace\"");
    }
}
