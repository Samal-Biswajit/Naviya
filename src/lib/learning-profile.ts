export type InteractionPreference = 'keyboard' | 'mouse' | 'voice' | 'switch';
export type VisualPreference = 'default' | 'highContrast' | 'largeText' | 'ttsFirst';
export type InformationPreference = 'reading' | 'listening' | 'videos' | 'interactive';

export interface LearningProfile {
  interactionPreference: InteractionPreference;
  visualPreference: VisualPreference;
  informationPreference: InformationPreference;
  other: {
    sensitiveToAnimations: boolean;
    prefersStepByStep: boolean;
    needsSubtitles: boolean;
    enableHapticFeedback: boolean;
  };
}
