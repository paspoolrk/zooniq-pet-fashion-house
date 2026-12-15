package com.zooniq.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitingFilter extends OncePerRequestFilter {

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI();
        boolean isAuth = path.startsWith("/api/auth/");
        boolean isOrderCreate = (path.equals("/api/orders") || path.equals("/api/orders/cancel") || path.equals("/api/custom-orders/cancel"))
                && "POST".equalsIgnoreCase(request.getMethod());
        boolean isUploadWrite = (path.equals("/api/custom-orders") || path.equals("/api/reviews"))
                && "POST".equalsIgnoreCase(request.getMethod());

        if (!isAuth && !isOrderCreate && !isUploadWrite) {
            filterChain.doFilter(request, response);
            return;
        }

        String bucketType = isAuth ? "auth" : (isOrderCreate ? "orders" : "uploads");
        String clientKey = resolveClientIp(request) + ":" + bucketType;
        int capacity = isAuth ? 25 : (isOrderCreate ? 20 : 15);
        Bucket bucket = buckets.computeIfAbsent(clientKey, k -> Bucket.builder()
                .addLimit(Bandwidth.builder()
                        .capacity(capacity)
                        .refillGreedy(capacity, Duration.ofMinutes(1))
                        .build())
                .build());

        if (bucket.tryConsume(1)) {
            filterChain.doFilter(request, response);
        } else {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            response.getWriter().write("""
                    {"type":"https://zooniq.in/errors/rate-limit","title":"Too Many Requests","status":429,"detail":"Rate limit exceeded. Please wait a moment and try again."}""");
        }
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
