package com.zooniq.config;

import com.zooniq.domain.*;
import com.zooniq.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BrandRepository brandRepository;
    private final ClothStyleRepository clothStyleRepository;
    private final BreedProfileRepository breedProfileRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderReviewRepository orderReviewRepository;
    private final PasswordEncoder passwordEncoder;
    private final Environment environment;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.name:Zooniq Atelier Admin}")
    private String adminName;

    public DataSeeder(
            UserRepository userRepository,
            BrandRepository brandRepository,
            ClothStyleRepository clothStyleRepository,
            BreedProfileRepository breedProfileRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            OrderReviewRepository orderReviewRepository,
            PasswordEncoder passwordEncoder,
            Environment environment) {
        this.userRepository = userRepository;
        this.brandRepository = brandRepository;
        this.clothStyleRepository = clothStyleRepository;
        this.breedProfileRepository = breedProfileRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.orderReviewRepository = orderReviewRepository;
        this.passwordEncoder = passwordEncoder;
        this.environment = environment;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedAdmin();
        seedBreeds();
        seedCatalog();
        if (environment.acceptsProfiles(Profiles.of("dev", "test"))) {
            seedFeaturedTestimonials();
        }
    }

    private void seedAdmin() {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            return;
        }
        if (userRepository.findByEmailIgnoreCase(adminEmail).isEmpty()) {
            userRepository.save(new User(
                    adminEmail.trim(),
                    passwordEncoder.encode(adminPassword),
                    "ROLE_ADMIN",
                    adminName
            ));
        }
    }

    private void seedBreeds() {
        if (breedProfileRepository.count() > 0) {
            return;
        }
        List<BreedProfile> breeds = List.of(
                breed("DOG", "Golden Retriever", "DEEP_CHEST", "L", 40, 48, 66, 80, 52, 64,
                        "Leave 2 cm ease at the chest and choose breathable silk-cotton lining for thick double coats."),
                breed("DOG", "Shih Tzu", "TOY", "S", 24, 30, 36, 44, 28, 34,
                        "Opt for open-shoulder armholes to prevent tangling long facial and chest fur."),
                breed("DOG", "Pug", "BARREL", "M", 32, 38, 48, 58, 30, 36,
                        "Select our BARREL cut: wider ribcage darting with shorter back hem so the tail curl stays free."),
                breed("DOG", "Beagle", "DEEP_CHEST", "M", 32, 38, 50, 60, 36, 44,
                        "Medium deep-chest block with adjustable Velcro belly band for active movement."),
                breed("DOG", "Dachshund", "LONG_BACK", "S", 26, 32, 40, 48, 38, 46,
                        "LONG_BACK cut adds 6 cm spinal coverage while keeping chest trim so paws never trip."),
                breed("DOG", "Pomeranian", "TOY", "XS", 20, 26, 30, 38, 22, 28,
                        "Lightweight organza or mulmul lining prevents static and overheating in dense fluff."),
                breed("DOG", "Indian Pariah / Indie", "DEEP_CHEST", "M", 34, 42, 54, 66, 44, 54,
                        "Athletic Indie taper: snug waist dart with generous shoulder gusset for agile strides."),
                breed("DOG", "Labrador Retriever", "DEEP_CHEST", "XL", 44, 52, 72, 86, 56, 68,
                        "Reinforced brass snaps at the chest placket support broad muscular shoulders."),
                breed("CAT", "Persian Cat", "FELINE_AGILE", "S", 22, 27, 34, 42, 28, 35,
                        "Silent resin snaps only—zero noisy Velcro—and satin-lined collar to protect the ruff."),
                breed("CAT", "Indie Cat", "FELINE_AGILE", "XS", 19, 24, 30, 37, 26, 33,
                        "Ultra-lightweight FELINE_AGILE drape with quick-release silent snaps for effortless leaps."),
                breed("CAT", "Maine Coon", "FELINE_AGILE", "M", 26, 33, 42, 52, 36, 45,
                        "Extended feline torso block with wide neck opening for majestic ruff clearance."),
                breed("CAT", "Siamese Cat", "FELINE_AGILE", "XS", 18, 23, 28, 35, 27, 34,
                        "Sleek contoured cut with soft cashmere-blend lining for warmth without bulk.")
        );
        breedProfileRepository.saveAll(breeds);
    }

    private void seedCatalog() {
        if (brandRepository.count() > 0) {
            return;
        }
        Brand zooniqAtelier = saveBrand("Zooniq Atelier", "zooniq-atelier",
                "Signature couture silhouettes tailored in our flagship atelier.");
        Brand utsavRoyal = saveBrand("Utsav Royal", "utsav-royal",
                "Heritage Indian festive wear in Banarasi brocade, raw silk, and zari.");
        Brand pawsAndLoom = saveBrand("Paws & Loom", "paws-and-loom",
                "Handloom cottons, breathable knits, and everyday luxury.");
        Brand felineSilks = saveBrand("Feline Silks", "feline-silks",
                "Featherlight cat-first garments with silent snap closures.");

        ClothStyle sherwani = saveStyle("Sherwani", "sherwani", "DOG", true,
                "Regal structured Indian festive coat with mandarin collar.");
        ClothStyle lehenga = saveStyle("Banarasi Lehenga-Cape", "banarasi-lehenga-cape", "BOTH", true,
                "Twirl-ready brocade cape-skirt with soft cotton lining.");
        ClothStyle tuxedo = saveStyle("Tuxedo", "tuxedo", "BOTH", false,
                "Crisp tailored formalwear with satin lapels and bow tie.");
        ClothStyle kurta = saveStyle("Kurta", "kurta", "BOTH", true,
                "Breathable festive kurta with side slits and wooden buttons.");
        ClothStyle sweater = saveStyle("Sweater", "sweater", "BOTH", false,
                "Soft combed-cotton cable knit for cozy evenings.");
        ClothStyle bandhgala = saveStyle("Bandhgala", "bandhgala", "DOG", true,
                "Classic Jodhpuri jacket with burnished gold buttons.");

        createProduct(
                "Maharaja Emerald Zari Sherwani",
                "maharaja-emerald-zari-sherwani",
                "Handcrafted raw-silk sherwani in Royal Emerald with burnished gold zari piping and soft mulmul lining.",
                "DOG", zooniqAtelier, sherwani, "Utsav Couture", "Shaadi", "Brass Snap Placket",
                2899, "/products/sherwani.jpg", true,
                List.of(
                        variant("S", "Royal Emerald", "ZNQ-SHW-EM-S", 2899, 7, 3),
                        variant("M", "Royal Emerald", "ZNQ-SHW-EM-M", 3099, 2, 3),
                        variant("L", "Royal Emerald", "ZNQ-SHW-EM-L", 3299, 0, 3)
                )
        );

        createProduct(
                "Noor Maroon Banarasi Lehenga-Cape",
                "noor-maroon-banarasi-lehenga-cape",
                "Regal Maroon Banarasi brocade cape-lehenga accented with antique gold gota patti and zero-chafe belly strap.",
                "BOTH", utsavRoyal, lehenga, "Utsav Couture", "Diwali", "Silent Snaps",
                2699, "/products/lehenga.jpg", true,
                List.of(
                        variant("XS", "Regal Maroon", "ZNQ-LEH-MR-XS", 2499, 5, 3),
                        variant("S", "Regal Maroon", "ZNQ-LEH-MR-S", 2699, 2, 3),
                        variant("M", "Regal Maroon", "ZNQ-LEH-MR-M", 2899, 6, 3)
                )
        );

        createProduct(
                "Savile Velvet Atelier Tuxedo",
                "savile-velvet-atelier-tuxedo",
                "Midnight espresso & emerald velvet tuxedo with detachable satin bow tie and tailored chest darting.",
                "DOG", zooniqAtelier, tuxedo, "Black Tie", "Birthday", "Hidden Press Buttons",
                2499, "/products/tuxedo.jpg", false,
                List.of(
                        variant("S", "Espresso Black", "ZNQ-TUX-EB-S", 2499, 8, 3),
                        variant("M", "Espresso Black", "ZNQ-TUX-EB-M", 2599, 4, 3),
                        variant("XL", "Espresso Black", "ZNQ-TUX-EB-XL", 2899, 1, 3)
                )
        );

        createProduct(
                "Haldi Marigold Chanderi Kurta",
                "haldi-marigold-chanderi-kurta",
                "Featherlight Chanderi silk-cotton kurta in warm marigold & ivory for sunny Haldi ceremonies.",
                "BOTH", pawsAndLoom, kurta, "Utsav Couture", "Haldi", "Silent Snaps",
                1699, "/products/kurta.jpg", true,
                List.of(
                        variant("XS", "Marigold Ivory", "ZNQ-KUR-MI-XS", 1599, 10, 3),
                        variant("S", "Marigold Ivory", "ZNQ-KUR-MI-S", 1699, 6, 3),
                        variant("M", "Marigold Ivory", "ZNQ-KUR-MI-M", 1799, 0, 3)
                )
        );

        createProduct(
                "Whisper-Snap Feline Silk Kurta",
                "whisper-snap-feline-silk-kurta",
                "Specially patterned for feline agility with silent resin snaps and zero-rustle habotai silk.",
                "CAT", felineSilks, kurta, "Feline Utsav", "Diwali", "Silent Snaps",
                1899, "/products/feline-kurta.jpg", true,
                List.of(
                        variant("XS", "Champagne Gold", "ZNQ-CAT-CG-XS", 1899, 4, 3),
                        variant("S", "Champagne Gold", "ZNQ-CAT-CG-S", 1999, 2, 3)
                )
        );

        createProduct(
                "Darbar Jodhpuri Bandhgala",
                "darbar-jodhpuri-bandhgala",
                "Structured Ivory & Gold Bandhgala jacket with pocket square and breathable linen-silk backing.",
                "DOG", utsavRoyal, bandhgala, "Royal Heritage", "Shaadi", "Brass Snap Placket",
                3199, "/products/bandhgala.jpg", true,
                List.of(
                        variant("M", "Warm Ivory", "ZNQ-BHG-WI-M", 3199, 5, 3),
                        variant("L", "Warm Ivory", "ZNQ-BHG-WI-L", 3399, 3, 3)
                )
        );

        createProduct(
                "Cashmere-Touch Feline Cable Knit",
                "cashmere-touch-feline-cable-knit",
                "Ultra-soft combed-cotton sweater engineered with silent shoulder snaps for sensitive cats.",
                "CAT", felineSilks, sweater, "Winter Atelier", "Everyday", "Silent Snaps",
                1499, "/products/feline-sweater.jpg", false,
                List.of(
                        variant("XS", "Champagne Cream", "ZNQ-FSW-CC-XS", 1499, 9, 3),
                        variant("S", "Champagne Cream", "ZNQ-FSW-CC-S", 1599, 0, 3)
                )
        );
    }

    private BreedProfile breed(String species, String name, String cut, String size,
                               int nMin, int nMax, int cMin, int cMax, int bMin, int bMax, String tip) {
        BreedProfile bp = new BreedProfile();
        bp.setSpecies(species);
        bp.setBreedName(name);
        bp.setMorphologyCut(cut);
        bp.setDefaultSize(size);
        bp.setNeckCmMin(nMin);
        bp.setNeckCmMax(nMax);
        bp.setChestCmMin(cMin);
        bp.setChestCmMax(cMax);
        bp.setBackLengthCmMin(bMin);
        bp.setBackLengthCmMax(bMax);
        bp.setTailorTip(tip);
        return bp;
    }

    private Brand saveBrand(String name, String slug, String desc) {
        Brand b = new Brand();
        b.setName(name);
        b.setSlug(slug);
        b.setDescription(desc);
        b.setActive(true);
        return brandRepository.save(b);
    }

    private ClothStyle saveStyle(String name, String slug, String scope, boolean ethnic, String desc) {
        ClothStyle cs = new ClothStyle();
        cs.setName(name);
        cs.setSlug(slug);
        cs.setSpeciesScope(scope);
        cs.setEthnic(ethnic);
        cs.setDescription(desc);
        cs.setActive(true);
        return clothStyleRepository.save(cs);
    }

    private void createProduct(String name, String slug, String desc, String species,
                               Brand brand, ClothStyle style, String collection, String occasion,
                               String closure, int basePrice, String imageUrl, boolean ethnic,
                               List<ProductVariant> variants) {
        Product p = new Product();
        p.setName(name);
        p.setSlug(slug);
        p.setDescription(desc);
        p.setSpecies(species);
        p.setBrand(brand);
        p.setClothStyle(style);
        p.setCollectionName(collection);
        p.setOccasion(occasion);
        p.setClosureType(closure);
        p.setBasePriceInr(basePrice);
        p.setImageUrl(imageUrl);
        p.setEthnic(ethnic);
        p.setActive(true);
        for (ProductVariant v : variants) {
            v.setProduct(p);
            p.getVariants().add(v);
        }
        productRepository.save(p);
    }

    private ProductVariant variant(String size, String color, String sku, int price, int stock, int threshold) {
        ProductVariant v = new ProductVariant();
        v.setSize(size);
        v.setColor(color);
        v.setSku(sku);
        v.setPriceInr(price);
        v.setStockQty(stock);
        v.setLowStockThreshold(threshold);
        return v;
    }

    private void seedFeaturedTestimonials() {
        if (orderReviewRepository.count() > 0) {
            return;
        }
        List<Product> products = productRepository.findAll();
        if (products.size() < 3) {
            return;
        }

        Order sampleDelivered = new Order();
        sampleDelivered.setOrderNumber("ZNQ-2026-1001");
        sampleDelivered.setCustomerName("Ananya Deshmukh");
        sampleDelivered.setCustomerPhone("9800001001");
        sampleDelivered.setCustomerEmail("ananya@example.com");
        sampleDelivered.setShippingAddress("18 Koregaon Park");
        sampleDelivered.setCity("Pune");
        sampleDelivered.setPincode("411001");
        sampleDelivered.setPaymentMethod("WHATSAPP_UPI");
        sampleDelivered.setPaymentStatus("PAID");
        sampleDelivered.setOrderStatus("DELIVERED");
        sampleDelivered.setTotalInr(7497);
        sampleDelivered.setPolicyAcceptedAt(Instant.now());

        for (int i = 0; i < 3; i++) {
            Product p = products.get(i);
            ProductVariant v = p.getVariants().getFirst();
            OrderItem oi = new OrderItem();
            oi.setOrder(sampleDelivered);
            oi.setVariant(v);
            oi.setProductName(p.getName());
            oi.setSize(v.getSize());
            oi.setColor(v.getColor());
            oi.setQuantity(1);
            oi.setUnitPriceInr(v.getPriceInr());
            sampleDelivered.getItems().add(oi);
        }
        orderRepository.save(sampleDelivered);

        saveTestimonial(sampleDelivered, products.get(0), "Ananya Deshmukh", "Simba", "Golden Retriever",
                5, "TRUE_TO_SIZE", "Simba stole the show at our sangeet! The mulmul lining kept him cool and the gold zari looked regal.", "/products/sherwani.jpg");
        saveTestimonial(sampleDelivered, products.get(1), "Rohan Kulkarni", "Coco", "Shih Tzu",
                5, "TRUE_TO_SIZE", "Zero Velcro tugging on Coco's long coat—the silent snaps and Banarasi drape fit like a dream.", "/products/lehenga.jpg");
        saveTestimonial(sampleDelivered, products.get(2), "Priya Menon", "Bruno", "Pug",
                5, "TRUE_TO_SIZE", "Finally a tuxedo tailored for a Pug's broad chest! Tail curl stays completely free.", "/products/tuxedo.jpg");
    }

    private void saveTestimonial(Order order, Product product, String customerName, String petName,
                                 String breedName, int rating, String fit, String comment, String photoUrl) {
        OrderReview r = new OrderReview();
        r.setOrder(order);
        r.setProduct(product);
        r.setCustomerName(customerName);
        r.setPetName(petName);
        r.setBreedName(breedName);
        r.setRating(rating);
        r.setFitFeedback(fit);
        r.setComment(comment);
        r.setPetPhotoUrl(photoUrl);
        r.setVerifiedPurchase(true);
        r.setApproved(true);
        r.setFeaturedTestimonial(true);
        orderReviewRepository.save(r);
    }
}
