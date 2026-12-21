import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Sparkles, Scissors, ShoppingBag, RotateCcw, Star, CheckCircle2 } from 'lucide-react';
import { apiFetch, assetUrl } from '../api/client';
import { CatalogFilters, Product, ProductVariant, ReviewDto } from '../types';
import { useCart } from '../context/CartContext';
import { BreedSizeFinder } from '../components/BreedSizeFinder';
import { SeoHead } from '../components/SeoHead';

export function StorefrontPage({
  presetSpecies,
  presetEthnicOnly,
}: {
  presetSpecies?: 'DOG' | 'CAT';
  presetEthnicOnly?: boolean;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<CatalogFilters | null>(null);
  const [testimonials, setTestimonials] = useState<ReviewDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariants, setSelectedVariants] = useState<Record<number, number>>({});

  // Read filters from URL search params (or route presets)
  const species = searchParams.get('species') || presetSpecies || '';
  const brandId = searchParams.get('brandId') || '';
  const clothStyleId = searchParams.get('clothStyleId') || '';
  const collection = searchParams.get('collection') || '';
  const occasion = searchParams.get('occasion') || '';
  const closureType = searchParams.get('closureType') || '';
  const size = searchParams.get('size') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const ethnicOnly = searchParams.get('ethnicOnly') === 'true' || Boolean(presetEthnicOnly);
  const inStockOnly = searchParams.get('inStockOnly') === 'true';
  const q = searchParams.get('q') || '';

  useEffect(() => {
    apiFetch<CatalogFilters>('/api/catalog/filters')
      .then(setFilters)
      .catch(() => {});
    apiFetch<ReviewDto[]>('/api/reviews/featured')
      .then(setTestimonials)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (species) qs.set('species', species);
    if (brandId) qs.set('brandId', brandId);
    if (clothStyleId) qs.set('clothStyleId', clothStyleId);
    if (collection) qs.set('collection', collection);
    if (occasion) qs.set('occasion', occasion);
    if (closureType) qs.set('closureType', closureType);
    if (size) qs.set('size', size);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (ethnicOnly) qs.set('ethnicOnly', 'true');
    if (inStockOnly) qs.set('inStockOnly', 'true');
    if (q) qs.set('q', q);

    apiFetch<Product[]>(`/api/products?${qs.toString()}`)
      .then((data) => {
        setProducts(data);
        const defaults: Record<number, number> = {};
        data.forEach((p) => {
          const firstInStock = p.variants.find((v) => v.stockQty > 0) || p.variants[0];
          if (firstInStock) defaults[p.id] = firstInStock.id;
        });
        setSelectedVariants((prev) => ({ ...defaults, ...prev }));
      })
      .catch(() => {
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, [species, brandId, clothStyleId, collection, occasion, closureType, size, maxPrice, ethnicOnly, inStockOnly, q]);

  const updateFilter = (key: string, value: string | boolean) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === false) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    setSearchParams(next);
  };

  const resetFilters = () => setSearchParams(new URLSearchParams());

  const getActiveVariant = (product: Product): ProductVariant | undefined => {
    const vid = selectedVariants[product.id];
    return product.variants.find((v) => v.id === vid) || product.variants[0];
  };

  const seoMeta = presetSpecies === 'DOG'
    ? {
        title: 'Luxury Dog Couture & Sherwanis | ZOONIQ — PET FASHION HOUSE',
        description: 'Shop breed-tailored dog sherwanis, Bandhgalas, kurtas, and tuxedos crafted in India.',
        path: '/dogs',
      }
    : presetSpecies === 'CAT'
      ? {
          title: 'Silent-Snap Cat Couture & Silks | ZOONIQ — PET FASHION HOUSE',
          description: 'Featherlight cat kurtas, sweaters, and Banarasi capes with silent snaps for feline agility.',
          path: '/cats',
        }
      : presetEthnicOnly
        ? {
            title: 'Utsav Indian Ethnic Pet Wear | ZOONIQ — PET FASHION HOUSE',
            description: 'Festive Diwali, Shaadi, and Haldi pet couture in Banarasi brocade and raw silk.',
            path: '/utsav',
          }
        : {
            title: 'ZOONIQ — PET FASHION HOUSE | Paws. Pose. Slay.',
            description: 'Bespoke Banarasi sherwanis, silent-snap feline silks, and Savile tuxedos tailored to your pet’s exact breed morphology.',
            path: '/',
          };

  const homeOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://zooniq.store';
  const orgJsonLd = !presetSpecies && !presetEthnicOnly
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'ZOONIQ — PET FASHION HOUSE',
          slogan: 'Paws. Pose. Slay.',
          url: homeOrigin,
          logo: `${homeOrigin}/zooniq-splash.jpg`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'ZOONIQ — PET FASHION HOUSE',
          url: homeOrigin,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${homeOrigin}/?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
      ]
    : undefined;

  return (
    <>
      <SeoHead
        title={seoMeta.title}
        description={seoMeta.description}
        canonicalPath={seoMeta.path}
        jsonLd={orgJsonLd}
      />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Modern Editorial Jewel-Tone Atelier Hero */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emeraldRoyal via-[#0B3327] to-[#061E17] text-ivory p-7 md:p-12 border border-goldBurnished/45 shadow-xl">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-goldBurnished/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-maroonRegal/30 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ivory/10 backdrop-blur-md border border-goldBurnished/40 text-goldBurnished text-xs font-semibold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 animate-sparkle" /> ZOONIQ Pet Fashion House · Every Paw Deserves Glam
            </div>
            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-[1.08] tracking-tight">
              Paws. <span className="text-goldBurnished italic font-normal">Pose.</span> Slay.
            </h1>
            <p className="text-ivory/85 text-sm md:text-base leading-relaxed max-w-xl">
              Bespoke Banarasi sherwanis, silent-snap feline silks, and Savile tuxedos tailored to your pet’s exact breed morphology.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => updateFilter('ethnicOnly', true)}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-maroonRegal to-[#8A243B] text-ivory text-sm font-semibold hover:shadow-lg hover:scale-[1.02] transition-all"
              >
                Explore Utsav Ethnic
              </button>
              <button
                type="button"
                onClick={() => navigate('/bespoke')}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-goldBurnished to-[#DFBA64] text-espresso text-sm font-bold hover:shadow-lg hover:scale-[1.02] transition-all"
              >
                Commission Bespoke Stitch
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 text-[11px] text-ivory/80">
              {['Diwali', 'Shaadi', 'Haldi', 'Birthday'].map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => updateFilter('occasion', occ)}
                  className="px-3 py-1 rounded-full bg-ivory/10 hover:bg-goldBurnished hover:text-espresso border border-ivory/15 transition-colors"
                >
                  ✦ {occ} Edit
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md animate-float-slow">
              <div className="absolute -inset-1 rounded-[1.75rem] bg-gradient-to-tr from-goldBurnished/60 via-ivory/20 to-maroonRegal/60 blur-sm" />
              <div className="relative bg-ivory rounded-[1.6rem] p-3 border border-goldBurnished/60 shadow-2xl">
                <img
                  src="/zooniq-splash.jpg"
                  alt="ZOONIQ Pet Couture"
                  className="w-full h-auto rounded-2xl object-cover"
                />
                <div className="absolute -bottom-3 left-6 px-3.5 py-1.5 rounded-full bg-emeraldRoyal text-ivory text-[11px] font-semibold border border-goldBurnished/60 shadow-lg">
                  ✦ 12 Breed Morphology Cuts
                </div>
                <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-maroonRegal text-ivory text-[11px] font-semibold border border-goldBurnished/50 shadow-lg">
                  ₹0-Fee UPI Checkout
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trendy Luxury Atelier Ticker Ribbon */}
      <div className="overflow-hidden rounded-full bg-champagne/85 border border-goldBurnished/35 py-2.5 shadow-sm">
        <div className="animate-marquee text-xs font-semibold tracking-[0.18em] uppercase text-emeraldRoyal">
          <span className="mx-6">✦ Banarasi Brocade</span>
          <span className="mx-6 text-maroonRegal">✦ Silent-Snap Feline Silks</span>
          <span className="mx-6">✦ Morphology-Tailored Fits</span>
          <span className="mx-6 text-maroonRegal">✦ Custom Pet-Name Embroidery</span>
          <span className="mx-6">✦ ₹0-Fee WhatsApp + UPI Checkout</span>
          <span className="mx-6">✦ Banarasi Brocade</span>
          <span className="mx-6 text-maroonRegal">✦ Silent-Snap Feline Silks</span>
          <span className="mx-6">✦ Morphology-Tailored Fits</span>
          <span className="mx-6 text-maroonRegal">✦ Custom Pet-Name Embroidery</span>
          <span className="mx-6">✦ ₹0-Fee WhatsApp + UPI Checkout</span>
        </div>
      </div>

      {/* Interactive Breed-Based Smart Size Finder */}
      <BreedSizeFinder />

      {/* Catalog + Multi-Faceted Server-Side Filters */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 bg-champagne/70 border border-goldBurnished/30 rounded-2xl p-5 space-y-4 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-emeraldRoyal flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Atelier Filters
            </h3>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-maroonRegal font-semibold inline-flex items-center gap-1 hover:underline"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1">
                Species
              </label>
              <select
                aria-label="Species"
                value={species}
                onChange={(e) => updateFilter('species', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30"
              >
                <option value="">All Pets (Dogs &amp; Cats)</option>
                <option value="DOG">Dogs</option>
                <option value="CAT">Cats</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1">
                Cloth Style
              </label>
              <select
                aria-label="Cloth Style"
                value={clothStyleId}
                onChange={(e) => updateFilter('clothStyleId', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30"
              >
                <option value="">All Styles</option>
                {filters?.clothStyles.map((cs) => (
                  <option key={cs.id} value={cs.id}>
                    {cs.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1">
                Brand / House
              </label>
              <select
                aria-label="Brand or House"
                value={brandId}
                onChange={(e) => updateFilter('brandId', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30"
              >
                <option value="">All Houses</option>
                {filters?.brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1">
                Occasion
              </label>
              <select
                aria-label="Occasion"
                value={occasion}
                onChange={(e) => updateFilter('occasion', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30"
              >
                <option value="">All Occasions</option>
                {filters?.occasions.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1">
                Collection
              </label>
              <select
                aria-label="Collection"
                value={collection}
                onChange={(e) => updateFilter('collection', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30"
              >
                <option value="">All Collections</option>
                {filters?.collections.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1">
                Closure Type
              </label>
              <select
                aria-label="Closure Type"
                value={closureType}
                onChange={(e) => updateFilter('closureType', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30"
              >
                <option value="">Any Closure</option>
                {filters?.closureTypes.map((cl) => (
                  <option key={cl} value={cl}>
                    {cl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1">
                Size
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateFilter('size', size === s ? '' : s)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      size === s
                        ? 'bg-emeraldRoyal text-ivory border-emeraldRoyal'
                        : 'bg-ivory border-goldBurnished/30'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1">
                Max Price (₹)
              </label>
              <input
                type="number"
                min={500}
                step={100}
                value={maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                placeholder="e.g. 3000"
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-goldBurnished/30"
              />
            </div>

            <label className="flex items-center gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={ethnicOnly}
                onChange={(e) => updateFilter('ethnicOnly', e.target.checked)}
                className="accent-maroonRegal w-4 h-4"
              />
              <span className="text-xs font-semibold text-maroonRegal">Indian Ethnic (Utsav) Only</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateFilter('inStockOnly', e.target.checked)}
                className="accent-emeraldRoyal w-4 h-4"
              />
              <span className="text-xs font-semibold">In-Stock Ready to Ship Only</span>
            </label>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-emeraldRoyal">
              Atelier Collection ({products.length})
            </h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 rounded-2xl bg-champagne/60 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-champagne/50 border border-goldBurnished/30 rounded-2xl p-12 text-center space-y-3">
              <p className="font-serif text-xl text-emeraldRoyal">No garments match those filters</p>
              <p className="text-sm text-espresso/70">
                Reset filters or commission a custom piece in our Bespoke Atelier.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2 rounded-full bg-emeraldRoyal text-ivory text-sm font-semibold"
              >
                Show All Garments
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => {
                const activeVariant = getActiveVariant(product);
                return (
                  <article
                    key={product.id}
                    className="group bg-ivory/85 backdrop-blur-sm border border-goldBurnished/35 rounded-3xl overflow-hidden flex flex-col hover:shadow-xl hover:border-goldBurnished/70 hover:-translate-y-1 transition-all duration-300"
                  >
                    <Link to={`/product/${product.slug}`} className="relative h-64 bg-champagne overflow-hidden block">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-espresso/35 to-transparent pointer-events-none" />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {product.ethnic && (
                          <span className="px-2.5 py-0.5 rounded-full bg-maroonRegal/95 backdrop-blur text-ivory text-[10px] font-bold uppercase tracking-wider shadow">
                            Utsav Ethnic
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full bg-ivory/90 backdrop-blur text-espresso text-[10px] font-semibold shadow-sm">
                          {product.occasion}
                        </span>
                      </div>
                    </Link>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-goldBurnished font-bold">
                          {product.brandName} · {product.clothStyleName}
                        </p>
                        <Link to={`/product/${product.slug}`} className="hover:text-emeraldRoyal transition-colors">
                          <h3 className="font-serif text-lg font-bold text-espresso mt-0.5">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-espresso/70 mt-1 line-clamp-2">
                          {product.description}
                        </p>
                        <p className="text-[11px] text-emeraldRoyal font-medium mt-2">
                          Closure: {product.closureType}
                        </p>
                      </div>

                      {activeVariant && (
                        <div className="space-y-3 pt-2 border-t border-goldBurnished/20">
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-emeraldRoyal">
                              ₹{activeVariant.priceInr.toLocaleString('en-IN')}
                            </span>
                            {activeVariant.stockStatus === 'IN_STOCK' && (
                              <span className="px-2.5 py-0.5 rounded-full bg-emeraldRoyal/10 text-emeraldRoyal text-xs font-semibold">
                                In Stock
                              </span>
                            )}
                            {activeVariant.stockStatus === 'LOW_STOCK' && (
                              <span className="px-2.5 py-0.5 rounded-full bg-goldBurnished/25 text-espresso text-xs font-bold">
                                Only {activeVariant.stockQty} Left
                              </span>
                            )}
                            {activeVariant.stockStatus === 'OUT_OF_STOCK' && (
                              <span className="px-2.5 py-0.5 rounded-full bg-maroonRegal/15 text-maroonRegal text-xs font-bold">
                                Out of Stock
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {product.variants.map((v) => (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({ ...prev, [product.id]: v.id }))
                                }
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                                  activeVariant.id === v.id
                                    ? 'bg-emeraldRoyal text-ivory border-emeraldRoyal'
                                    : 'bg-ivory border-goldBurnished/30 text-espresso'
                                }`}
                              >
                                {v.size}
                              </button>
                            ))}
                          </div>

                          {activeVariant.stockQty > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                addItem({
                                  variantId: activeVariant.id,
                                  productId: product.id,
                                  productName: product.name,
                                  imageUrl: product.imageUrl,
                                  size: activeVariant.size,
                                  color: activeVariant.color,
                                  priceInr: activeVariant.priceInr,
                                  quantity: 1,
                                  maxStock: activeVariant.stockQty,
                                })
                              }
                              className="w-full py-2.5 rounded-xl bg-emeraldRoyal text-ivory text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-emeraldRoyal/90 transition-colors"
                            >
                              <ShoppingBag className="w-4 h-4" />
                              Add Size {activeVariant.size} to Bag
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/bespoke?clothStyleId=${product.clothStyleId}&preferredSize=${activeVariant.size}&occasion=${encodeURIComponent(product.occasion)}`
                                )
                              }
                              className="w-full py-2.5 rounded-xl bg-maroonRegal text-ivory text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-maroonRegal/90 transition-colors"
                            >
                              <Scissors className="w-4 h-4" />
                              Request Custom Stitch in This Size
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Verified Pet Parent Testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-gradient-to-br from-emeraldRoyal via-[#0B3327] to-[#061E17] text-ivory rounded-[2rem] p-7 md:p-10 border border-goldBurnished/45 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-goldBurnished">
                ✦ Verified Pet Parent Testimonials
              </span>
              <h2 className="font-serif text-2xl md:text-3xl font-bold mt-1">
                Loved by India&apos;s Best-Dressed Pets
              </h2>
            </div>
            <Link to="/track-order" className="text-xs text-goldBurnished font-semibold hover:underline">
              Delivered your order? Share a review →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <article
                key={t.id}
                className="bg-ivory/10 backdrop-blur-md border border-goldBurnished/30 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-goldBurnished">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-goldBurnished" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-goldBurnished/20 text-goldBurnished">
                      <CheckCircle2 className="w-3 h-3" /> Verified Purchase
                    </span>
                  </div>
                  <p className="text-sm text-ivory/90 leading-relaxed">&ldquo;{t.comment}&rdquo;</p>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-ivory/15">
                  {t.petPhotoUrl && (
                    <img
                      src={assetUrl(t.petPhotoUrl)}
                      alt={t.petName}
                      className="w-11 h-11 rounded-xl object-cover border border-goldBurnished/50 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">
                      {t.petName} ({t.breedName})
                    </p>
                    <p className="text-[11px] text-ivory/70 truncate">
                      by {t.customerName} · {t.productName}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
    </>
  );
}
