/**
 * Performance Optimization Utilities
 * Provides caching, memoization, and optimization helpers
 */

import { useCallback, useRef, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Simple in-memory cache with TTL support
 */
class MemoryCache<T> {
  private cache: Map<string, { value: T; expiry: number }> = new Map();

  set(key: string, value: T, ttlMs: number = 300000): void {
    // Default TTL: 5 minutes
    const expiry = Date.now() + ttlMs;
    this.cache.set(key, { value, expiry });
  }

  get(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() > cached.expiry) {
      this.cache.delete(key);
      return null;
    }

    return cached.value;
  }

  clear(): void {
    this.cache.clear();
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  size(): number {
    return this.cache.size;
  }
}

/**
 * Global cache instances
 */
export const queryCache = new MemoryCache<any>();
export const imageCache = new MemoryCache<string>();

/**
 * Persistent cache using AsyncStorage
 */
export const persistentCache = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const cached = await AsyncStorage.getItem(`cache:${key}`);
      if (!cached) return null;

      const parsed = JSON.parse(cached);

      // Check expiry
      if (parsed.expiry && Date.now() > parsed.expiry) {
        await AsyncStorage.removeItem(`cache:${key}`);
        return null;
      }

      return parsed.value;
    } catch (error) {
      console.error('Error reading from persistent cache:', error);
      return null;
    }
  },

  async set<T>(key: string, value: T, ttlMs: number = 3600000): Promise<void> {
    // Default TTL: 1 hour
    try {
      const expiry = Date.now() + ttlMs;
      await AsyncStorage.setItem(
        `cache:${key}`,
        JSON.stringify({ value, expiry })
      );
    } catch (error) {
      console.error('Error writing to persistent cache:', error);
    }
  },

  async clear(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache:'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Error clearing persistent cache:', error);
    }
  },

  async delete(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(`cache:${key}`);
    } catch (error) {
      console.error('Error deleting from persistent cache:', error);
    }
  },
};

/**
 * Debounce hook for search and input fields
 */
export function useDebounce<T>(value: T, delayMs: number = 300): T {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delayMs]);

  return debouncedValue;
}

/**
 * Throttle function to limit execution frequency
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limitMs: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function(this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limitMs);
    }
  };
}

/**
 * Hook for throttled callbacks
 */
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  limitMs: number
): (...args: Parameters<T>) => void {
  const throttledFn = useRef(throttle(callback, limitMs));

  return useCallback(
    (...args: Parameters<T>) => {
      throttledFn.current(...args);
    },
    [callback, limitMs]
  );
}

/**
 * Memoized data processor hook
 * Useful for expensive computations on large datasets
 */
export function useMemoizedData<T, R>(
  data: T[],
  processor: (item: T) => R,
  deps: any[] = []
): R[] {
  return useMemo(() => {
    if (!data || data.length === 0) return [];
    return data.map(processor);
  }, [data, ...deps]);
}

/**
 * Batch processing for large operations
 * Splits work into chunks to avoid blocking UI
 */
export async function batchProcess<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  batchSize: number = 10
): Promise<R[]> {
  const results: R[] = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(processor));
    results.push(...batchResults);

    // Allow UI to breathe between batches
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  return results;
}

/**
 * Pagination helper for large lists
 */
export function usePagination<T>(
  items: T[],
  pageSize: number = 20
) {
  const [page, setPage] = React.useState(0);

  const paginatedItems = useMemo(() => {
    const start = 0;
    const end = (page + 1) * pageSize;
    return items.slice(start, end);
  }, [items, page, pageSize]);

  const hasMore = useMemo(() => {
    return (page + 1) * pageSize < items.length;
  }, [items.length, page, pageSize]);

  const loadMore = useCallback(() => {
    if (hasMore) {
      setPage(p => p + 1);
    }
  }, [hasMore]);

  const reset = useCallback(() => {
    setPage(0);
  }, []);

  return {
    items: paginatedItems,
    hasMore,
    loadMore,
    reset,
    page,
    totalPages: Math.ceil(items.length / pageSize),
  };
}

/**
 * Image loading optimization
 * Implements progressive loading and caching
 */
export const imageOptimization = {
  /**
   * Preload images for better UX
   */
  async preload(uris: string[]): Promise<void> {
    // Note: In real implementation, use expo-image or similar
    // This is a placeholder for the concept
    await Promise.all(
      uris.map(async uri => {
        const cached = imageCache.get(uri);
        if (!cached) {
          imageCache.set(uri, uri, 3600000); // 1 hour cache
        }
      })
    );
  },

  /**
   * Get optimized image URI based on screen size
   */
  getOptimizedUri(uri: string, width: number, height: number): string {
    // Placeholder - in real app, use image CDN with resize params
    return uri;
  },
};

/**
 * Data prefetching strategy
 */
export class DataPrefetcher {
  private prefetchQueue: Array<() => Promise<void>> = [];
  private isPrefetching: boolean = false;

  /**
   * Add prefetch task to queue
   */
  add(task: () => Promise<void>): void {
    this.prefetchQueue.push(task);
    this.processPrefetchQueue();
  }

  /**
   * Process prefetch queue
   */
  private async processPrefetchQueue(): Promise<void> {
    if (this.isPrefetching || this.prefetchQueue.length === 0) {
      return;
    }

    this.isPrefetching = true;

    while (this.prefetchQueue.length > 0) {
      const task = this.prefetchQueue.shift();
      if (task) {
        try {
          await task();
        } catch (error) {
          console.error('Prefetch error:', error);
        }
      }

      // Small delay between prefetch tasks
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    this.isPrefetching = false;
  }

  /**
   * Clear prefetch queue
   */
  clear(): void {
    this.prefetchQueue = [];
  }
}

export const globalPrefetcher = new DataPrefetcher();

/**
 * FlatList optimization helpers
 */
export const flatListOptimizations = {
  /**
   * Standard optimized props for FlatList
   */
  getOptimizedProps: (itemHeight?: number) => ({
    removeClippedSubviews: true,
    maxToRenderPerBatch: 10,
    updateCellsBatchingPeriod: 50,
    initialNumToRender: 10,
    windowSize: 10,
    ...(itemHeight && { getItemLayout: (_: any, index: number) => ({
      length: itemHeight,
      offset: itemHeight * index,
      index,
    })}),
  }),

  /**
   * Key extractor helper
   */
  keyExtractor: (item: any, index: number) => {
    return item.id || item._id || `item-${index}`;
  },
};

/**
 * React Query / tRPC optimization helpers
 */
export const queryOptimizations = {
  /**
   * Standard stale time for different data types
   */
  staleTimes: {
    realtime: 0,           // Always fresh
    fast: 30000,           // 30 seconds
    normal: 300000,        // 5 minutes
    slow: 3600000,         // 1 hour
    static: Infinity,      // Never stale
  },

  /**
   * Standard cache time
   */
  cacheTimes: {
    short: 60000,          // 1 minute
    medium: 300000,        // 5 minutes
    long: 3600000,         // 1 hour
    persistent: Infinity,  // Keep forever
  },
};

/**
 * Bundle size optimization helpers
 */
export const bundleOptimizations = {
  /**
   * Lazy import helper
   */
  lazyImport: <T,>(importFn: () => Promise<{ default: T }>) => {
    return React.lazy(importFn);
  },
};

// Import React for hooks
import React from 'react';
