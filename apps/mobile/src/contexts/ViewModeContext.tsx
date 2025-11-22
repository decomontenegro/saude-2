import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ViewMode = 'compact' | 'expanded';

interface ViewModeContextData {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
  isCompact: boolean;
  isExpanded: boolean;
}

const ViewModeContext = createContext<ViewModeContextData>({} as ViewModeContextData);

const STORAGE_KEY = '@health-med:view-mode';

interface ViewModeProviderProps {
  children: ReactNode;
}

export const ViewModeProvider: React.FC<ViewModeProviderProps> = ({ children }) => {
  const [viewMode, setViewModeState] = useState<ViewMode>('expanded');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load view mode from AsyncStorage
  useEffect(() => {
    loadViewMode();
  }, []);

  const loadViewMode = async () => {
    try {
      const savedMode = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedMode === 'compact' || savedMode === 'expanded') {
        setViewModeState(savedMode);
      }
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading view mode:', error);
      setIsLoaded(true);
    }
  };

  const setViewMode = async (mode: ViewMode) => {
    try {
      setViewModeState(mode);
      await AsyncStorage.setItem(STORAGE_KEY, mode);
    } catch (error) {
      console.error('Error saving view mode:', error);
    }
  };

  const toggleViewMode = () => {
    const newMode: ViewMode = viewMode === 'compact' ? 'expanded' : 'compact';
    setViewMode(newMode);
  };

  // Don't render children until view mode is loaded
  if (!isLoaded) {
    return null;
  }

  return (
    <ViewModeContext.Provider
      value={{
        viewMode,
        setViewMode,
        toggleViewMode,
        isCompact: viewMode === 'compact',
        isExpanded: viewMode === 'expanded',
      }}
    >
      {children}
    </ViewModeContext.Provider>
  );
};

export const useViewMode = (): ViewModeContextData => {
  const context = useContext(ViewModeContext);
  if (!context) {
    throw new Error('useViewMode must be used within ViewModeProvider');
  }
  return context;
};
