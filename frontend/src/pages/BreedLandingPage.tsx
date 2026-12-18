import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Scissors, Sparkles, Ruler, ArrowLeft } from 'lucide-react';
import { apiFetch } from '../api/client';
import { fetchBreedsCached, getCachedBreedsSync } from '../api/breeds';
import { BreedProfile, Product } from '../types';
import { SeoHead } from '../components/SeoHead';

export function slugifyBreed(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function BreedLandingPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const cachedMatch = getCachedBreedsSync().find((b) => slugifyBreed(b.breedName) === slug) || null;
  const [breed, setBreed] = useState<BreedProfile | null>(cachedMatch);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(!cachedMatch);

  useEffect(() => {
    const initialMatch = getCachedBreedsSync().find((b) => slugifyBreed(b.breedName) === slug) || null;
    if (initialMatch) {
      setBreed(initialMatch);
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetchBreedsCached()
      .then((all) => {
        const match = all.find((b) => slugifyBreed(b.breedName) === slug) || null;
        setBreed(match);
        if (match && !initialMatch) {
          return apiFetch<Product[]>(`/api/products?species=${match.species}`);
        }
        return null;
      })
      .then((prods) => {
        if (prods) setProducts(prods);
      })
      .catch(() => {
        if (!initialMatch) setBreed(null);
      })
      .finally(() => setLoading(false));

    if (initialMatch) {
      apiFetch<Product[]>(`/api/products?species=${initialMatch.species}`)
        .then((prods) => setProducts(prods || []))
        .catch(() => {});
    }
  }, [slug]);

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-72 rounded-3xl bg-champagne/60 animate-pulse" />
      </main>
    );
  }

  if (!breed) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-maroonRegal">Breed Guide Not Found</h1>
        <Link to="/" className="inline-block px-5 py-2.5 rounded-full bg-emeraldRoyal text-ivory text-sm font-semibold">
          Explore All Couture
        </Link>
      </main>
    );
  }

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://zooniq.store';

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Atelier', item: `${origin}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: breed.species === 'DOG' ? 'Shop Dogs' : 'Shop Cats',
          item: `${origin}/${breed.species === 'DOG' ? 'dogs' : 'cats'}`,
        },
        { '@type': 'ListItem', position: 3, name: breed.breedName, item: `${origin}/breed/${slug}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `What size clothes fit a ${breed.breedName}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Most ${breed.breedName} pets wear ZOONIQ size ${breed.defaultSize} (${breed.morphologyCut} cut) with chest ${breed.chestCmMin}-${breed.chestCmMax} cm and back length ${breed.backLengthCmMin}-${breed.backLengthCmMax} cm.`,
          },
        },
        {
          '@type': 'Question',
          name: `Can I order custom-stitched ethnic wear for my ${breed.breedName}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Yes, ZOONIQ's Bespoke Atelier tailors Banarasi sherwanis, lehenga-capes, and kurtas to your ${breed.breedName}'s exact neck, chest, and back measurements.`,
          },
        },
      ],
    },
  ];

  const avgNeck = Math.round((breed.neckCmMin + breed.neckCmMax) / 2);
  const avgChest = Math.round((breed.chestCmMin + breed.chestCmMax) / 2);
  const avgBack = Math.round((breed.backLengthCmMin + breed.backLengthCmMax) / 2);

  return (
    <>
      <SeoHead
        title={`${breed.breedName} Clothes, Sherwanis & Size Guide | ZOONIQ — PET FASHION HOUSE`}
        description={`Shop breed-tailored outfits for ${breed.breedName} (${breed.morphologyCut} cut, recommended size ${breed.defaultSize}). ${breed.tailorTip}`}
        canonicalPath={`/breed/${slug}`}
        jsonLd={jsonLd}
      />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emeraldRoyal hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Atelier
        </Link>

        <section className="bg-gradient-to-br from-emeraldRoyal via-[#0B3327] to-[#061E17] text-ivory rounded-3xl p-7 md:p-10 border border-goldBurnished/45 space-y-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-goldBurnished">
            <Ruler className="w-4 h-4" /> {breed.species} Morphology Fit Guide
          </span>
          <h1 className="font-serif text-3xl md:text-5xl font-bold">
            {breed.breedName} Couture &amp; Size Guide
          </h1>
          <p className="text-sm md:text-base text-ivory/85 max-w-2xl">{breed.tailorTip}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-ivory/10 rounded-2xl p-4">
              <p className="text-[11px] uppercase opacity-75">Default Size</p>
              <p className="font-serif text-2xl font-bold text-goldBurnished">{breed.defaultSize}</p>
            </div>
            <div className="bg-ivory/10 rounded-2xl p-4">
              <p className="text-[11px] uppercase opacity-75">Morphology Cut</p>
              <p className="text-sm font-bold mt-1">{breed.morphologyCut}</p>
            </div>
            <div className="bg-ivory/10 rounded-2xl p-4">
              <p className="text-[11px] uppercase opacity-75">Chest Range</p>
              <p className="text-sm font-bold mt-1">{breed.chestCmMin}–{breed.chestCmMax} cm</p>
            </div>
            <div className="bg-ivory/10 rounded-2xl p-4">
              <p className="text-[11px] uppercase opacity-75">Back Length</p>
              <p className="text-sm font-bold mt-1">{breed.backLengthCmMin}–{breed.backLengthCmMax} cm</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/bespoke?species=${breed.species}&breed=${encodeURIComponent(breed.breedName)}&morphologyCut=${breed.morphologyCut}&preferredSize=${breed.defaultSize}&neckCm=${avgNeck}&chestCm=${avgChest}&backLengthCm=${avgBack}`
              )
            }
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-goldBurnished text-espresso text-sm font-bold hover:opacity-95"
          >
            <Scissors className="w-4 h-4" /> Commission Custom Stitch for {breed.breedName}
          </button>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-emeraldRoyal flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-goldBurnished" /> Recommended Outfits for {breed.breedName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <Link
                key={p.id}
                to={`/product/${p.slug}`}
                className="bg-champagne/40 border border-goldBurnished/30 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
              >
                <img src={p.imageUrl} alt={p.name} loading="lazy" className="w-full h-56 object-cover" />
                <div className="p-4 space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-goldBurnished font-bold">
                    {p.brandName} · {p.occasion}
                  </p>
                  <h3 className="font-serif text-lg font-bold text-espresso">{p.name}</h3>
                  <p className="text-sm font-bold text-emeraldRoyal">From ₹{p.basePriceInr.toLocaleString('en-IN')}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
