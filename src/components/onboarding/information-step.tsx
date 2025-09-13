'use client';

import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Headphones, PlaySquare, Puzzle } from 'lucide-react';
import type { LearningProfile, InformationPreference } from '@/lib/learning-profile';
import { cn } from '@/lib/utils';

interface InformationStepProps {
  profile: LearningProfile;
  updateProfile: (data: { informationPreference: InformationPreference }) => void;
}

const options = [
  { id: 'reading', label: 'Reading Text', icon: BookOpen },
  { id: 'listening', label: 'Listening to Audio', icon: Headphones },
  { id: 'videos', label: 'Watching Videos', icon: PlaySquare },
  { id: 'interactive', label: 'Interactive Exercises', icon: Puzzle },
] as const;

export default function InformationStep({ profile, updateProfile }: InformationStepProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-center mb-2">How do you best understand information?</h2>
      <p className="text-muted-foreground text-center mb-8">This helps us choose the primary content mode for you.</p>
      <div className="grid grid-cols-2 gap-4">
        {options.map((option) => (
          <Button
            key={option.id}
            variant="outline"
            className={cn(
              "h-24 flex-col gap-2 text-base border-2",
              profile.informationPreference === option.id && 'border-primary bg-primary/10'
            )}
            onClick={() => updateProfile({ informationPreference: option.id })}
          >
            <option.icon className="h-8 w-8 mb-1" />
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
