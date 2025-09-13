
'use client';
import { forwardRef, useImperativeHandle, useState, useRef, useEffect } from 'react';
import type { Course } from '@/lib/course-data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrainCircuit, Loader2, Play, Bot, Mic, Square, Volume2, MicOff, Settings, PanelLeftClose, PanelRightOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateAudioSummary } from '@/ai/flows/generate-audio-summary';
import { ScrollArea } from './ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface MainContentProps {
  selectedCourse: Course | null;
  activeView: 'text' | 'slides' | 'audio';
  setActiveView: (view: 'text' | 'slides' | 'audio') => void;
  onTutorRequest: () => void;
  onResetProfile: () => void;
  isListening: boolean;
  onToggleListening: () => void;
  isVoicePreference: boolean;
  browserSupportsSpeechRecognition: boolean;
  isZenMode: boolean;
  onToggleZenMode: () => void;
  audioCache: Record<string, string>;
  setAudioCache: (cache: Record<string, string>) => void;
  onToggleSidebar?: () => void;
}

export type MainContentHandle = {
  readAloud: () => void;
};

const MainContent = forwardRef<MainContentHandle, MainContentProps>(({ 
  selectedCourse, 
  activeView, 
  setActiveView, 
  onTutorRequest,
  onResetProfile,
  isListening,
  onToggleListening,
  isVoicePreference,
  browserSupportsSpeechRecognition,
  isZenMode,
  onToggleZenMode,
  audioCache,
  setAudioCache,
  onToggleSidebar
}, ref) => {
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setAudioState('idle');
    };
  }, [selectedCourse]);

  const handlePrimaryListenClick = () => {
    if (activeView !== 'audio') {
      setActiveView('audio');
    }
    setTimeout(() => {
      handlePlayPause();
    }, 100);
  };


  const handlePlayPause = async () => {
    if (audioState === 'playing') {
      audioRef.current?.pause();
      setAudioState('idle');
      return;
    }

    if (audioState === 'loading' || !selectedCourse) return;
    
    if (audioRef.current && audioRef.current.src && audioRef.current.paused) {
      audioRef.current.play();
      setAudioState('playing');
      return;
    }

    if (audioCache[selectedCourse.id]) {
      const audio = new Audio(audioCache[selectedCourse.id]);
      audioRef.current = audio;
      audio.play();
      setAudioState('playing');
      toast({ title: "Audio is playing", description: "Playing cached summary." });
      audio.addEventListener('ended', () => setAudioState('idle'));
      return;
    }

    setAudioState('loading');
    try {
      const { audioSummary } = await generateAudioSummary({ text: selectedCourse.audioSummaryText });
      
      setAudioCache({ ...audioCache, [selectedCourse.id]: audioSummary });

      const audio = new Audio(audioSummary);
      audioRef.current = audio;
      audio.play();
      setAudioState('playing');
      toast({ title: "Audio is playing", description: "Summary is being read aloud." });

      const onEnd = () => {
        setAudioState('idle');
      };
      audio.addEventListener('ended', onEnd);
    } catch (error: any) {
      console.error('Error generating audio summary:', error);
      let errorMessage = 'Could not generate or play audio summary.';
      if (error?.message?.includes('429')) {
        errorMessage = 'Audio generation quota exceeded for today. Please try again tomorrow.';
      }
      toast({
        variant: 'destructive',
        title: 'Audio Error',
        description: errorMessage,
      });
      setAudioState('idle');
    }
  };

  useImperativeHandle(ref, () => ({
    readAloud: () => {
       if (selectedCourse) {
         handlePrimaryListenClick();
       }
    },
  }));

  const WelcomeCard = () => (
    <div className="flex h-full items-center justify-center p-4 sm:p-8">
      <Card className="w-full max-w-2xl text-center shadow-lg border-2 border-dashed">
        <CardHeader>
          <CardTitle className="text-2xl sm:text-3xl font-bold font-headline flex items-center justify-center gap-3">
            <BrainCircuit className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
            Welcome to Naviya
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-base sm:text-lg text-muted-foreground">Select a course from the sidebar to begin your learning journey, or ask Naviya a general question.</p>
           <Button onClick={onTutorRequest} className="shrink-0 mt-6">
            <Bot className="mr-2 h-5 w-5" />
            Ask Naviya AI
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <ScrollArea className="h-screen">
      <div className="p-4 md:p-8">
        <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
          <div className='flex items-center gap-2'>
            <Button onClick={onToggleSidebar} variant="outline" size="icon" className="md:hidden" aria-label="Toggle Sidebar">
                <PanelRightOpen />
            </Button>
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                       <Button onClick={onToggleZenMode} variant="outline" size="icon" className="hidden md:inline-flex" aria-label={isZenMode ? 'Exit Zen Mode' : 'Enter Zen Mode'}>
                          {isZenMode ? <PanelRightOpen /> : <PanelLeftClose />}
                       </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                       <p>Toggle Zen Mode (Z)</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            {selectedCourse && <h2 className="text-2xl md:text-4xl font-bold font-headline">{selectedCourse.title}</h2>}
          </div>
          <div className="flex gap-2 items-center flex-shrink-0">
             {isVoicePreference && browserSupportsSpeechRecognition && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button onClick={onToggleListening} variant={isListening ? 'destructive' : 'outline'} size="icon" aria-label={isListening ? 'Stop listening' : 'Start listening'}>
                        {isListening ? <MicOff /> : <Mic />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-medium">Voice Commands</p>
                    <ul className="list-disc list-inside text-xs text-muted-foreground">
                      <li>"Read aloud" (R)</li>
                      <li>"Open tutor" (A)</li>
                    </ul>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {selectedCourse && (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button onClick={handlePrimaryListenClick} variant="outline" size="icon" aria-label="Read Aloud" disabled={!selectedCourse}>
                          <Volume2 />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Read Aloud (R)</p></TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <Button onClick={onTutorRequest} className="shrink-0">
                    <Bot className="mr-2 h-5 w-5" />
                    Ask Naviya AI <span className="text-sm font-medium text-muted-foreground ml-1 hidden md:inline">(A)</span>
                </Button>
              </>
            )}
             <Button onClick={onResetProfile} variant="outline" size="icon" aria-label="Reset Profile">
                <Settings />
            </Button>
          </div>
        </div>

        {!selectedCourse ? <WelcomeCard /> : (
          <>
            <Tabs value={activeView} onValueChange={(value) => setActiveView(value as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="text">Full Text <span className="hidden md:inline-block ml-1">(T)</span></TabsTrigger>
                <TabsTrigger value="slides">Slides <span className="hidden md:inline-block ml-1">(S)</span></TabsTrigger>
                <TabsTrigger value="audio">Audio <span className="hidden md:inline-block ml-1">(R)</span></TabsTrigger>
              </TabsList>
              <TabsContent value="text" className="mt-4">
                <Card>
                  <CardContent className="p-6 text-base leading-relaxed text-foreground/90 prose">
                    {selectedCourse.fullText}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="slides" className="mt-4">
                <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {selectedCourse.slidesContent.map((slide, index) => (
                    <Card key={index} className="flex flex-col">
                      <CardHeader>
                        <CardTitle>{slide.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="flex-grow">
                        <ul className="list-disc space-y-2 pl-5 text-foreground/90">
                          {slide.points.map((point, pIndex) => (
                            <li key={pIndex}>{point}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="audio" className="mt-4">
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle>Audio Summary</CardTitle>
                    <CardDescription>Listen to a short summary of the course content.</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center gap-4 p-8">
                    <Mic className="h-16 w-16 text-primary" />
                    <p className="text-muted-foreground italic max-w-prose">"{selectedCourse.audioSummaryText}"</p>
                    <Button onClick={handlePlayPause} size="lg" className="min-w-[200px] bg-accent hover:bg-accent/90 text-accent-foreground" disabled={!selectedCourse}>
                      {audioState === 'loading' && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                      {audioState !== 'loading' && audioState === 'playing' && <Square className="mr-2 h-5 w-5" />}
                      {audioState !== 'loading' && audioState !== 'playing' && <Play className="mr-2 h-5 w-5" />}
                      {audioState === 'loading' ? 'Generating...' : audioState === 'playing' ? 'Stop' : 'Play Summary'}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </ScrollArea>
  );
});
MainContent.displayName = 'MainContent';

export default MainContent;

    