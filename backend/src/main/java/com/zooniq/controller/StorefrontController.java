package com.zooniq.controller;

import com.zooniq.dto.CatalogDtos.*;
import com.zooniq.dto.CustomOrderDtos.*;
import com.zooniq.dto.OrderDtos.*;
import com.zooniq.service.CatalogService;
import com.zooniq.service.CustomOrderService;
import com.zooniq.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
public class StorefrontController {

    private final CatalogService catalogService;
    private final OrderService orderService;
    private final CustomOrderService customOrderService;

    public StorefrontController(
            CatalogService catalogService,
            OrderService orderService,
            CustomOrderService customOrderService) {
        this.catalogService = catalogService;
        this.orderService = orderService;
        this.customOrderService = customOrderService;
    }

    @GetMapping("/products")
    public List<ProductDto> getProducts(
            @RequestParam(required = false) String species,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) Long clothStyleId,
            @RequestParam(required = false) String collection,
            @RequestParam(required = false) String occasion,
            @RequestParam(required = false) Integer minPrice,
            @RequestParam(required = false) Integer maxPrice,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) String closureType,
            @RequestParam(required = false) Boolean ethnicOnly,
            @RequestParam(required = false) Boolean inStockOnly,
            @RequestParam(required = false) String q) {
        return catalogService.searchProducts(
                species, brandId, clothStyleId, collection, occasion,
                minPrice, maxPrice, size, closureType, ethnicOnly, inStockOnly, q);
    }

    @GetMapping("/products/{slug}")
    public ProductDto getProduct(@PathVariable String slug) {
        return catalogService.getBySlug(slug);
    }

    @GetMapping("/catalog/filters")
    public ResponseEntity<CatalogFiltersDto> getFilters() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(10, TimeUnit.MINUTES).cachePublic())
                .body(catalogService.getFilters());
    }

    @GetMapping("/breeds")
    public ResponseEntity<List<BreedProfileDto>> getBreeds(@RequestParam(required = false) String species) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS).cachePublic())
                .body(catalogService.getBreeds(species));
    }

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDto createOrder(@Valid @RequestBody CreateOrderRequest req) {
        return orderService.createOrder(req);
    }

    @GetMapping("/orders/track")
    public OrderDto trackOrder(@RequestParam String orderNumber, @RequestParam String phone) {
        return orderService.trackOrder(orderNumber, phone);
    }

    @PostMapping("/orders/cancel")
    public OrderDto cancelOrder(@Valid @RequestBody CancelOrderRequest req) {
        return orderService.cancelOrderByCustomer(req);
    }

    @PostMapping(value = "/custom-orders", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public CustomOrderDto createCustomOrder(
            @Valid @RequestPart("order") CreateCustomOrderRequest req,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        return customOrderService.createCustomOrder(req, photo);
    }

    @GetMapping("/custom-orders/track")
    public CustomOrderDto trackCustomOrder(@RequestParam String ticketNumber, @RequestParam String phone) {
        return customOrderService.trackCustomOrder(ticketNumber, phone);
    }

    @PostMapping("/custom-orders/cancel")
    public CustomOrderDto cancelCustomOrder(@Valid @RequestBody CancelCustomOrderRequest req) {
        return customOrderService.cancelCustomOrderByCustomer(req);
    }

    @GetMapping("/uploads/{filename}")
    public ResponseEntity<Resource> getUpload(@PathVariable String filename) throws IOException {
        Path path = customOrderService.resolveUploadPath(filename);
        Resource resource = new UrlResource(path.toUri());
        String contentType = Files.probeContentType(path);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType != null ? contentType : "application/octet-stream"))
                .body(resource);
    }
}
