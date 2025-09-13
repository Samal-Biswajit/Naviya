'use client';

import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import type { LearningProfile } from '@/lib/learning-profile';

interface OtherOptionsStepProps {
  profile: LearningProfile;
  updateOtherOptions: (data: Partial<LearningProfile['other']>) => void;
}

export default function OtherOptionsStep({ profile, updateOtherOptions }: OtherOptionsStepProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-center mb-2">Anything else we should know?</h2>
      <p className="text-muted-foreground text-center mb-8">These optional settings can further enhance your experience.</p>
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-secondary/50">
          <Label htmlFor="animations-switch" className="cursor-pointer flex-1">I'm sensitive to animations.</Label>
          <Switch
            id="animations-switch"
            checked={profile.other.sensitiveToAnimations}
            onCheckedChange={(checked) => updateOtherOptions({ sensitiveToAnimations: checked })}
          />
        </div>
      </div>
    </div>
  );
}
