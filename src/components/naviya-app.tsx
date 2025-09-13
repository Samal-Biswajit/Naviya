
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
import { Bot, Mic, MicOff } from 'lucide-react';
import AiTutorModal from './ai-tutor-modal';
import type { LearningProfile } from '@/lib/learning-profile';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

interface NaviyaAppProps {
  learningProfile: LearningProfile;
}

export default function NaviyaApp({ learningProfile }: NaviyaAppProps) {
  const [courses, setCourses] = useState<Course[]>(coursesData);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeView, setActiveView] = useState<'text' | 'slides' | 'audio'>('text');
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const { toast } = useToast();

  const [isHighContrast, setIsHighContrast] = useState(learningProfile.visualPreference === 'highContrast');
  const [isLargeText, setIsLargeText] = useState(learningProfile.visualPreference === 'largeText');
  
  const mainContentRef = useRef<MainContentHandle>(null);

  const commands = [
    {
      command: ['open tutor', 'ask Naviya'],
      callback: () => setIsTutorOpen(true),
      matchInterim: true,
    }
  ];

  const { transcript, listening, browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
  
  useEffect(() => {
    if (learningProfile.interactionPreference === 'voice' && browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [learningProfile.interactionPreference, browserSupportsSpeechRecognition]);


  useEffect(() => {
    switch (learningProfile.informationPreference) {
      case 'listening':
        setActiveView('audio');
        break;
      case 'reading':
      default:
        setActiveView('text');
        break;
    }
    if(learningProfile.visualPreference === 'ttsFirst') {
       setActiveView('audio');
    }
  }, [learningProfile.informationPreference, learningProfile.visualPreference]);

  const handleAddCourse = (title: string) => {
    const newCourse: Course = {
      id: String(Date.now()),
      title: title,
      fullText: 'This is a new course. Add your full text content here.',
      slidesContent: [
        {
          title: 'New Slide',
          points: ['Add your simplified points for this new course.'],
        },
      ],
      audioSummaryText: 'Add your audio summary script here.',
    };
    setCourses([...courses, newCourse]);
    setSelectedCourse(newCourse);
    setActiveView('text');
  };

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    const preferredView = learningProfile.informationPreference === 'listening' || learningProfile.visualPreference === 'ttsFirst' ? 'audio' : 'text';
    setActiveView(preferredView);
    if(preferredView === 'audio' || learningProfile.visualPreference === 'ttsFirst'){
        setTimeout(() => mainContentRef.current?.readAloud(), 200);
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

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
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
    if (event.key.toLowerCase() === 'r') {
      event.preventDefault();
      if (selectedCourse) {
        setActiveView('audio');
        setTimeout(() => mainContentRef.current?.readAloud(), 100);
      }
    }
    if (event.key.toLowerCase() === 'a') {
      event.preventDefault();
      setIsTutorOpen(true);
    }
  }, [selectedCourse, toast]);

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
      />
      <main className="flex-1 w-2/3 relative">
        <div className="absolute top-6 right-8 z-10 flex gap-2">
            {learningProfile.interactionPreference === 'voice' && browserSupportsSpeechRecognition && (
              <Button onClick={toggleListening} variant={listening ? 'destructive' : 'outline'} size="icon" aria-label={listening ? 'Stop listening' : 'Start listening'}>
                  {listening ? <MicOff /> : <Mic />}
              </Button>
            )}
            <Button onClick={() => setIsTutorOpen(true)} className="shrink-0">
                <Bot className="mr-2 h-5 w-5" />
                Ask Naviya AI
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
