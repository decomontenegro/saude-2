import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface GuestMedication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  selected: boolean;
}

interface GuestDataContextType {
  guestMedications: GuestMedication[];
  setGuestMedications: (meds: GuestMedication[]) => void;
  hasGuestData: boolean;
  clearGuestData: () => Promise<void>;
  saveGuestData: (meds: GuestMedication[]) => Promise<void>;
}

const GuestDataContext = createContext<GuestDataContextType | undefined>(undefined);

const GUEST_DATA_KEY = '@health_med:guest_medications';

export function GuestDataProvider({ children }: { children: React.ReactNode }) {
  const [guestMedications, setGuestMedicationsState] = useState<GuestMedication[]>([]);

  useEffect(() => {
    loadGuestData();
  }, []);

  const loadGuestData = async () => {
    try {
      const data = await AsyncStorage.getItem(GUEST_DATA_KEY);
      if (data) {
        setGuestMedicationsState(JSON.parse(data));
      }
    } catch (error) {
      console.error('Error loading guest data:', error);
    }
  };

  const saveGuestData = async (meds: GuestMedication[]) => {
    try {
      await AsyncStorage.setItem(GUEST_DATA_KEY, JSON.stringify(meds));
      setGuestMedicationsState(meds);
    } catch (error) {
      console.error('Error saving guest data:', error);
    }
  };

  const setGuestMedications = (meds: GuestMedication[]) => {
    saveGuestData(meds);
  };

  const clearGuestData = async () => {
    try {
      await AsyncStorage.removeItem(GUEST_DATA_KEY);
      setGuestMedicationsState([]);
    } catch (error) {
      console.error('Error clearing guest data:', error);
    }
  };

  const hasGuestData = guestMedications.length > 0;

  return (
    <GuestDataContext.Provider
      value={{
        guestMedications,
        setGuestMedications,
        hasGuestData,
        clearGuestData,
        saveGuestData,
      }}
    >
      {children}
    </GuestDataContext.Provider>
  );
}

export function useGuestData() {
  const context = useContext(GuestDataContext);
  if (context === undefined) {
    throw new Error('useGuestData must be used within a GuestDataProvider');
  }
  return context;
}
