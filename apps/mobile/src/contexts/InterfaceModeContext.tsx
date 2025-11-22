import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { InterfaceMode } from '@health-med/ui';

interface InterfaceModeContextData {
  /** Current interface mode */
  interfaceMode: InterfaceMode;
  /** Set interface mode */
  setInterfaceMode: (mode: InterfaceMode) => void;
  /** Check if current mode */
  isDefault: boolean;
  isSimple: boolean;
  isCaregiver: boolean;
}

const InterfaceModeContext = createContext<InterfaceModeContextData>({} as InterfaceModeContextData);

const STORAGE_KEY = '@health-med:interface-mode';

interface InterfaceModeProviderProps {
  children: ReactNode;
}

export const InterfaceModeProvider: React.FC<InterfaceModeProviderProps> = ({ children }) => {
  const [interfaceMode, setInterfaceModeState] = useState<InterfaceMode>('default');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved interface mode from AsyncStorage
  useEffect(() => {
    loadSavedMode();
  }, []);

  const loadSavedMode = async () => {
    try {
      const savedMode = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedMode === 'default' || savedMode === 'simple' || savedMode === 'caregiver') {
        setInterfaceModeState(savedMode);
      }
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading interface mode:', error);
      setIsLoaded(true);
    }
  };

  const setInterfaceMode = async (mode: InterfaceMode) => {
    try {
      setInterfaceModeState(mode);
      await AsyncStorage.setItem(STORAGE_KEY, mode);
    } catch (error) {
      console.error('Error saving interface mode:', error);
    }
  };

  // Don't render children until mode is loaded
  if (!isLoaded) {
    return null;
  }

  return (
    <InterfaceModeContext.Provider
      value={{
        interfaceMode,
        setInterfaceMode,
        isDefault: interfaceMode === 'default',
        isSimple: interfaceMode === 'simple',
        isCaregiver: interfaceMode === 'caregiver',
      }}
    >
      {children}
    </InterfaceModeContext.Provider>
  );
};

export const useInterfaceMode = (): InterfaceModeContextData => {
  const context = useContext(InterfaceModeContext);
  if (!context) {
    throw new Error('useInterfaceMode must be used within InterfaceModeProvider');
  }
  return context;
};
