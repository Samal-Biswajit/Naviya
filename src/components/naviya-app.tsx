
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
import { Button } from './ui/button';
import { Bot, Mic, MicOff, Settings, Volume2 } from 'lucide-react';
import AiTutorModal from './ai-tutor-modal';
import type { LearningProfile } from '@/lib/learning-profile';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { generateCourseContent } from '@/ai/flows/generate-course-content';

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
    const preferredView = learningProfile.informationPreference === 'listening' ? 'audio' : 'text';
    setActiveView(preferredView);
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
        setActiveView('audio');
        // Use a timeout to ensure the view has switched before calling readAloud
        setTimeout(() => mainContentRef.current?.readAloud(), 100);
        toast({ title: "View Changed", description: "Switched to Audio Summary view."});
      }
    }
    if (event.key.toLowerCase() === 'a') {
      event.preventDefault();
      setIsTutorOpen(true);
    }
  }, [selectedCourse, toast]); // Add toast to dependency array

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
    <div className="flex min-h-screen bg-background text-foreground">
      <CourseSidebar
        courses={courses}
        selectedCourse={selectedCourse}
        onSelectCourse={handleSelectCourse}
        onAddCourse={handleAddCourse}
        isAddingCourse={isAddingCourse}
      />
      <main className="flex-1 w-2/3 relative">
        <div className="absolute top-6 right-8 z-10 flex gap-2">
            {learningProfile.interactionPreference === 'voice' && browserSupportsSpeechRecognition && (
              <Button onClick={toggleListening} variant={listening ? 'destructive' : 'outline'} size="icon" aria-label={listening ? 'Stop listening' : 'Start listening'}>
                  {listening ? <MicOff /> : <Mic />}
              </Button>
            )}
            <Button onClick={() => mainContentRef.current?.readAloud()} variant="outline" size="icon" aria-label="Read Aloud" disabled={!selectedCourse}>
                <Volume2 />
            </Button>
            <Button onClick={() => setIsTutorOpen(true)} className="shrink-0">
                <Bot className="mr-2 h-5 w-5" />
                Ask Naviya AI
            </Button>
             <Button onClick={onResetProfile} variant="outline" size="icon" aria-label="Reset Profile">
                <Settings />
            </Button>
        </div>
        <MainContent
          ref={mainContentRef}
          selectedCourse={selectedCourse}
          activeView={activeView}
          setActiveView={setActiveView}
          onTutorRequest={() => setIsTutorOpen(true)}
        />
      </main>
      <AccessibilityHub
        isHighContrast={isHighContrast}
        setIsHighContrast={setIsHighContrast}
        isLargeText={isLargeText}
        setIsLargeText={setIsLargeText}
      />
      <AiTutorModal 
        isOpen={isTutorOpen} 
        onOpenChange={setIsTutorOpen} 
        courseTitle={selectedCourse?.title || "General"} 
      />
    </div>
  );
}

    