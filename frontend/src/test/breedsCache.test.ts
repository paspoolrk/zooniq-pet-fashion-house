import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockBreeds = [
  {
    id: 1,
    species: 'DOG' as const,
    breedName: 'Golden Retriever',
    morphologyCut: 'Deep-Chest Barrel',
    defaultSize: 'XL',
    neckCmMin: 42,
    neckCmMax: 48,
    chestCmMin: 72,
    chestCmMax: 82,
    backLengthCmMin: 55,
    backLengthCmMax: 64,
    tailorTip: 'Allow chest ease.',
  },
];

describe('breeds cache helper', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  it('fetches once for concurrent callers and populates localStorage cache', async () => {
    const apiFetchMock = vi.fn().mockResolvedValue(mockBreeds);
    vi.doMock('../api/client', () => ({
      apiFetch: apiFetchMock,
    }));

    const { fetchBreedsCached, getCachedBreedsSync } = await import('../api/breeds');
    expect(getCachedBreedsSync()).toEqual([]);

    const [res1, res2] = await Promise.all([fetchBreedsCached(), fetchBreedsCached()]);
    expect(apiFetchMock).toHaveBeenCalledTimes(1);
    expect(res1).toEqual(mockBreeds);
    expect(res2).toEqual(mockBreeds);
    expect(getCachedBreedsSync()).toEqual(mockBreeds);
  });

  it('hydrates synchronously from localStorage on cold memory', async () => {
    localStorage.setItem('zooniq_breeds_cache_v1', JSON.stringify(mockBreeds));
    vi.doMock('../api/client', () => ({
      apiFetch: vi.fn(),
    }));

    const { getCachedBreedsSync } = await import('../api/breeds');
    expect(getCachedBreedsSync()).toEqual(mockBreeds);
  });
});
