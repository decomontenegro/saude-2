import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ALL_PALETTES,
  getPaletteById,
  ColorPalette,
  serenityPalette,
} from '@health-med/ui/src/theme/palettes';

interface ThemeContextData {
  /** Current color palette */
  palette: ColorPalette;
  /** Set color palette by ID */
  setPalette: (paletteId: string) => void;
  /** All available palettes */
  availablePalettes: ColorPalette[];
  /** Quick access to colors */
  colors: ColorPalette['colors'];
}

const ThemeContext = createContext<ThemeContextData>({} as ThemeContextData);

const STORAGE_KEY = '@health-med:theme-palette';

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [palette, setPaletteState] = useState<ColorPalette>(serenityPalette);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved palette from AsyncStorage
  useEffect(() => {
    loadSavedPalette();
  }, []);

  const loadSavedPalette = async () => {
    try {
      const savedPaletteId = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedPaletteId) {
        const loadedPalette = getPaletteById(savedPaletteId);
        setPaletteState(loadedPalette);
      }
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading theme palette:', error);
      setIsLoaded(true);
    }
  };

  const setPalette = async (paletteId: string) => {
    try {
      const newPalette = getPaletteById(paletteId);
      setPaletteState(newPalette);
      await AsyncStorage.setItem(STORAGE_KEY, paletteId);
    } catch (error) {
      console.error('Error saving theme palette:', error);
    }
  };

  // Don't render children until palette is loaded
  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        palette,
        setPalette,
        availablePalettes: ALL_PALETTES,
        colors: palette.colors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextData => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
