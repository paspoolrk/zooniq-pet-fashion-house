package com.zooniq.controller;

import com.zooniq.domain.Product;
import com.zooniq.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/seo")
public class SeoController {

    private static final List<String> STATIC_PATHS = List.of(
            "/",
            "/dogs",
            "/cats",
            "/utsav",
            "/bespoke",
            "/policies/returns",
            "/policies/shipping",
            "/policies/privacy",
            "/policies/terms"
    );

    private final ProductRepository productRepository;
    private final String frontendUrl;

    public SeoController(
            ProductRepository productRepository,
            @Value("${app.cors.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.productRepository = productRepository;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    public String getSitemap() {
        StringBuilder xml = new StringBuilder();
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");

        for (String path : STATIC_PATHS) {
            appendUrl(xml, frontendUrl + path, path.equals("/") ? "1.0" : "0.8");
        }

        List<Product> activeProducts = productRepository.findAll(
                (root, query, cb) -> cb.isTrue(root.get("active")));
        for (Product product : activeProducts) {
            appendUrl(xml, frontendUrl + "/product/" + escapeXml(product.getSlug()), "0.9");
        }

        xml.append("</urlset>");
        return xml.toString();
    }

    private void appendUrl(StringBuilder xml, String loc, String priority) {
        xml.append("  <url>\n");
        xml.append("    <loc>").append(loc).append("</loc>\n");
        xml.append("    <changefreq>weekly</changefreq>\n");
        xml.append("    <priority>").append(priority).append("</priority>\n");
        xml.append("  </url>\n");
    }

    private String escapeXml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
