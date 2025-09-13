'use client';

import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Keyboard, Mouse, Mic, Accessibility as SwitchControl } from 'lucide-react';
import type { LearningProfile, InteractionPreference } from '@/lib/learning-profile';
import { cn } from '@/lib/utils';

interface InteractionStepProps {
  profile: LearningProfile;
  updateProfile: (data: { interactionPreference: InteractionPreference }) => void;
}

const options = [
  { id: 'keyboard', label: 'Keyboard', icon: Keyboard },
  { id: 'mouse', label: 'Mouse / Touch', icon: Mouse },
  { id: 'voice', label: 'Voice Commands', icon: Mic },
  { id: 'switch', label: 'Switch Control', icon: SwitchControl },
] as const;

export default function InteractionStep({ profile, updateProfile }: InteractionStepProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-center mb-2">How do you prefer to interact?</h2>
      <p className="text-muted-foreground text-center mb-8">This will help us tailor controls and navigation.</p>
      <div className="grid grid-cols-2 gap-4">
        {options.map((option) => (
          <Button
            key={option.id}
            variant="outline"
            className={cn(
              "h-24 flex-col gap-2 text-base border-2",
              profile.interactionPreference === option.id && 'border-primary bg-primary/10'
            )}
            onClick={() => updateProfile({ interactionPreference: option.id })}
          >
            <option.icon className="h-8 w-8 mb-1" />
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
