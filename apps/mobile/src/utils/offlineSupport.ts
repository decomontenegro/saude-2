/**
 * Offline Support Utilities
 * Provides offline-first capabilities with sync queue and local storage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { networkStatus } from './errorHandling';

/**
 * Sync queue item
 */
export interface SyncQueueItem {
  id: string;
  type: 'create' | 'update' | 'delete';
  resource: string; // e.g., 'medication', 'medicationLog'
  data: any;
  timestamp: number;
  attempts: number;
  lastError?: string;
}

/**
 * Offline data storage
 */
const STORAGE_KEYS = {
  SYNC_QUEUE: '@health-med:sync-queue',
  OFFLINE_DATA: '@health-med:offline-data',
  LAST_SYNC: '@health-med:last-sync',
};

/**
 * Sync Queue Manager
 */
class SyncQueueManager {
  private queue: SyncQueueItem[] = [];
  private isProcessing: boolean = false;
  private listeners: Array<(queue: SyncQueueItem[]) => void> = [];

  /**
   * Initialize and load queue from storage
   */
  async initialize(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      if (stored) {
        this.queue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading sync queue:', error);
    }
  }

  /**
   * Add item to sync queue
   */
  async add(item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'attempts'>): Promise<void> {
    const queueItem: SyncQueueItem = {
      ...item,
      id: `sync-${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
      attempts: 0,
    };

    this.queue.push(queueItem);
    await this.save();
    this.notifyListeners();

    // Try to process immediately if online
    if (await networkStatus.isOnline()) {
      this.process();
    }
  }

  /**
   * Get all items in queue
   */
  getAll(): SyncQueueItem[] {
    return [...this.queue];
  }

  /**
   * Get queue size
   */
  size(): number {
    return this.queue.length;
  }

  /**
   * Clear queue
   */
  async clear(): Promise<void> {
    this.queue = [];
    await this.save();
    this.notifyListeners();
  }

  /**
   * Remove item from queue
   */
  async remove(id: string): Promise<void> {
    this.queue = this.queue.filter(item => item.id !== id);
    await this.save();
    this.notifyListeners();
  }

  /**
   * Process sync queue
   */
  async process(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    // Check if online
    if (!(await networkStatus.isOnline())) {
      console.log('Offline - skipping sync queue processing');
      return;
    }

    this.isProcessing = true;

    const itemsToProcess = [...this.queue];

    for (const item of itemsToProcess) {
      try {
        await this.processItem(item);
        await this.remove(item.id);
      } catch (error) {
        console.error('Error processing sync item:', error);

        // Increment attempts
        const index = this.queue.findIndex(i => i.id === item.id);
        if (index !== -1) {
          this.queue[index].attempts++;
          this.queue[index].lastError = (error as Error).message;

          // Remove if too many failed attempts
          if (this.queue[index].attempts >= 5) {
            console.warn('Removing sync item after 5 failed attempts:', item);
            await this.remove(item.id);
          } else {
            await this.save();
          }
        }
      }
    }

    this.isProcessing = false;
    this.notifyListeners();

    // Update last sync timestamp
    await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, Date.now().toString());
  }

  /**
   * Process individual sync item
   */
  private async processItem(item: SyncQueueItem): Promise<void> {
    // This would integrate with your tRPC client
    // For now, we'll just log
    console.log('Processing sync item:', item);

    // Example implementation:
    // switch (item.type) {
    //   case 'create':
    //     await trpc[item.resource].create.mutate(item.data);
    //     break;
    //   case 'update':
    //     await trpc[item.resource].update.mutate(item.data);
    //     break;
    //   case 'delete':
    //     await trpc[item.resource].delete.mutate({ id: item.data.id });
    //     break;
    // }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  /**
   * Save queue to storage
   */
  private async save(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Error saving sync queue:', error);
    }
  }

  /**
   * Subscribe to queue changes
   */
  subscribe(listener: (queue: SyncQueueItem[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.queue));
  }
}

export const syncQueue = new SyncQueueManager();

/**
 * Offline data manager
 */
export const offlineData = {
  /**
   * Save data for offline access
   */
  async save<T>(key: string, data: T): Promise<void> {
    try {
      const storageKey = `${STORAGE_KEYS.OFFLINE_DATA}:${key}`;
      await AsyncStorage.setItem(storageKey, JSON.stringify({
        data,
        timestamp: Date.now(),
      }));
    } catch (error) {
      console.error('Error saving offline data:', error);
    }
  },

  /**
   * Get offline data
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const storageKey = `${STORAGE_KEYS.OFFLINE_DATA}:${key}`;
      const stored = await AsyncStorage.getItem(storageKey);

      if (!stored) return null;

      const parsed = JSON.parse(stored);
      return parsed.data;
    } catch (error) {
      console.error('Error getting offline data:', error);
      return null;
    }
  },

  /**
   * Check if data exists offline
   */
  async has(key: string): Promise<boolean> {
    const data = await this.get(key);
    return data !== null;
  },

  /**
   * Delete offline data
   */
  async delete(key: string): Promise<void> {
    try {
      const storageKey = `${STORAGE_KEYS.OFFLINE_DATA}:${key}`;
      await AsyncStorage.removeItem(storageKey);
    } catch (error) {
      console.error('Error deleting offline data:', error);
    }
  },

  /**
   * Clear all offline data
   */
  async clear(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const offlineKeys = keys.filter(key => key.startsWith(STORAGE_KEYS.OFFLINE_DATA));
      await AsyncStorage.multiRemove(offlineKeys);
    } catch (error) {
      console.error('Error clearing offline data:', error);
    }
  },
};

/**
 * Offline-first data fetcher
 * Returns cached data immediately, then fetches fresh data
 */
export async function offlineFirst<T>(
  cacheKey: string,
  fetchFn: () => Promise<T>,
  options: {
    maxAgeMs?: number;
    forceFresh?: boolean;
  } = {}
): Promise<{ data: T; isStale: boolean }> {
  const { maxAgeMs = 300000, forceFresh = false } = options; // Default: 5 minutes

  // Try to get cached data
  if (!forceFresh) {
    const cached = await offlineData.get<{ data: T; timestamp: number }>(cacheKey);

    if (cached) {
      const age = Date.now() - cached.timestamp;
      const isStale = age > maxAgeMs;

      // Return cached data immediately
      if (!isStale || !(await networkStatus.isOnline())) {
        return { data: cached.data, isStale };
      }
    }
  }

  // Fetch fresh data
  try {
    const freshData = await fetchFn();

    // Save to cache
    await offlineData.save(cacheKey, {
      data: freshData,
      timestamp: Date.now(),
    });

    return { data: freshData, isStale: false };
  } catch (error) {
    // If fetch fails and we have cached data, return it
    const cached = await offlineData.get<{ data: T; timestamp: number }>(cacheKey);
    if (cached) {
      console.warn('Using stale cache due to fetch error:', error);
      return { data: cached.data, isStale: true };
    }

    // No cached data and fetch failed
    throw error;
  }
}

/**
 * Initialize offline support
 */
export async function initializeOfflineSupport(): Promise<void> {
  // Initialize sync queue
  await syncQueue.initialize();

  // Set up network listener to auto-sync when connection is restored
  networkStatus.subscribe(async (isConnected) => {
    if (isConnected) {
      console.log('Connection restored - processing sync queue');
      await syncQueue.process();
    }
  });

  // Process any pending items
  if (await networkStatus.isOnline()) {
    await syncQueue.process();
  }
}

/**
 * Get last sync timestamp
 */
export async function getLastSyncTime(): Promise<number | null> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
    return stored ? parseInt(stored, 10) : null;
  } catch (error) {
    console.error('Error getting last sync time:', error);
    return null;
  }
}

/**
 * Hook for using offline-first data
 */
export function useOfflineFirst<T>(
  cacheKey: string,
  fetchFn: () => Promise<T>,
  options?: {
    maxAgeMs?: number;
    enabled?: boolean;
  }
) {
  const [data, setData] = React.useState<T | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isStale, setIsStale] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);

  const { maxAgeMs = 300000, enabled = true } = options || {};

  React.useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const loadData = async () => {
      try {
        setIsLoading(true);
        const result = await offlineFirst(cacheKey, fetchFn, { maxAgeMs });

        if (!cancelled) {
          setData(result.data);
          setIsStale(result.isStale);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err as Error);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [cacheKey, enabled]);

  const refetch = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await offlineFirst(cacheKey, fetchFn, { maxAgeMs, forceFresh: true });
      setData(result.data);
      setIsStale(result.isStale);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [cacheKey, fetchFn, maxAgeMs]);

  return {
    data,
    isLoading,
    isStale,
    error,
    refetch,
  };
}

import React from 'react';
