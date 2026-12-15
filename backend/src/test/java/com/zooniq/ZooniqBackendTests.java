package com.zooniq;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.zooniq.domain.ProductVariant;
import com.zooniq.dto.AuthDtos.LoginRequest;
import com.zooniq.dto.CustomOrderDtos.CancelCustomOrderRequest;
import com.zooniq.dto.CustomOrderDtos.CreateCustomOrderRequest;
import com.zooniq.dto.CustomOrderDtos.UpdateCustomOrderRequest;
import com.zooniq.dto.OrderDtos.CancelOrderRequest;
import com.zooniq.dto.OrderDtos.CreateOrderRequest;
import com.zooniq.dto.OrderDtos.OrderItemRequest;
import com.zooniq.dto.OrderDtos.UpdateOrderStatusRequest;
import com.zooniq.dto.ReviewDtos.CreateReviewRequest;
import com.zooniq.repository.BrandRepository;
import com.zooniq.repository.ClothStyleRepository;
import com.zooniq.repository.ProductVariantRepository;
import com.zooniq.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ZooniqBackendTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private ProductVariantRepository variantRepository;
    @Autowired private ClothStyleRepository clothStyleRepository;
    @Autowired private BrandRepository brandRepository;
    @Autowired private OrderService orderService;

    @Test
    void adminRoutesRequireAdminRole() throws Exception {
        mockMvc.perform(get("/api/admin/kpis"))
                .andExpect(status().isUnauthorized());

        String loginJson = objectMapper.writeValueAsString(
                new LoginRequest("admin@zooniq.in", "TestAdminPassword123!"));

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andReturn();

        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("accessToken").asText();

        mockMvc.perform(get("/api/admin/kpis")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts").isNumber());
    }

    @Test
    void stockDecrementPreventsOversellingUnderConcurrency() throws Exception {
        ProductVariant variant = variantRepository.findAll().stream()
                .filter(v -> v.getStockQty() > 0)
                .findFirst()
                .orElseThrow();
        variant.setStockQty(1);
        variant = variantRepository.saveAndFlush(variant);
        final Long variantId = variant.getId();

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch latch = new CountDownLatch(1);

        Callable<Boolean> placeOrderTask = () -> {
            latch.await();
            try {
                orderService.createOrder(new CreateOrderRequest(
                        "Aarav Sharma", "9876543210", "aarav@example.com",
                        "14 MG Road", "Bengaluru", "560001", true,
                        List.of(new OrderItemRequest(variantId, 1))
                ));
                return true;
            } catch (Exception ex) {
                return false;
            }
        };

        Future<Boolean> f1 = pool.submit(placeOrderTask);
        Future<Boolean> f2 = pool.submit(placeOrderTask);
        latch.countDown();

        int successes = (f1.get() ? 1 : 0) + (f2.get() ? 1 : 0);
        pool.shutdown();

        assertThat(successes).isEqualTo(1);
        ProductVariant reloaded = variantRepository.findById(variantId).orElseThrow();
        assertThat(reloaded.getStockQty()).isEqualTo(0);
    }

    @Test
    void cancellingOrderRestoresVariantStock() {
        ProductVariant variant = variantRepository.findAll().stream()
                .filter(v -> v.getStockQty() >= 2)
                .findFirst()
                .orElseThrow();
        int initialStock = variant.getStockQty();

        var created = orderService.createOrder(new CreateOrderRequest(
                "Meera Nair", "9811122233", "meera@example.com",
                "22 Indiranagar", "Bengaluru", "560038", true,
                List.of(new OrderItemRequest(variant.getId(), 2))
        ));

        assertThat(variantRepository.findById(variant.getId()).orElseThrow().getStockQty())
                .isEqualTo(initialStock - 2);

        orderService.updateOrderStatus(created.id(), new UpdateOrderStatusRequest("REFUNDED", "CANCELLED"));

        assertThat(variantRepository.findById(variant.getId()).orElseThrow().getStockQty())
                .isEqualTo(initialStock);
    }

    @Test
    void customOrderCreationAndImageValidation() throws Exception {
        Long styleId = clothStyleRepository.findAll().getFirst().getId();
        var req = new CreateCustomOrderRequest(
                "Kavya Iyer", "9822334455", "kavya@example.com",
                "Nawab", "DOG", "Pug", "BARREL",
                styleId, 34, 52, 33, "M", "NAWAB", "Royal Emerald & Gold", "Diwali", true
        );
        MockMultipartFile orderPart = new MockMultipartFile(
                "order", "", MediaType.APPLICATION_JSON_VALUE,
                objectMapper.writeValueAsBytes(req));

        MockMultipartFile validPng = new MockMultipartFile(
                "photo", "nawab.png", "image/png",
                new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00});

        mockMvc.perform(multipart("/api/custom-orders")
                        .file(orderPart)
                        .file(validPng))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ticketNumber").isNotEmpty())
                .andExpect(jsonPath("$.stitchingStatus").value("PENDING_REVIEW"));

        MockMultipartFile spoofedPng = new MockMultipartFile(
                "photo", "evil.png", "image/png", "not-real-png-bytes".getBytes(StandardCharsets.UTF_8));

        mockMvc.perform(multipart("/api/custom-orders")
                        .file(orderPart)
                        .file(spoofedPng))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value(org.hamcrest.Matchers.containsString("does not match")));

        MockMultipartFile invalidFile = new MockMultipartFile(
                "photo", "bad.txt", "text/plain", "not-an-image".getBytes(StandardCharsets.UTF_8));

        mockMvc.perform(multipart("/api/custom-orders")
                        .file(orderPart)
                        .file(invalidFile))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Invalid Request"));
    }

    @Test
    void orderRequiresNoReturnPolicyAcceptance() throws Exception {
        ProductVariant variant = variantRepository.findAll().stream()
                .filter(v -> v.getStockQty() > 0)
                .findFirst()
                .orElseThrow();

        var unaccepted = new CreateOrderRequest(
                "Riya Sen", "9833445566", "riya@example.com",
                "10 Park Street", "Kolkata", "700016", false,
                List.of(new OrderItemRequest(variant.getId(), 1))
        );

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(unaccepted)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value(org.hamcrest.Matchers.containsString("No-Return")));
    }

    @Test
    void reviewRequiresDeliveredOrderAndPreventsDuplicates() throws Exception {
        ProductVariant variant = variantRepository.findAll().stream()
                .filter(v -> v.getStockQty() >= 2)
                .findFirst()
                .orElseThrow();
        Long productId = variant.getProduct().getId();

        var order = orderService.createOrder(new CreateOrderRequest(
                "Vikram Rao", "9844556677", "vikram@example.com",
                "55 Jubilee Hills", "Hyderabad", "500033", true,
                List.of(new OrderItemRequest(variant.getId(), 1))
        ));

        var reviewReq = new CreateReviewRequest(
                order.orderNumber(), "9844556677", productId,
                "Bruno", "Beagle", 5, "TRUE_TO_SIZE", "Loved the craftsmanship!"
        );
        MockMultipartFile reviewPart = new MockMultipartFile(
                "review", "", MediaType.APPLICATION_JSON_VALUE,
                objectMapper.writeValueAsBytes(reviewReq));

        // 1. Placed (not delivered) order must be rejected
        mockMvc.perform(multipart("/api/reviews").file(reviewPart))
                .andExpect(status().isConflict());

        // 2. Mark order DELIVERED -> review succeeds
        orderService.updateOrderStatus(order.id(), new UpdateOrderStatusRequest("PAID", "DELIVERED"));
        mockMvc.perform(multipart("/api/reviews").file(reviewPart))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.verifiedPurchase").value(true))
                .andExpect(jsonPath("$.approved").value(false));

        // 3. Duplicate review for same order + product must be rejected
        mockMvc.perform(multipart("/api/reviews").file(reviewPart))
                .andExpect(status().isConflict());
    }

    @Test
    void sitemapXmlReturnsStaticAndProductUrls() throws Exception {
        mockMvc.perform(get("/api/seo/sitemap.xml"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_XML))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("<urlset")))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("/policies/returns")))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("/product/")))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("/breed/")));
    }

    @Test
    void brandWithLinkedProductsSoftDeletesInsteadOfDeleting() throws Exception {
        String loginJson = objectMapper.writeValueAsString(
                new LoginRequest("admin@zooniq.in", "TestAdminPassword123!"));
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson))
                .andExpect(status().isOk())
                .andReturn();
        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("accessToken").asText();

        Long linkedBrandId = brandRepository.findAll().getFirst().getId();
        mockMvc.perform(delete("/api/admin/brands/" + linkedBrandId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        assertThat(brandRepository.findById(linkedBrandId)).isPresent();
    }

    @Test
    void customerCanCancelPlacedOrderAndRestockButNotPackedOrder() throws Exception {
        ProductVariant variant = variantRepository.findAll().stream()
                .filter(v -> v.getStockQty() >= 2)
                .findFirst()
                .orElseThrow();
        int initialStock = variant.getStockQty();

        var placed = orderService.createOrder(new CreateOrderRequest(
                "Neha Kapoor", "9855667788", "neha@example.com",
                "12 Bandra West", "Mumbai", "400050", true,
                List.of(new OrderItemRequest(variant.getId(), 2))
        ));

        mockMvc.perform(post("/api/orders/cancel")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CancelOrderRequest(placed.orderNumber(), "9855667788", "Ordered wrong size"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderStatus").value("CANCELLED"))
                .andExpect(jsonPath("$.cancellable").value(false));

        assertThat(variantRepository.findById(variant.getId()).orElseThrow().getStockQty())
                .isEqualTo(initialStock);

        // Second order moved to PACKED -> cannot be cancelled
        var packedOrder = orderService.createOrder(new CreateOrderRequest(
                "Neha Kapoor", "9855667788", "neha@example.com",
                "12 Bandra West", "Mumbai", "400050", true,
                List.of(new OrderItemRequest(variant.getId(), 1))
        ));
        orderService.updateOrderStatus(packedOrder.id(), new UpdateOrderStatusRequest("PAID", "PACKED"));

        mockMvc.perform(post("/api/orders/cancel")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CancelOrderRequest(packedOrder.orderNumber(), "9855667788", "Changed mind"))))
                .andExpect(status().isConflict());
    }

    @Test
    void customerCanCancelBespokeBeforeFabricCuttingOnly() throws Exception {
        Long styleId = clothStyleRepository.findAll().getFirst().getId();
        var req = new CreateCustomOrderRequest(
                "Arjun Verma", "9866778899", "arjun@example.com",
                "Sheru", "DOG", "Beagle", "DEEP_CHEST",
                styleId, 34, 52, 38, "M", "SHERU", "Royal Emerald", "Diwali", true
        );
        MockMultipartFile orderPart = new MockMultipartFile(
                "order", "", MediaType.APPLICATION_JSON_VALUE,
                objectMapper.writeValueAsBytes(req));

        MvcResult res1 = mockMvc.perform(multipart("/api/custom-orders").file(orderPart))
                .andExpect(status().isCreated())
                .andReturn();
        String ticket1 = objectMapper.readTree(res1.getResponse().getContentAsString()).get("ticketNumber").asText();

        mockMvc.perform(post("/api/custom-orders/cancel")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CancelCustomOrderRequest(ticket1, "9866778899", "Need different color"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stitchingStatus").value("CANCELLED"))
                .andExpect(jsonPath("$.cancellable").value(false));

        // Second bespoke ticket moved to FABRIC_CUTTING -> cannot be cancelled
        MvcResult res2 = mockMvc.perform(multipart("/api/custom-orders").file(orderPart))
                .andExpect(status().isCreated())
                .andReturn();
        var json2 = objectMapper.readTree(res2.getResponse().getContentAsString());
        Long id2 = json2.get("id").asLong();
        String ticket2 = json2.get("ticketNumber").asText();

        String loginJson = objectMapper.writeValueAsString(
                new LoginRequest("admin@zooniq.in", "TestAdminPassword123!"));
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson))
                .andExpect(status().isOk())
                .andReturn();
        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("accessToken").asText();

        mockMvc.perform(patch("/api/admin/custom-orders/" + id2)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new UpdateCustomOrderRequest("FABRIC_CUTTING", "Cutting started"))))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/custom-orders/cancel")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CancelCustomOrderRequest(ticket2, "9866778899", "Too late"))))
                .andExpect(status().isConflict());
    }
}
