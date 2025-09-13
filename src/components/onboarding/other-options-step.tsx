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
        <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-secondary/50">
          <Label htmlFor="steps-switch" className="cursor-pointer flex-1">I prefer step-by-step instructions.</Label>
          <Switch
            id="steps-switch"
            checked={profile.other.prefersStepByStep}
            onCheckedChange={(checked) => updateOtherOptions({ prefersStepByStep: checked })}
          />
        </div>
        <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-secondary/50">
          <Label htmlFor="subtitles-switch" className="cursor-pointer flex-1">Show subtitles & sign language.</Label>
          <Switch
            id="subtitles-switch"
            checked={profile.other.needsSubtitles}
            onCheckedChange={(checked) => updateOtherOptions({ needsSubtitles: checked })}
          />
        </div>
        <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-secondary/50">
          <Label htmlFor="haptic-switch" className="cursor-pointer flex-1">Enable haptic feedback.</Label>
          <Switch
            id="haptic-switch"
            checked={profile.other.enableHapticFeedback}
            onCheckedChange={(checked) => updateOtherOptions({ enableHapticFeedback: checked })}
          />
        </div>
      </div>
    </div>
  );
}
