'use client';

import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sun, Contrast, Type, Ear } from 'lucide-react';
import type { LearningProfile, VisualPreference } from '@/lib/learning-profile';
import { cn } from '@/lib/utils';

interface VisualStepProps {
  profile: LearningProfile;
  updateProfile: (data: { visualPreference: VisualPreference }) => void;
}

const options = [
  { id: 'default', label: 'Default', icon: Sun },
  { id: 'highContrast', label: 'High Contrast', icon: Contrast },
  { id: 'largeText', label: 'Larger Text', icon: Type },
  { id: 'ttsFirst', label: 'Text-to-Speech First', icon: Ear },
] as const;

export default function VisualStep({ profile, updateProfile }: VisualStepProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-center mb-2">How do you like to see content?</h2>
      <p className="text-muted-foreground text-center mb-8">We'll set an initial theme for you.</p>
      <div className="grid grid-cols-2 gap-4">
        {options.map((option) => (
          <Button
            key={option.id}
            variant="outline"
            className={cn(
              "h-24 flex-col gap-2 text-base border-2",
              profile.visualPreference === option.id && 'border-primary bg-primary/10'
            )}
            onClick={() => updateProfile({ visualPreference: option.id })}
          >
            <option.icon className="h-8 w-8 mb-1" />
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
