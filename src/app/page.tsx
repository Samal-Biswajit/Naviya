
'use client';

import { useState, useEffect } from 'react';
import NaviyaApp from '@/components/naviya-app';
import OnboardingWizard from '@/components/onboarding/onboarding-wizard';
import type { LearningProfile } from '@/lib/learning-profile';

export default function Home() {
  const [learningProfile, setLearningProfile] = useState<LearningProfile | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const savedProfile = localStorage.getItem('learningProfile');
    if (savedProfile) {
      setLearningProfile(JSON.parse(savedProfile));
    }
  }, []);

  const handleOnboardingComplete = (profile: LearningProfile) => {
    localStorage.setItem('learningProfile', JSON.stringify(profile));
    setLearningProfile(profile);
  };

  const handleReset = () => {
    localStorage.removeItem('learningProfile');
    setLearningProfile(null);
  }

  if (!isClient) {
    return null; // or a loading spinner
  }

  return learningProfile ? (
    <NaviyaApp learningProfile={learningProfile} onResetProfile={handleReset} />
  ) : (
    <OnboardingWizard onComplete={handleOnboardingComplete} />
  );
}
