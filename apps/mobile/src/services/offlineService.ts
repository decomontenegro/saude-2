/**
 * Offline Support Service
 * Handles offline data persistence and synchronization
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { analyticsService } from './analyticsService';

const OFFLINE_QUEUE_KEY = '@health-med:offline-queue';
const OFFLINE_DATA_PREFIX = '@health-med:offline:';

export interface OfflineAction {
  id: string;
  type: string;
  payload: any;
  timestamp: number;
  retryCount: number;
}

export const offlineService = {
  /**
   * Check if device is online
   */
  async isOnline(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected === true && state.isInternetReachable === true;
  },

  /**
   * Add listener for network status changes
   */
  onNetworkStatusChange(callback: (isOnline: boolean) => void): () => void {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const isOnline = state.isConnected === true && state.isInternetReachable === true;
      callback(isOnline);

      // Track network status changes
      analyticsService.track('Network Status Changed', {
        is_online: isOnline,
        connection_type: state.type,
      });
    });

    return unsubscribe;
  },

  /**
   * Save data for offline access
   */
  async saveOfflineData<T>(key: string, data: T): Promise<void> {
    try {
      const fullKey = `${OFFLINE_DATA_PREFIX}${key}`;
      await AsyncStorage.setItem(fullKey, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save offline data:', error);
    }
  },

  /**
   * Get offline data
   */
  async getOfflineData<T>(key: string): Promise<T | null> {
    try {
      const fullKey = `${OFFLINE_DATA_PREFIX}${key}`;
      const data = await AsyncStorage.getItem(fullKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get offline data:', error);
      return null;
    }
  },

  /**
   * Remove offline data
   */
  async removeOfflineData(key: string): Promise<void> {
    try {
      const fullKey = `${OFFLINE_DATA_PREFIX}${key}`;
      await AsyncStorage.removeItem(fullKey);
    } catch (error) {
      console.error('Failed to remove offline data:', error);
    }
  },

  /**
   * Queue action for later execution when online
   */
  async queueAction(type: string, payload: any): Promise<void> {
    try {
      const queue = await this.getOfflineQueue();

      const action: OfflineAction = {
        id: `${Date.now()}-${Math.random()}`,
        type,
        payload,
        timestamp: Date.now(),
        retryCount: 0,
      };

      queue.push(action);
      await this.saveOfflineQueue(queue);

      analyticsService.track('Offline Action Queued', {
        action_type: type,
        queue_length: queue.length,
      });
    } catch (error) {
      console.error('Failed to queue offline action:', error);
    }
  },

  /**
   * Get offline action queue
   */
  async getOfflineQueue(): Promise<OfflineAction[]> {
    try {
      const data = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get offline queue:', error);
      return [];
    }
  },

  /**
   * Save offline action queue
   */
  async saveOfflineQueue(queue: OfflineAction[]): Promise<void> {
    try {
      await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Failed to save offline queue:', error);
    }
  },

  /**
   * Process offline queue
   * Call this when device comes back online
   */
  async processOfflineQueue(
    handler: (action: OfflineAction) => Promise<void>
  ): Promise<{ successful: number; failed: number }> {
    const queue = await this.getOfflineQueue();

    if (queue.length === 0) {
      return { successful: 0, failed: 0 };
    }

    console.log(`Processing ${queue.length} offline actions...`);

    let successful = 0;
    let failed = 0;
    const remainingQueue: OfflineAction[] = [];

    for (const action of queue) {
      try {
        await handler(action);
        successful++;
        console.log(`✅ Processed offline action: ${action.type}`);
      } catch (error) {
        console.error(`❌ Failed to process offline action: ${action.type}`, error);
        failed++;

        // Retry logic: keep in queue if retry count < 3
        if (action.retryCount < 3) {
          remainingQueue.push({
            ...action,
            retryCount: action.retryCount + 1,
          });
        } else {
          // Max retries reached, discard
          console.warn(`Discarding action after 3 retries: ${action.type}`);
        }
      }
    }

    // Save remaining queue
    await this.saveOfflineQueue(remainingQueue);

    // Track results
    analyticsService.track('Offline Queue Processed', {
      successful,
      failed,
      remaining: remainingQueue.length,
    });

    return { successful, failed };
  },

  /**
   * Clear offline queue
   */
  async clearOfflineQueue(): Promise<void> {
    try {
      await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
    } catch (error) {
      console.error('Failed to clear offline queue:', error);
    }
  },

  /**
   * Cache API response for offline access
   */
  async cacheAPIResponse(endpoint: string, response: any): Promise<void> {
    await this.saveOfflineData(`api:${endpoint}`, {
      data: response,
      cachedAt: Date.now(),
    });
  },

  /**
   * Get cached API response
   */
  async getCachedAPIResponse<T>(
    endpoint: string,
    maxAge: number = 3600000 // 1 hour default
  ): Promise<T | null> {
    const cached = await this.getOfflineData<{ data: T; cachedAt: number }>(`api:${endpoint}`);

    if (!cached) return null;

    // Check if cache is still valid
    if (Date.now() - cached.cachedAt > maxAge) {
      // Cache expired
      await this.removeOfflineData(`api:${endpoint}`);
      return null;
    }

    return cached.data;
  },

  /**
   * Get storage usage
   */
  async getStorageUsage(): Promise<{
    offlineData: number;
    queueSize: number;
    totalKeys: number;
  }> {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const offlineKeys = allKeys.filter((key) => key.startsWith(OFFLINE_DATA_PREFIX));
      const queue = await this.getOfflineQueue();

      return {
        offlineData: offlineKeys.length,
        queueSize: queue.length,
        totalKeys: allKeys.length,
      };
    } catch (error) {
      console.error('Failed to get storage usage:', error);
      return { offlineData: 0, queueSize: 0, totalKeys: 0 };
    }
  },

  /**
   * Clear all offline data
   */
  async clearAllOfflineData(): Promise<void> {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const offlineKeys = allKeys.filter((key) => key.startsWith(OFFLINE_DATA_PREFIX));
      await AsyncStorage.multiRemove(offlineKeys);
      await this.clearOfflineQueue();

      console.log(`Cleared ${offlineKeys.length} offline data entries`);
    } catch (error) {
      console.error('Failed to clear offline data:', error);
    }
  },
};

/**
 * Hook for using network status in components
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = React.useState(true);
  const [isChecking, setIsChecking] = React.useState(true);

  React.useEffect(() => {
    // Check initial status
    offlineService.isOnline().then((online) => {
      setIsOnline(online);
      setIsChecking(false);
    });

    // Listen for changes
    const unsubscribe = offlineService.onNetworkStatusChange((online) => {
      setIsOnline(online);
    });

    return unsubscribe;
  }, []);

  return { isOnline, isChecking };
}

/**
 * Hook for offline-first data fetching
 */
export function useOfflineFirst<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: {
    cacheMaxAge?: number;
    refetchOnMount?: boolean;
  } = {}
) {
  const { cacheMaxAge = 3600000, refetchOnMount = true } = options;
  const { isOnline } = useNetworkStatus();

  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (isOnline) {
        // Fetch from network
        const freshData = await fetcher();
        setData(freshData);

        // Cache for offline access
        await offlineService.saveOfflineData(key, freshData);
      } else {
        // Use cached data
        const cachedData = await offlineService.getOfflineData<T>(key);
        if (cachedData) {
          setData(cachedData);
        } else {
          throw new Error('No cached data available');
        }
      }
    } catch (err) {
      setError(err as Error);

      // Try to use cached data as fallback
      const cachedData = await offlineService.getOfflineData<T>(key);
      if (cachedData) {
        setData(cachedData);
      }
    } finally {
      setLoading(false);
    }
  }, [key, fetcher, isOnline]);

  React.useEffect(() => {
    if (refetchOnMount) {
      fetchData();
    }
  }, [fetchData, refetchOnMount]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    isOnline,
  };
}

import React from 'react';
