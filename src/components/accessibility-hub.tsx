'use client';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Settings2, Accessibility, Pilcrow } from 'lucide-react';

interface AccessibilityHubProps {
  isHighContrast: boolean;
  setIsHighContrast: (value: boolean) => void;
  isLargeText: boolean;
  setIsLargeText: (value: boolean) => void;
  isReadableFont: boolean;
  setIsReadableFont: (value: boolean) => void;
}

export default function AccessibilityHub({ isHighContrast, setIsHighContrast, isLargeText, setIsLargeText, isReadableFont, setIsReadableFont }: AccessibilityHubProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Popover>
        <PopoverTrigger asChild>
          <Button size="icon" className="rounded-full w-16 h-16 bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-transform hover:scale-110 active:scale-100">
            <Accessibility className="h-8 w-8" />
            <span className="sr-only">Accessibility Settings</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 mr-2">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none flex items-center gap-2"><Settings2 className="w-5 h-5"/> Accessibility Hub</h4>
              <p className="text-sm text-muted-foreground">Adjust display settings for your comfort.</p>
            </div>
            <div className="grid gap-4 pt-2">
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary">
                <Label htmlFor="high-contrast-mode" className="cursor-pointer">High Contrast Mode</Label>
                <Switch id="high-contrast-mode" checked={isHighContrast} onCheckedChange={setIsHighContrast} />
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary">
                <Label htmlFor="large-text-mode" className="cursor-pointer">Large Text Mode</Label>
                <Switch id="large-text-mode" checked={isLargeText} onCheckedChange={setIsLargeText} />
              </div>
               <div className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary">
                <Label htmlFor="readable-font-mode" className="cursor-pointer flex items-center gap-2"><Pilcrow className="w-4 h-4" /> Readable Font</Label>
                <Switch id="readable-font-mode" checked={isReadableFont} onCheckedChange={setIsReadableFont} />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
