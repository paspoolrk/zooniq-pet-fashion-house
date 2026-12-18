package com.zooniq.controller;

import com.zooniq.domain.BreedProfile;
import com.zooniq.domain.Product;
import com.zooniq.repository.BreedProfileRepository;
import com.zooniq.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Locale;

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
    private final BreedProfileRepository breedProfileRepository;
    private final String frontendUrl;

    public SeoController(
            ProductRepository productRepository,
            BreedProfileRepository breedProfileRepository,
            @Value("${app.cors.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.productRepository = productRepository;
        this.breedProfileRepository = breedProfileRepository;
        this.frontendUrl = frontendUrl.split(",")[0].trim().replaceAll("/+$", "");
    }

    @GetMapping(value = "/ping", produces = MediaType.TEXT_PLAIN_VALUE)
    public String ping() {
        return "ok";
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

        for (BreedProfile breed : breedProfileRepository.findAll()) {
            String slug = breed.getBreedName().toLowerCase(Locale.ROOT)
                    .replaceAll("[^a-z0-9]+", "-")
                    .replaceAll("(^-|-$)", "");
            appendUrl(xml, frontendUrl + "/breed/" + escapeXml(slug), "0.8");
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
