import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ruler, Scissors, Sparkles } from 'lucide-react';
import { fetchBreedsCached, getCachedBreedsSync } from '../api/breeds';
import { BreedProfile } from '../types';
import { slugifyBreed } from '../pages/BreedLandingPage';

type BuildType = 'SLIM' | 'STANDARD' | 'BROAD';

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL'];

function adjustSize(base: string, build: BuildType): string {
  const idx = SIZE_ORDER.indexOf(base);
  if (idx === -1) return base;
  if (build === 'SLIM' && idx > 0) return SIZE_ORDER[idx - 1];
  if (build === 'BROAD' && idx < SIZE_ORDER.length - 1) return SIZE_ORDER[idx + 1];
  return base;
}

export function BreedSizeFinder() {
  const navigate = useNavigate();
  const [breeds, setBreeds] = useState<BreedProfile[]>(() => getCachedBreedsSync());
  const [species, setSpecies] = useState<'DOG' | 'CAT'>('DOG');
  const [selectedBreedId, setSelectedBreedId] = useState<number | ''>(() => {
    const firstDog = getCachedBreedsSync().find((b) => b.species === 'DOG');
    return firstDog ? firstDog.id : '';
  });
  const [build, setBuild] = useState<BuildType>('STANDARD');

  useEffect(() => {
    fetchBreedsCached()
      .then((data) => {
        setBreeds(data);
        setSelectedBreedId((prev) => {
          if (prev !== '') return prev;
          const firstDog = data.find((b) => b.species === 'DOG');
          return firstDog ? firstDog.id : '';
        });
      })
      .catch(() => {});
  }, []);

  const filteredBreeds = breeds.filter((b) => b.species === species);
  const selectedBreed =
    filteredBreeds.find((b) => b.id === selectedBreedId) || filteredBreeds[0] || null;

  const handleSpeciesChange = (next: 'DOG' | 'CAT') => {
    setSpecies(next);
    const first = breeds.find((b) => b.species === next);
    setSelectedBreedId(first ? first.id : '');
  };

  const recommendedSize = selectedBreed ? adjustSize(selectedBreed.defaultSize, build) : 'M';
  const offset = build === 'SLIM' ? -2 : build === 'BROAD' ? 3 : 0;

  const estNeck = selectedBreed
    ? Math.round((selectedBreed.neckCmMin + selectedBreed.neckCmMax) / 2) + offset
    : 32;
  const estChest = selectedBreed
    ? Math.round((selectedBreed.chestCmMin + selectedBreed.chestCmMax) / 2) + offset * 2
    : 50;
  const estBack = selectedBreed
    ? Math.round((selectedBreed.backLengthCmMin + selectedBreed.backLengthCmMax) / 2) + offset
    : 38;

  const handlePrefillBespoke = () => {
    if (!selectedBreed) return;
    const params = new URLSearchParams({
      species: selectedBreed.species,
      breed: selectedBreed.breedName,
      morphologyCut: selectedBreed.morphologyCut,
      preferredSize: recommendedSize,
      neckCm: String(estNeck),
      chestCm: String(estChest),
      backLengthCm: String(estBack),
    });
    navigate(`/bespoke?${params.toString()}`);
  };

  return (
    <section className="bg-champagne/80 border border-goldBurnished/30 rounded-3xl p-6 md:p-8 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-maroonRegal">
            <Ruler className="w-3.5 h-3.5" /> Breed-Based Smart Size Finder
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-emeraldRoyal mt-1">
            Tailored Morphology Fit Calculator
          </h2>
        </div>
        <div className="inline-flex rounded-full bg-ivory p-1 border border-goldBurnished/30 self-start">
          {(['DOG', 'CAT'] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => handleSpeciesChange(sp)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                species === sp
                  ? 'bg-emeraldRoyal text-ivory'
                  : 'text-espresso/70 hover:text-espresso'
              }`}
            >
              {sp === 'DOG' ? 'Dog Breeds' : 'Cat Breeds'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1.5">
              Select Breed
            </label>
            <select
              aria-label="Select Breed"
              value={selectedBreed?.id || ''}
              onChange={(e) => setSelectedBreedId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-goldBurnished/40 text-sm font-medium focus:outline-none focus:border-emeraldRoyal"
            >
              {filteredBreeds.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.breedName} ({b.morphologyCut})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-espresso/70 mb-1.5">
              Body Build
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['SLIM', 'STANDARD', 'BROAD'] as const).map((bType) => (
                <button
                  key={bType}
                  type="button"
                  onClick={() => setBuild(bType)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    build === bType
                      ? 'bg-emeraldRoyal text-ivory border-emeraldRoyal'
                      : 'bg-ivory text-espresso border-goldBurnished/30 hover:border-emeraldRoyal/50'
                  }`}
                >
                  {bType.charAt(0) + bType.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {selectedBreed && (
          <div className="lg:col-span-7 bg-ivory rounded-2xl p-5 border border-goldBurnished/40 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-emeraldRoyal text-ivory">
                <p className="text-[10px] uppercase tracking-wider opacity-80">Recommended</p>
                <p className="font-serif text-2xl font-bold text-goldBurnished">{recommendedSize}</p>
              </div>
              <div className="p-3 rounded-xl bg-champagne/60">
                <p className="text-[10px] uppercase tracking-wider text-espresso/80">Morphology</p>
                <p className="text-xs font-bold text-maroonRegal mt-1">{selectedBreed.morphologyCut}</p>
              </div>
              <div className="p-3 rounded-xl bg-champagne/60">
                <p className="text-[10px] uppercase tracking-wider text-espresso/80">Chest / Neck</p>
                <p className="text-sm font-bold mt-0.5">{estChest} / {estNeck} cm</p>
              </div>
              <div className="p-3 rounded-xl bg-champagne/60">
                <p className="text-[10px] uppercase tracking-wider text-espresso/80">Back Length</p>
                <p className="text-sm font-bold mt-0.5">{estBack} cm</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-goldBurnished/20">
              <div className="text-xs text-espresso/80 space-y-1">
                <p className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-goldBurnished shrink-0 mt-0.5" />
                  <span><strong>Tailor Tip:</strong> {selectedBreed.tailorTip}</span>
                </p>
                <Link
                  to={`/breed/${slugifyBreed(selectedBreed.breedName)}`}
                  className="inline-block text-emeraldRoyal font-semibold hover:underline pl-6"
                >
                  View {selectedBreed.breedName} Size Guide &amp; Outfits →
                </Link>
              </div>
              <button
                type="button"
                onClick={handlePrefillBespoke}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-maroonRegal text-ivory text-xs font-semibold hover:bg-maroonRegal/90 transition-colors"
              >
                <Scissors className="w-3.5 h-3.5" />
                Pre-fill Custom Stitch Form
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
