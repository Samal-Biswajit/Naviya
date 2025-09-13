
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
  
  const mainContentRef = useRef<MainContentHandle>(null);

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
     // Stop listening when the component unmounts
    return () => {
      if (browserSupportsSpeechRecognition) {
        SpeechRecognition.stopListening();
      }
    };
  }, [learningProfile.interactionPreference, browserSupportsSpeechRecognition]);


  useEffect(() => {
    // Set initial state from profile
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
        setSelectedCourse(newCourse);
        setActiveView('text');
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
    if(learningProfile.informationPreference === 'listening' || learningProfile.visualPreference === 'ttsFirst'){
        setActiveView('audio');
    }
  };

  const handleDeselectCourse = () => {
    setSelectedCourse(null);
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
    // Ignore shortcuts if user is typing in an input, textarea, or a dialog is open
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || document.querySelector('[role="dialog"]')) {
      return;
    }
    
    if (event.key.toLowerCase() === 's') {
      event.preventDefault();
      if (selectedCourse) {
        setActiveView('slides');
        toast({ title: "View Changed", description: "Switched to Simplified Slides view."});
      }
    }
    if (event.key.toLowerCase() === 't') {
        if (selectedCourse) {
            setActiveView('text');
            toast({ title: "View Changed", description: "Switched to Full Text view."});
        }
    }
    if (event.key.toLowerCase() === 'r') {
      event.preventDefault();
      if (selectedCourse) {
        // Use a timeout to ensure the view has switched before calling readAloud
        setActiveView('audio');
        setTimeout(() => mainContentRef.current?.readAloud(), 100);
      }
    }
    if (event.key.toLowerCase() === 'a') {
      event.preventDefault();
      setIsTutorOpen(true);
    }
    if (event.key.toLowerCase() === 'z') {
      event.preventDefault();
      setIsZenMode(prev => !prev);
      toast({ title: "Zen Mode", description: `Zen mode ${!isZenMode ? 'enabled' : 'disabled'}.` });
    }
  }, [selectedCourse, toast, isZenMode]);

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

  return (
    <div className="flex h-screen bg-background text-foreground">
       <div className="flex-shrink-0">
          <AnimatePresence>
            {!isZenMode && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 380, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="overflow-hidden h-full"
              >
                <CourseSidebar
                  courses={courses}
                  selectedCourse={selectedCourse}
                  onSelectCourse={handleSelectCourse}
                  onDeselectCourse={handleDeselectCourse}
                  onAddCourse={handleAddCourse}
                  isAddingCourse={isAddingCourse}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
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
          isZenMode={isZenMode}
          onToggleZenMode={() => setIsZenMode(prev => !prev)}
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
