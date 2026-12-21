import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Scissors, Upload, Sparkles, CheckCircle2, MessageCircle } from 'lucide-react';
import { apiFetch } from '../api/client';
import { fetchBreedsCached, getCachedBreedsSync } from '../api/breeds';
import { BreedProfile, CatalogFilters, CustomOrderDto } from '../types';
import { SeoHead } from '../components/SeoHead';

export function BespokePage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<CatalogFilters | null>(null);
  const [breeds, setBreeds] = useState<BreedProfile[]>(() => getCachedBreedsSync());

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState<'DOG' | 'CAT'>(
    (searchParams.get('species') as 'DOG' | 'CAT') || 'DOG'
  );
  const [breed, setBreed] = useState(searchParams.get('breed') || 'Pug');
  const [morphologyCut, setMorphologyCut] = useState(
    searchParams.get('morphologyCut') || 'BARREL'
  );
  const [clothStyleId, setClothStyleId] = useState(
    searchParams.get('clothStyleId') || ''
  );
  const [neckCm, setNeckCm] = useState(Number(searchParams.get('neckCm')) || 34);
  const [chestCm, setChestCm] = useState(Number(searchParams.get('chestCm')) || 52);
  const [backLengthCm, setBackLengthCm] = useState(
    Number(searchParams.get('backLengthCm')) || 33
  );
  const [preferredSize, setPreferredSize] = useState(
    searchParams.get('preferredSize') || 'M'
  );
  const [embroideryText, setEmbroideryText] = useState('');
  const [fabricColorPreference, setFabricColorPreference] = useState(
    searchParams.get('fabric') || 'Royal Emerald Silk & Burnished Gold'
  );
  const [occasion, setOccasion] = useState(
    searchParams.get('occasion') || 'Diwali'
  );
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<CustomOrderDto | null>(null);

  useEffect(() => {
    apiFetch<CatalogFilters>('/api/catalog/filters').then((f) => {
      setFilters(f);
      if (!clothStyleId && f.clothStyles.length > 0) {
        setClothStyleId(String(f.clothStyles[0].id));
      }
    });
    fetchBreedsCached().then(setBreeds).catch(() => {});
  }, [clothStyleId]);

  const selectedStyle = filters?.clothStyles.find((s) => String(s.id) === clothStyleId);

  const handlePhotoChange = (file: File | null) => {
    setError(null);
    if (!file) {
      setPhoto(null);
      setPhotoPreview(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPEG, PNG, or WebP images are accepted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleBreedSelect = (breedName: string) => {
    setBreed(breedName);
    const match = breeds.find((b) => b.breedName === breedName);
    if (match) {
      setMorphologyCut(match.morphologyCut);
      setPreferredSize(match.defaultSize);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const formData = new FormData();
      const payload = {
        customerName,
        customerPhone,
        customerEmail,
        petName,
        species,
        breed,
        morphologyCut,
        clothStyleId: Number(clothStyleId),
        neckCm: Number(neckCm),
        chestCm: Number(chestCm),
        backLengthCm: Number(backLengthCm),
        preferredSize,
        embroideryText,
        fabricColorPreference,
        occasion,
        policyAccepted,
      };
      formData.append(
        'order',
        new Blob([JSON.stringify(payload)], { type: 'application/json' })
      );
      if (photo) {
        formData.append('photo', photo);
      }
      const res = await apiFetch<CustomOrderDto>('/api/custom-orders', {
        method: 'POST',
        body: formData,
      });
      setCreatedTicket(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit bespoke request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Bespoke Atelier & Custom Stitching | ZOONIQ — PET FASHION HOUSE"
        description="Commission custom-tailored pet sherwanis, Banarasi lehengas, and tuxedos with exact breed measurements and pet-name embroidery."
        canonicalPath="/bespoke"
      />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-maroonRegal">
          <Scissors className="w-3.5 h-3.5" /> ZOONIQ Bespoke Atelier
        </span>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-emeraldRoyal mt-1">
          Custom Design &amp; Tailored Stitching
        </h1>
        <p className="text-sm text-espresso/75 mt-2">
          Provide your pet’s exact measurements, breed morphology, embroidery initials, and inspiration photo. Watch your live ZOONIQ Tailoring Ticket update below.
        </p>
      </div>

      {createdTicket ? (
        <div className="bg-champagne/70 border-2 border-goldBurnished rounded-3xl p-8 max-w-2xl space-y-4">
          <div className="flex items-center gap-2 text-emeraldRoyal">
            <CheckCircle2 className="w-6 h-6" />
            <h2 className="font-serif text-2xl font-bold">Bespoke Ticket Commissioned!</h2>
          </div>
          <p className="text-sm">
            Ticket Number:{' '}
            <span className="font-mono font-bold text-emeraldRoyal">{createdTicket.ticketNumber}</span>
          </p>
          <p className="text-sm">
            Estimated Atelier Quote: <strong>₹{createdTicket.estimatedPriceInr.toLocaleString('en-IN')}</strong>
          </p>
          <p className="text-xs text-espresso/75">
            Our master tailor will review {createdTicket.petName}&apos;s measurements and reach out on WhatsApp. Track progress anytime on the Track Order page using your ticket number &amp; phone.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-champagne/60 border border-goldBurnished/30 rounded-3xl p-6 md:p-8 space-y-5"
          >
            {error && (
              <div className="p-3 rounded-xl bg-maroonRegal/10 border border-maroonRegal/30 text-maroonRegal text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name"
                className="px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <input
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="WhatsApp Phone"
                className="px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <input
                required
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Email"
                className="px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="Pet Name (e.g. Nawab)"
                className="px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
              <select
                aria-label="Pet Species"
                value={species}
                onChange={(e) => setSpecies(e.target.value as 'DOG' | 'CAT')}
                className="px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              >
                <option value="DOG">Dog</option>
                <option value="CAT">Cat</option>
              </select>
              <select
                aria-label="Pet Breed"
                value={breed}
                onChange={(e) => handleBreedSelect(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              >
                {breeds
                  .filter((b) => b.species === species)
                  .map((b) => (
                    <option key={b.id} value={b.breedName}>
                      {b.breedName}
                    </option>
                  ))}
                <option value="Mixed / Custom">Mixed / Custom</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                  Cloth Style
                </label>
                <select
                  aria-label="Cloth Style"
                  value={clothStyleId}
                  onChange={(e) => setClothStyleId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
                >
                  {filters?.clothStyles.map((cs) => (
                    <option key={cs.id} value={cs.id}>
                      {cs.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                  Morphology Cut
                </label>
                <select
                  aria-label="Morphology Cut"
                  value={morphologyCut}
                  onChange={(e) => setMorphologyCut(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
                >
                  <option value="BARREL">BARREL (Pug/Bulldog)</option>
                  <option value="LONG_BACK">LONG_BACK (Dachshund)</option>
                  <option value="DEEP_CHEST">DEEP_CHEST (Golden/Indie)</option>
                  <option value="TOY">TOY (Shih Tzu/Pom)</option>
                  <option value="FELINE_AGILE">FELINE_AGILE (Silent Snaps)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                  Base Size
                </label>
                <select
                  aria-label="Base Size"
                  value={preferredSize}
                  onChange={(e) => setPreferredSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
                >
                  {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                  Neck (cm)
                </label>
                <input
                  aria-label="Neck in centimeters"
                  type="number"
                  min={10}
                  required
                  value={neckCm}
                  onChange={(e) => setNeckCm(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                  Chest (cm)
                </label>
                <input
                  aria-label="Chest in centimeters"
                  type="number"
                  min={15}
                  required
                  value={chestCm}
                  onChange={(e) => setChestCm(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                  Back Length (cm)
                </label>
                <input
                  aria-label="Back Length in centimeters"
                  type="number"
                  min={15}
                  required
                  value={backLengthCm}
                  onChange={(e) => setBackLengthCm(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                  Pet-Name Embroidery (Optional)
                </label>
                <input
                  aria-label="Pet-Name Embroidery"
                  maxLength={40}
                  value={embroideryText}
                  onChange={(e) => setEmbroideryText(e.target.value)}
                  placeholder="e.g. NAWAB in Gold Zari"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                  Occasion
                </label>
                <input
                  aria-label="Occasion"
                  required
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  placeholder="Diwali / Shaadi / Haldi"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                Fabric &amp; Color Preference
              </label>
              <input
                aria-label="Fabric and Color Preference"
                required
                value={fabricColorPreference}
                onChange={(e) => setFabricColorPreference(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-goldBurnished/30 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-espresso/70 mb-1">
                Pet / Design Inspiration Photo (JPEG, PNG, WebP · Max 5 MB)
              </label>
              <label className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-goldBurnished/50 bg-ivory cursor-pointer hover:border-emeraldRoyal text-sm">
                <Upload className="w-4 h-4 text-emeraldRoyal" />
                <span>{photo ? photo.name : 'Upload reference photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handlePhotoChange(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-espresso/85 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={policyAccepted}
                onChange={(e) => setPolicyAccepted(e.target.checked)}
                className="mt-0.5 accent-emeraldRoyal w-4 h-4 shrink-0"
              />
              <span>
                I have checked my pet&apos;s measurements and agree to ZOONIQ&apos;s{' '}
                <Link to="/policies/returns" className="text-maroonRegal font-semibold underline">
                  No-Return &amp; Hygiene Policy
                </Link>.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting || !policyAccepted}
              className="w-full py-3 rounded-xl bg-emeraldRoyal text-ivory font-semibold text-sm hover:bg-emeraldRoyal/90 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Submitting to Master Tailor...' : 'Submit Bespoke Stitching Request'}
            </button>

            <a
              href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER || '918217052697'}?text=${encodeURIComponent(
                `Namaste ZOONIQ Atelier! 🐾✨\nI'd like a custom-stitched ${selectedStyle?.name || 'outfit'} for ${petName || 'my pet'} (${breed}, ${morphologyCut}).\nMeasurements: Neck ${neckCm}cm, Chest ${chestCm}cm, Back ${backLengthCm}cm\nPalette: ${fabricColorPreference}\nOccasion: ${occasion}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-xl bg-champagne border border-goldBurnished/50 text-emeraldRoyal font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-champagne/80 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Prefer WhatsApp? Send Custom Request Directly
            </a>
          </form>

          {/* Live ZOONIQ Tailoring Ticket Preview */}
          <aside className="lg:col-span-5 bg-emeraldRoyal text-ivory rounded-3xl p-6 md:p-8 border-2 border-goldBurnished space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-goldBurnished/30 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-champagne font-bold">
                  ZOONIQ TAILORING TICKET
                </p>
                <h2 className="font-serif text-2xl font-bold mt-0.5">
                  {petName || 'Your Pet'}&apos;s Atelier Pattern
                </h2>
              </div>
              <Sparkles className="w-6 h-6 text-goldBurnished" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-ivory/10 rounded-xl p-3">
                <p className="opacity-70">Silhouette</p>
                <p className="font-semibold text-sm mt-0.5">{selectedStyle?.name || 'Sherwani'}</p>
              </div>
              <div className="bg-ivory/10 rounded-xl p-3">
                <p className="opacity-70">Morphology Cut</p>
                <p className="font-semibold text-sm mt-0.5">{morphologyCut}</p>
              </div>
              <div className="bg-ivory/10 rounded-xl p-3">
                <p className="opacity-70">Breed &amp; Size</p>
                <p className="font-semibold text-sm mt-0.5">{breed} ({preferredSize})</p>
              </div>
              <div className="bg-ivory/10 rounded-xl p-3">
                <p className="opacity-70">Measurements</p>
                <p className="font-semibold text-sm mt-0.5">
                  N {neckCm} · C {chestCm} · B {backLengthCm} cm
                </p>
              </div>
            </div>

            <div className="bg-ivory/10 rounded-xl p-3 text-xs space-y-1">
              <p><strong className="text-champagne">Fabric &amp; Palette:</strong> {fabricColorPreference}</p>
              <p><strong className="text-champagne">Occasion:</strong> {occasion}</p>
              {embroideryText && (
                <p><strong className="text-champagne">Embroidery Monogram:</strong> &ldquo;{embroideryText}&rdquo;</p>
              )}
            </div>

            {photoPreview && (
              <img
                src={photoPreview}
                alt="Reference preview"
                className="w-full h-40 object-cover rounded-xl border border-goldBurnished/40"
              />
            )}
          </aside>
        </div>
      )}
    </main>
    </>
  );
}
