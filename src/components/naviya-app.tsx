'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Course } from '@/lib/course-data';
import { coursesData } from '@/lib/course-data';
import CourseSidebar from './course-sidebar';
import MainContent from './main-content';
import type { MainContentHandle } from './main-content';
import AccessibilityHub from './accessibility-hub';
import { useToast } from '@/hooks/use-toast';


export default function NaviyaApp() {
  const [courses, setCourses] = useState<Course[]>(coursesData);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeView, setActiveView] = useState<'text' | 'slides' | 'audio'>('text');
  const { toast } = useToast();

  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isLargeText, setIsLargeText] = useState(false);
  
  const mainContentRef = useRef<MainContentHandle>(null);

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
    setActiveView('text');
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
    // Ignore key events from inputs, textareas, etc.
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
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
  }, [selectedCourse, toast]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <CourseSidebar
        courses={courses}
        selectedCourse={selectedCourse}
        onSelectCourse={handleSelectCourse}
        onAddCourse={handleAddCourse}
      />
      <main className="flex-1 w-2/3">
        <MainContent
          ref={mainContentRef}
          selectedCourse={selectedCourse}
          activeView={activeView}
          setActiveView={setActiveView}
        />
      </main>
      <AccessibilityHub
        isHighContrast={isHighContrast}
        setIsHighContrast={setIsHighContrast}
        isLargeText={isLargeText}
        setIsLargeText={setIsLargeText}
      />
    </div>
  );
}
