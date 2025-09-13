
'use client';
import { useState } from 'react';
import type { LearningProfile } from '@/lib/learning-profile';
import InteractionStep from './interaction-step';
import VisualStep from './visual-step';
import InformationStep from './information-step';
import OtherOptionsStep from './other-options-step';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';

interface OnboardingWizardProps {
  onComplete: (profile: LearningProfile) => void;
}

const steps = ['interaction', 'visual', 'information', 'other'];
const totalSteps = steps.length;

export default function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [profile, setProfile] = useState<LearningProfile>({
    interactionPreference: 'mouse',
    visualPreference: 'default',
    informationPreference: 'reading',
    other: {
      sensitiveToAnimations: false,
    },
  });

  const updateProfile = (data: Partial<LearningProfile>) => {
    setProfile(prev => ({ ...prev, ...data }));
  };
  
  const updateOtherOptions = (data: Partial<LearningProfile['other']>) => {
    setProfile(prev => ({ ...prev, other: { ...prev.other, ...data } }));
  };

  const nextStep = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(s => s + 1);
    } else {
      onComplete(profile);
    }
  };
  const prevStep = () => currentStep > 0 && setCurrentStep(s => s - 1);

  const renderStep = () => {
    switch (steps[currentStep]) {
      case 'interaction':
        return <InteractionStep profile={profile} updateProfile={updateProfile} />;
      case 'visual':
        return <VisualStep profile={profile} updateProfile={updateProfile} />;
      case 'information':
        return <InformationStep profile={profile} updateProfile={updateProfile} />;
      case 'other':
        return <OtherOptionsStep profile={profile} updateOtherOptions={updateOtherOptions} />;
      default:
        return null;
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0
    })
  };

  const [direction, setDirection] = useState(1);

  const handleNext = () => {
    setDirection(1);
    nextStep();
  };

  const handlePrev = () => {
    setDirection(-1);
    prevStep();
  };

  const StepWrapper = profile.other.sensitiveToAnimations ? 'div' : motion.div;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl shadow-2xl border-2 border-primary/10 overflow-hidden">
        <div className="p-6">
           <h1 className="text-3xl font-black text-primary text-center mb-2">Welcome to Naviya</h1>
           <p className="text-center text-muted-foreground mb-6">Let's personalize your learning experience.</p>
           <Progress value={(currentStep + 1) / totalSteps * 100} className="w-full mb-8 h-3" />
        </div>
        
        <div className="relative flex flex-col items-center justify-center min-h-[280px] px-6">
          <AnimatePresence initial={false} custom={direction}>
            <StepWrapper
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: 'spring', stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 }
              }}
              className="w-full"
            >
              {renderStep()}
            </StepWrapper>
          </AnimatePresence>
        </div>

        <div className="flex justify-between p-6 bg-secondary/30 border-t mt-8">
          <Button variant="outline" onClick={handlePrev} disabled={currentStep === 0}>
            Previous
          </Button>
          <Button onClick={handleNext}>
            {currentStep === totalSteps - 1 ? 'Finish Setup' : 'Next'}
          </Button>
        </div>
      </Card>
    </div>
  );
}

    