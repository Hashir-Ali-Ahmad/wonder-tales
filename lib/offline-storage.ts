/**
 * IndexedDB-based offline storage for WonderTales.
 * Caches stories locally so children can read them without internet.
 * Zero external dependencies — uses native IndexedDB API.
 */

const DB_NAME = "wondertales-offline";
const DB_VERSION = 1;
const STORE_NAME = "stories";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "_id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export interface CachedStory {
  _id: string;
  title: string;
  content: string;
  moral?: string;
  theme?: string;
  character?: string;
  level?: string;
  language?: string;
  imgUrl?: string;
  createdAt: string;
  cachedAt: number;
}

/**
 * Save a story to IndexedDB for offline access.
 */
export async function cacheStory(story: CachedStory): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put({ ...story, cachedAt: Date.now() });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal: offline caching is best-effort.
  }
}

/**
 * Save multiple stories at once.
 */
export async function cacheStories(stories: CachedStory[]): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    for (const story of stories) {
      store.put({ ...story, cachedAt: Date.now() });
    }
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal.
  }
}

/**
 * Get a single story from IndexedDB.
 */
export async function getCachedStory(id: string): Promise<CachedStory | null> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).get(id);
    return new Promise((resolve) => {
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

/**
 * Get all cached stories.
 */
export async function getAllCachedStories(): Promise<CachedStory[]> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    return new Promise((resolve) => {
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

/**
 * Get set of cached story IDs (for showing offline badges).
 */
export async function getCachedStoryIds(): Promise<Set<string>> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAllKeys();
    return new Promise((resolve) => {
      request.onsuccess = () => resolve(new Set(request.result.map(String)));
      request.onerror = () => resolve(new Set());
    });
  } catch {
    return new Set();
  }
}
