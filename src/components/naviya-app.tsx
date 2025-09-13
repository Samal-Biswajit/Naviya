
'use client';

import 'regenerator-runtime/runtime';
import { useState, useEffect, useCallback, useRef } from 'react';
import type { Course } from '@/lib/course-data';
import { coursesData } from '@/lib/course-data';
import CourseSidebar from './course-sidebar';
import MainContent from './main-content';
import type { MainContentHandle } from './main-content';
import AccessibilityHub from './accessibility-hub';
import { useToast } from '@/hooks/use-toast';
import AiTutorModal from './ai-tutor-modal';
import type { LearningProfile } from '@/lib/learning-profile';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { generateCourseContent } from '@/ai/flows/generate-course-content';
import { AnimatePresence, motion } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

interface NaviyaAppProps {
  learningProfile: LearningProfile;
  onResetProfile: () => void;
}

export default function NaviyaApp({ learningProfile, onResetProfile }: NaviyaAppProps) {
  const [courses, setCourses] = useState<Course[]>(coursesData);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeView, setActiveView] = useState<'text' | 'slides' | 'audio'>('text');
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const { toast } = useToast();

  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isLargeText, setIsLargeText] = useState(false);
  const [isReadableFont, setIsReadableFont] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [audioCache, setAudioCache] = useState<Record<string, string>>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const mainContentRef = useRef<MainContentHandle>(null);
  const isMobile = useIsMobile();

  const commands = [
    {
      command: ['open tutor', 'ask Naviya'],
      callback: () => setIsTutorOpen(true),
      matchInterim: true,
    },
    {
      command: 'read aloud',
      callback: () => mainContentRef.current?.readAloud(),
      matchInterim: true,
    }
  ];

  const { listening, browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
  
  useEffect(() => {
    if (learningProfile.interactionPreference === 'voice' && browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
    return () => {
      if (browserSupportsSpeechRecognition) {
        SpeechRecognition.stopListening();
      }
    };
  }, [learningProfile.interactionPreference, browserSupportsSpeechRecognition]);


  useEffect(() => {
    setIsHighContrast(learningProfile.visualPreference === 'highContrast');
    setIsLargeText(learningProfile.visualPreference === 'largeText');

    let initialView: 'text' | 'slides' | 'audio' = 'text';
    if (learningProfile.informationPreference === 'listening' || learningProfile.visualPreference === 'ttsFirst') {
      initialView = 'audio';
    } else if (learningProfile.informationPreference === 'reading') {
        initialView = 'text';
    }
    setActiveView(initialView);
    
  }, [learningProfile]);
  

  const handleAddCourse = async (title: string) => {
    if (!title) {
        toast({
            variant: 'destructive',
            title: 'Title Required',
            description: 'Please enter a title for the new course.',
        });
        return;
    }

    setIsAddingCourse(true);
    toast({
        title: 'Generating Course...',
        description: 'Naviya AI is creating your new course. This may take a moment.',
    });
    
    try {
        const generatedContent = await generateCourseContent({ title });

        const newCourse: Course = {
            id: String(Date.now()),
            title: title,
            ...generatedContent,
        };
        
        setCourses(prevCourses => [...prevCourses, newCourse]);
        handleSelectCourse(newCourse);

        toast({
            title: 'Course Created!',
            description: `Successfully generated the "${title}" course.`,
        });
    } catch (error) {
        console.error("Error generating course content:", error);
        toast({
            variant: 'destructive',
            title: 'AI Error',
            description: 'Could not generate the course content. Please try again.',
        });
    } finally {
        setIsAddingCourse(false);
    }
  };

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  };

  const handleDeselectCourse = () => {
    setSelectedCourse(null);
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  };

  useEffect(() => {
    const html = document.documentElement;
    if (isHighContrast) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [isHighContrast]);

  useEffect(() => {
    const html = document.documentElement;
    if (isLargeText) {
      html.classList.add('large-text');
    } else {
      html.classList.remove('large-text');
    }
  }, [isLargeText]);
  
  useEffect(() => {
    const html = document.documentElement;
    if (isReadableFont) {
      html.classList.add('readable-font');
    } else {
      html.classList.remove('readable-font');
    }
  }, [isReadableFont]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || document.querySelector('[role="dialog"]')) {
      return;
    }

    const key = event.key;
    
    if (key >= '1' && key <= '9') {
      const courseIndex = parseInt(key) - 1;
      if (courseIndex < courses.length) {
        event.preventDefault();
        handleSelectCourse(courses[courseIndex]);
        toast({ title: "Course Selected", description: `Switched to "${courses[courseIndex].title}".` });
      }
    }
    
    if (key.toLowerCase() === 's') {
      event.preventDefault();
      if (selectedCourse) {
        setActiveView('slides');
        toast({ title: "View Changed", description: "Switched to Simplified Slides view."});
      }
    }
    if (key.toLowerCase() === 't') {
        event.preventDefault();
        if (selectedCourse) {
            setActiveView('text');
            toast({ title: "View Changed", description: "Switched to Full Text view."});
        }
    }
    if (key.toLowerCase() === 'r') {
      event.preventDefault();
      if (selectedCourse) {
        setActiveView('audio');
        setTimeout(() => mainContentRef.current?.readAloud(), 100);
      }
    }
    if (key.toLowerCase() === 'a') {
      event.preventDefault();
      setIsTutorOpen(true);
    }
    if (key.toLowerCase() === 'z') {
      event.preventDefault();
      if (!isMobile) {
        setIsZenMode(prev => !prev);
        toast({ title: "Zen Mode", description: `Zen mode ${!isZenMode ? 'enabled' : 'disabled'}.` });
      }
    }
     if (key.toLowerCase() === 'h') {
      event.preventDefault();
      handleDeselectCourse();
      toast({ title: "Navigation", description: "Returned to Home" });
    }
  }, [selectedCourse, toast, isZenMode, courses, isMobile]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
  
  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  const sidebarContent = (
    <CourseSidebar
      courses={courses}
      selectedCourse={selectedCourse}
      onSelectCourse={handleSelectCourse}
      onDeselectCourse={handleDeselectCourse}
      onAddCourse={handleAddCourse}
      isAddingCourse={isAddingCourse}
    />
  );
  
  const effectiveZenMode = isMobile ? false : isZenMode;

  return (
    <div className="flex h-screen bg-background text-foreground">
       {isMobile ? (
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
            {/* The trigger is in MainContent */}
            <SheetContent side="left" className="p-0 w-[300px] sm:w-[350px]">
                {sidebarContent}
            </SheetContent>
        </Sheet>
       ) : (
         <div className="flex-shrink-0">
            <AnimatePresence>
              {!effectiveZenMode && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 380, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="overflow-hidden h-full"
                >
                  {sidebarContent}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
       )}
      <main className="flex-1 flex-grow relative">
        <MainContent
          ref={mainContentRef}
          selectedCourse={selectedCourse}
          activeView={activeView}
          setActiveView={setActiveView}
          onTutorRequest={() => setIsTutorOpen(true)}
          onResetProfile={onResetProfile}
          isListening={listening}
          onToggleListening={toggleListening}
          isVoicePreference={learningProfile.interactionPreference === 'voice'}
          browserSupportsSpeechRecognition={browserSupportsSpeechRecognition}
          isZenMode={effectiveZenMode}
          onToggleZenMode={() => setIsZenMode(prev => !prev)}
          onToggleSidebar={() => setIsSidebarOpen(true)}
          audioCache={audioCache}
          setAudioCache={setAudioCache}
        />
      </main>
      <AccessibilityHub
        isHighContrast={isHighContrast}
        setIsHighContrast={setIsHighContrast}
        isLargeText={isLargeText}
        setIsLargeText={setIsLargeText}
        isReadableFont={isReadableFont}
        setIsReadableFont={setIsReadableFont}
      />
      <AiTutorModal 
        isOpen={isTutorOpen} 
        onOpenChange={setIsTutorOpen} 
        courseTitle={selectedCourse?.title || "General"} 
      />
    </div>
  );
}

    