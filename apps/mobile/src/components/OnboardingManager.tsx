import React from 'react';
import { OnboardingTour } from './OnboardingTour';
import { useOnboarding } from '../contexts/OnboardingContext';
import { ONBOARDING_STEPS, FEATURE_TOURS } from '../config/onboarding-steps';

/**
 * OnboardingManager
 *
 * Centralized component that manages which onboarding tour to show.
 * It listens to the OnboardingContext and renders the appropriate tour.
 */
export const OnboardingManager: React.FC = () => {
  const {
    currentTour,
    setCurrentTour,
    completeMainOnboarding,
    markFeatureTourAsSeen,
  } = useOnboarding();

  if (!currentTour) {
    return null;
  }

  // Main onboarding tour
  if (currentTour === 'main') {
    return (
      <OnboardingTour
        visible={true}
        steps={ONBOARDING_STEPS}
        onComplete={completeMainOnboarding}
        onSkip={completeMainOnboarding}
      />
    );
  }

  // Feature-specific tours
  const featureTourSteps = FEATURE_TOURS[currentTour];
  if (featureTourSteps) {
    return (
      <OnboardingTour
        visible={true}
        steps={featureTourSteps}
        onComplete={() => {
          markFeatureTourAsSeen(currentTour);
          setCurrentTour(null);
        }}
        onSkip={() => {
          markFeatureTourAsSeen(currentTour);
          setCurrentTour(null);
        }}
      />
    );
  }

  return null;
};
