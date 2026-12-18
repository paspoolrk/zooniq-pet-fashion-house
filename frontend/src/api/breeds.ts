import { apiFetch } from './client';
import { BreedProfile } from '../types';

const BREEDS_CACHE_KEY = 'zooniq_breeds_cache_v1';
let inMemoryBreeds: BreedProfile[] | null = null;
let inFlightBreedsRequest: Promise<BreedProfile[]> | null = null;

export function getCachedBreedsSync(): BreedProfile[] {
  if (inMemoryBreeds && inMemoryBreeds.length > 0) {
    return inMemoryBreeds;
  }
  try {
    const raw = localStorage.getItem(BREEDS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      inMemoryBreeds = parsed;
      return parsed;
    }
  } catch {
    // Ignore storage access errors (e.g. private mode / SSR)
  }
  return [];
}

export function fetchBreedsCached(): Promise<BreedProfile[]> {
  if (inFlightBreedsRequest) {
    return inFlightBreedsRequest;
  }
  inFlightBreedsRequest = apiFetch<BreedProfile[]>('/api/breeds')
    .then((data) => {
      inMemoryBreeds = data;
      try {
        localStorage.setItem(BREEDS_CACHE_KEY, JSON.stringify(data));
      } catch {
        // Ignore quota/storage errors
      }
      return data;
    })
    .finally(() => {
      inFlightBreedsRequest = null;
    });
  return inFlightBreedsRequest;
}
