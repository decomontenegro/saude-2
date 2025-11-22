import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY_PREFIX = '@health-med:tooltips:';

export interface UseContextualTooltipOptions {
  /** Unique ID for this tooltip */
  id: string;
  /** Show tooltip automatically on mount if not dismissed */
  autoShow?: boolean;
  /** Delay before showing tooltip (ms) */
  delay?: number;
}

export const useContextualTooltip = ({
  id,
  autoShow = true,
  delay = 500,
}: UseContextualTooltipOptions) => {
  const [hasBeenShown, setHasBeenShown] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  const storageKey = `${STORAGE_KEY_PREFIX}${id}`;

  // Load shown state from AsyncStorage
  useEffect(() => {
    loadShownState();
  }, [id]);

  // Auto-show tooltip if enabled and not previously shown
  useEffect(() => {
    if (!loading && !hasBeenShown && autoShow) {
      const timer = setTimeout(() => {
        setVisible(true);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [loading, hasBeenShown, autoShow, delay]);

  const loadShownState = async () => {
    try {
      const value = await AsyncStorage.getItem(storageKey);
      if (value === 'true') {
        setHasBeenShown(true);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error loading tooltip state:', error);
      setLoading(false);
    }
  };

  const show = () => {
    setVisible(true);
  };

  const hide = async (markAsShown = true) => {
    setVisible(false);
    if (markAsShown && !hasBeenShown) {
      await dismiss();
    }
  };

  const dismiss = async () => {
    try {
      await AsyncStorage.setItem(storageKey, 'true');
      setHasBeenShown(true);
    } catch (error) {
      console.error('Error saving tooltip state:', error);
    }
  };

  const reset = async () => {
    try {
      await AsyncStorage.removeItem(storageKey);
      setHasBeenShown(false);
    } catch (error) {
      console.error('Error resetting tooltip:', error);
    }
  };

  return {
    /** Whether the tooltip is currently visible */
    visible,
    /** Whether the tooltip has been shown/dismissed before */
    hasBeenShown,
    /** Whether the state is still loading from storage */
    loading,
    /** Show the tooltip */
    show,
    /** Hide the tooltip (optionally mark as shown) */
    hide,
    /** Permanently dismiss the tooltip */
    dismiss,
    /** Reset the tooltip state (for debugging/settings) */
    reset,
  };
};
