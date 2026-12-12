import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Star, ShoppingBag, Scissors, CheckCircle2, ArrowLeft, MessageCircle } from 'lucide-react';
import { apiFetch, assetUrl } from '../api/client';
import { Product, ProductReviewsResponse, ProductVariant } from '../types';
import { useCart } from '../context/CartContext';
import { SeoHead } from '../components/SeoHead';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [customFitSelected, setCustomFitSelected] = useState(false);
  const [reviewsData, setReviewsData] = useState<ProductReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiFetch<Product>(`/api/products/${slug}`)
      .then((p) => {
        setProduct(p);
        const firstInStock = p.variants.find((v) => v.stockQty > 0) || p.variants[0];
        if (firstInStock) setSelectedVariantId(firstInStock.id);
        return apiFetch<ProductReviewsResponse>(`/api/reviews/product/${p.id}`);
      })
      .then(setReviewsData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Product not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-96 rounded-3xl bg-champagne/60 animate-pulse" />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-maroonRegal">Garment Not Found</h1>
        <p className="text-sm text-espresso/70">{error}</p>
        <Link to="/" className="inline-block px-5 py-2.5 rounded-full bg-emeraldRoyal text-ivory text-sm font-semibold">
          Back to Atelier
        </Link>
      </main>
    );
  }

  const activeVariant: ProductVariant | undefined =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.imageUrl,
    brand: { '@type': 'Brand', name: product.brandName },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: activeVariant ? activeVariant.priceInr : product.basePriceInr,
      availability:
        activeVariant && activeVariant.stockQty > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  if (reviewsData && reviewsData.totalReviews > 0) {
    jsonLd.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: reviewsData.averageRating,
      reviewCount: reviewsData.totalReviews,
    };
    jsonLd.review = reviewsData.reviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.customerName },
      reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
      reviewBody: r.comment,
    }));
  }

  return (
    <>
      <SeoHead
        title={`${product.name} | ZOONIQ — PET FASHION HOUSE`}
        description={product.description}
        canonicalPath={`/product/${product.slug}`}
        image={product.imageUrl}
        type="product"
        jsonLd={jsonLd}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emeraldRoyal hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Atelier Collection
        </Link>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-champagne/50 rounded-3xl overflow-hidden border border-goldBurnished/40">
            <img src={product.imageUrl} alt={product.name} className="w-full h-[460px] object-cover" />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.2em] text-goldBurnished font-bold">
                {product.brandName} · {product.clothStyleName} · {product.collectionName}
              </p>
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-espresso">
                {product.name}
              </h1>
              {reviewsData && reviewsData.totalReviews > 0 && (
                <div className="flex items-center gap-2 pt-1 text-sm">
                  <div className="flex items-center text-goldBurnished">
                    <Star className="w-4 h-4 fill-goldBurnished" />
                    <span className="ml-1 font-bold text-espresso">{reviewsData.averageRating}</span>
                  </div>
                  <span className="text-espresso/60">({reviewsData.totalReviews} verified reviews)</span>
                </div>
              )}
            </div>

            <p className="text-sm text-espresso/80 leading-relaxed">{product.description}</p>

            <div className="grid grid-cols-2 gap-3 text-xs bg-champagne/60 p-4 rounded-2xl border border-goldBurnished/25">
              <div><span className="text-espresso/60">Species:</span> <strong>{product.species}</strong></div>
              <div><span className="text-espresso/60">Occasion:</span> <strong>{product.occasion}</strong></div>
              <div className="col-span-2"><span className="text-espresso/60">Closure:</span> <strong>{product.closureType}</strong></div>
            </div>

            {activeVariant && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-emeraldRoyal">
                    ₹{activeVariant.priceInr.toLocaleString('en-IN')}
                  </span>
                  {activeVariant.stockStatus === 'IN_STOCK' && (
                    <span className="px-3 py-1 rounded-full bg-emeraldRoyal/10 text-emeraldRoyal text-xs font-semibold">
                      In Stock
                    </span>
                  )}
                  {activeVariant.stockStatus === 'LOW_STOCK' && (
                    <span className="px-3 py-1 rounded-full bg-goldBurnished/25 text-espresso text-xs font-bold">
                      Only {activeVariant.stockQty} Left
                    </span>
                  )}
                  {activeVariant.stockStatus === 'OUT_OF_STOCK' && (
                    <span className="px-3 py-1 rounded-full bg-maroonRegal/15 text-maroonRegal text-xs font-bold">
                      Out of Stock
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-2">
                    Select Size ({activeVariant.color})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setCustomFitSelected(false);
                          setSelectedVariantId(v.id);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                          !customFitSelected && activeVariant.id === v.id
                            ? 'bg-emeraldRoyal text-ivory border-emeraldRoyal'
                            : 'bg-ivory border-goldBurnished/35 text-espresso'
                        }`}
                      >
                        {v.size}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCustomFitSelected(true)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                        customFitSelected
                          ? 'bg-maroonRegal text-ivory border-maroonRegal'
                          : 'bg-champagne/60 border-goldBurnished/45 text-maroonRegal hover:bg-maroonRegal/10'
                      }`}
                    >
                      <Scissors className="w-3.5 h-3.5" /> Custom Fit
                    </button>
                  </div>
                </div>

                {customFitSelected ? (
                  <div className="bg-champagne/70 border border-goldBurnished/50 rounded-2xl p-4 space-y-3">
                    <p className="text-xs text-espresso/85 leading-relaxed">
                      <strong>Made-to-Measure Atelier Fit:</strong> Ready-to-wear sizes stay fast-dispatch, while <strong>Custom Fit</strong> tailors this exact design to your pet&apos;s Neck, Chest &amp; Back measurements (5–8 business days).
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/bespoke?clothStyleId=${product.clothStyleId}&occasion=${encodeURIComponent(product.occasion)}&fabric=${encodeURIComponent(`${product.name} (${activeVariant.color})`)}`
                          )
                        }
                        className="flex-1 py-3 px-4 rounded-xl bg-maroonRegal text-ivory text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-maroonRegal/90"
                      >
                        <Scissors className="w-4 h-4" />
                        Enter Custom Measurements
                      </button>
                      <a
                        href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER || '918217052697'}?text=${encodeURIComponent(
                          `Namaste ZOONIQ! I want to order *${product.name}* (${activeVariant.color}) in a Custom Fit size with my pet's measurements.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-3 px-4 rounded-xl bg-emeraldRoyal text-ivory text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-emeraldRoyal/90"
                      >
                        <MessageCircle className="w-4 h-4 text-goldBurnished" />
                        Order via WhatsApp
                      </a>
                    </div>
                  </div>
                ) : activeVariant.stockQty > 0 ? (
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
                    className="w-full py-3.5 rounded-xl bg-emeraldRoyal text-ivory text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-emeraldRoyal/90"
                  >
                    <ShoppingBag className="w-4 h-4 text-goldBurnished" />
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
                    className="w-full py-3.5 rounded-xl bg-maroonRegal text-ivory text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-maroonRegal/90"
                  >
                    <Scissors className="w-4 h-4" />
                    Request Custom Stitch in This Size
                  </button>
                )}

                <p className="text-[11px] text-espresso/65">
                  For pet hygiene, garments follow our{' '}
                  <Link to="/policies/returns" className="underline font-semibold text-maroonRegal">
                    No-Return &amp; Hygiene Policy
                  </Link>{' '}
                  (48-hr exception with unboxing video for damaged/wrong items).
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Verified Reviews & Fit Summary */}
        <section className="bg-champagne/50 border border-goldBurnished/30 rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-emeraldRoyal">
                Verified Pet Parent Reviews
              </h2>
              <p className="text-xs text-espresso/70">
                Only customers with delivered ZOONIQ orders can submit verified reviews.
              </p>
            </div>
            {reviewsData && reviewsData.totalReviews > 0 && (
              <div className="flex flex-wrap gap-3 text-xs">
                <span className="px-3 py-1.5 rounded-full bg-ivory border border-goldBurnished/30">
                  Runs Small: <strong>{reviewsData.fitBreakdown.runsSmall}</strong>
                </span>
                <span className="px-3 py-1.5 rounded-full bg-emeraldRoyal/10 text-emeraldRoyal border border-emeraldRoyal/20">
                  True to Size: <strong>{reviewsData.fitBreakdown.trueToSize}</strong>
                </span>
                <span className="px-3 py-1.5 rounded-full bg-ivory border border-goldBurnished/30">
                  Runs Large: <strong>{reviewsData.fitBreakdown.runsLarge}</strong>
                </span>
              </div>
            )}
          </div>

          {!reviewsData || reviewsData.reviews.length === 0 ? (
            <p className="text-sm text-espresso/70">
              No approved reviews for this garment yet. Delivered your order?{' '}
              <Link to="/track-order" className="text-emeraldRoyal font-semibold underline">
                Rate it from Track Order
              </Link>.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviewsData.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-ivory rounded-2xl p-5 border border-goldBurnished/30 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1 text-goldBurnished">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-goldBurnished" />
                        ))}
                      </div>
                      <p className="font-semibold text-sm mt-1">
                        {rev.customerName} · <span className="text-emeraldRoyal">{rev.petName}</span>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emeraldRoyal/10 text-emeraldRoyal text-[10px] font-bold">
                      <CheckCircle2 className="w-3 h-3" /> {rev.breedName}
                    </span>
                  </div>
                  <p className="text-sm text-espresso/85 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                  <div className="flex items-center justify-between text-[11px] text-espresso/60">
                    <span>Fit: <strong>{rev.fitFeedback.replace(/_/g, ' ')}</strong></span>
                    <span>Verified Purchase</span>
                  </div>
                  {rev.petPhotoUrl && (
                    <img
                      src={assetUrl(rev.petPhotoUrl)}
                      alt={`${rev.petName} wearing ${product.name}`}
                      className="w-24 h-24 object-cover rounded-xl border border-goldBurnished/30"
                    />
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
