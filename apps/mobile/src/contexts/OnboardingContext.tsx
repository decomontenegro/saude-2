import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { InterfaceMode } from '@health-med/ui';

type CareProfileRole = 'caregiver' | 'patient' | 'both';
type ReminderWindow = 'manha' | 'tarde' | 'noite' | 'personalizado';
type ReminderChannel = 'push' | 'email' | 'whatsapp';
type MedicationMethod = 'ocr' | 'manual' | 'chat';

interface OnboardingWizardState {
  profileRole?: CareProfileRole;
  householdSize?: number;
  patientName?: string;
  patientRelation?: string;
  reminderWindow?: ReminderWindow;
  reminderChannel?: ReminderChannel;
  interfaceMode?: InterfaceMode;
  medicationMethod?: MedicationMethod;
  medicationConfirmed: boolean;
  completed: boolean;
}

interface OnboardingContextData {
  // Main onboarding (first time user)
  hasSeenMainOnboarding: boolean;
  setHasSeenMainOnboarding: (value: boolean) => void;
  showMainOnboarding: () => void;
  completeMainOnboarding: () => void;

  // Feature tours
  hasSeenFeatureTour: (featureId: string) => boolean;
  markFeatureTourAsSeen: (featureId: string) => void;
  showFeatureTour: (featureId: string) => void;
  resetAllOnboarding: () => void;

  // Current tour state
  currentTour: string | null;
  setCurrentTour: (tourId: string | null) => void;

  // Wizard state
  wizardState: OnboardingWizardState;
  updateWizardState: (data: Partial<OnboardingWizardState>) => void;
  completeWizard: () => void;
  markMedicationConfirmed: () => void;
  resetWizard: () => void;
  isWizardComplete: boolean;
  shouldShowProgressCard: boolean;
}

const OnboardingContext = createContext<OnboardingContextData>({} as OnboardingContextData);

const STORAGE_KEYS = {
  MAIN_ONBOARDING: '@health-med:onboarding:main',
  FEATURE_TOURS: '@health-med:onboarding:features',
  WIZARD_STATE: '@health-med:onboarding:wizard',
};

const DEFAULT_WIZARD_STATE: OnboardingWizardState = {
  medicationConfirmed: false,
  completed: false,
};

interface OnboardingProviderProps {
  children: ReactNode;
}

export const OnboardingProvider: React.FC<OnboardingProviderProps> = ({ children }) => {
  const [hasSeenMainOnboarding, setHasSeenMainOnboardingState] = useState(false);
  const [seenFeatureTours, setSeenFeatureTours] = useState<Set<string>>(new Set());
  const [currentTour, setCurrentTour] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [wizardState, setWizardState] = useState<OnboardingWizardState>(DEFAULT_WIZARD_STATE);

  // Load onboarding state from AsyncStorage
  useEffect(() => {
    loadOnboardingState();
  }, []);

  const loadOnboardingState = async () => {
    try {
      const [mainOnboarding, featureTours, savedWizardState] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.MAIN_ONBOARDING),
        AsyncStorage.getItem(STORAGE_KEYS.FEATURE_TOURS),
        AsyncStorage.getItem(STORAGE_KEYS.WIZARD_STATE),
      ]);

      if (mainOnboarding === 'true') {
        setHasSeenMainOnboardingState(true);
      }

      if (featureTours) {
        const tours = JSON.parse(featureTours) as string[];
        setSeenFeatureTours(new Set(tours));
      }

      if (savedWizardState) {
        const parsedState = JSON.parse(savedWizardState) as OnboardingWizardState;
        setWizardState({
          ...DEFAULT_WIZARD_STATE,
          ...parsedState,
        });
      }

      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading onboarding state:', error);
      setIsLoaded(true);
    }
  };

  const setHasSeenMainOnboarding = async (value: boolean) => {
    try {
      setHasSeenMainOnboardingState(value);
      await AsyncStorage.setItem(STORAGE_KEYS.MAIN_ONBOARDING, value.toString());
    } catch (error) {
      console.error('Error saving main onboarding state:', error);
    }
  };

  const showMainOnboarding = () => {
    setCurrentTour('main');
  };

  const completeMainOnboarding = async () => {
    await setHasSeenMainOnboarding(true);
    setCurrentTour(null);
  };

  const hasSeenFeatureTour = (featureId: string): boolean => {
    return seenFeatureTours.has(featureId);
  };

  const markFeatureTourAsSeen = async (featureId: string) => {
    try {
      const updatedTours = new Set(seenFeatureTours);
      updatedTours.add(featureId);
      setSeenFeatureTours(updatedTours);

      await AsyncStorage.setItem(
        STORAGE_KEYS.FEATURE_TOURS,
        JSON.stringify(Array.from(updatedTours))
      );
    } catch (error) {
      console.error('Error saving feature tour state:', error);
    }
  };

  const showFeatureTour = (featureId: string) => {
    if (!hasSeenFeatureTour(featureId)) {
      setCurrentTour(featureId);
    }
  };

  const persistWizardState = async (updatedState: OnboardingWizardState) => {
    try {
      setWizardState(updatedState);
      await AsyncStorage.setItem(STORAGE_KEYS.WIZARD_STATE, JSON.stringify(updatedState));
    } catch (error) {
      console.error('Error saving onboarding wizard state:', error);
    }
  };

  const updateWizardState = (data: Partial<OnboardingWizardState>) => {
    const updated = { ...wizardState, ...data };
    void persistWizardState(updated);
  };

  const completeWizard = () => {
    if (!wizardState.completed) {
      void persistWizardState({ ...wizardState, completed: true });
    }
  };

  const markMedicationConfirmed = () => {
    if (!wizardState.medicationConfirmed) {
      void persistWizardState({ ...wizardState, medicationConfirmed: true });
    }
  };

  const resetWizard = async () => {
    try {
      setWizardState(DEFAULT_WIZARD_STATE);
      await AsyncStorage.removeItem(STORAGE_KEYS.WIZARD_STATE);
    } catch (error) {
      console.error('Error resetting onboarding wizard state:', error);
    }
  };

  const isWizardComplete = wizardState.completed;
  const shouldShowProgressCard = wizardState.completed && !wizardState.medicationConfirmed;

  const resetAllOnboarding = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.MAIN_ONBOARDING,
        STORAGE_KEYS.FEATURE_TOURS,
        STORAGE_KEYS.WIZARD_STATE,
      ]);
      setHasSeenMainOnboardingState(false);
      setSeenFeatureTours(new Set());
      setCurrentTour(null);
      setWizardState(DEFAULT_WIZARD_STATE);
    } catch (error) {
      console.error('Error resetting onboarding:', error);
    }
  };

  // Don't render children until onboarding state is loaded
  if (!isLoaded) {
    return null;
  }

  return (
    <OnboardingContext.Provider
      value={{
        hasSeenMainOnboarding,
        setHasSeenMainOnboarding,
        showMainOnboarding,
        completeMainOnboarding,
        hasSeenFeatureTour,
        markFeatureTourAsSeen,
        showFeatureTour,
        resetAllOnboarding,
        currentTour,
        setCurrentTour,
        wizardState,
        updateWizardState,
        completeWizard,
        markMedicationConfirmed,
        resetWizard,
        isWizardComplete,
        shouldShowProgressCard,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = (): OnboardingContextData => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within OnboardingProvider');
  }
  return context;
};
