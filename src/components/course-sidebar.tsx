
'use client';
import { useState, useRef, useEffect } from 'react';
import type { Course } from '@/lib/course-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Send, ArrowDown, ArrowUp } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CourseSidebarProps {
  courses: Course[];
  selectedCourse: Course | null;
  onSelectCourse: (course: Course) => void;
  onDeselectCourse: () => void;
  onAddCourse: (title: string) => Promise<void>;
  isAddingCourse: boolean;
}

export default function CourseSidebar({ courses, selectedCourse, onSelectCourse, onDeselectCourse, onAddCourse, isAddingCourse }: CourseSidebarProps) {
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const courseButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const newCourseInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    courseButtonRefs.current = courseButtonRefs.current.slice(0, courses.length);
  }, [courses]);
  
  useEffect(() => {
    if (selectedCourse) {
      const index = courses.findIndex(c => c.id === selectedCourse.id);
      setFocusedIndex(index);
    } else {
      setFocusedIndex(-1);
    }
  }, [selectedCourse, courses]);

  useEffect(() => {
    if (isAddingCourse === false && selectedCourse && focusedIndex !== -1) {
        const newCourseIndex = courses.findIndex(c => c.id === selectedCourse.id);
        if(newCourseIndex !== -1 && courseButtonRefs.current[newCourseIndex]) {
            setFocusedIndex(newCourseIndex);
            courseButtonRefs.current[newCourseIndex]?.focus();
        }
    }
  }, [isAddingCourse, selectedCourse, courses, focusedIndex]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'n' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        newCourseInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleAddCourse = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newCourseTitle.trim() && !isAddingCourse) {
      await onAddCourse(newCourseTitle.trim());
      setNewCourseTitle('');
    }
  };

  const handleCoursesKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newIndex = Math.min(focusedIndex + 1, courses.length - 1);
      if (newIndex !== focusedIndex) {
        setFocusedIndex(newIndex);
        courseButtonRefs.current[newIndex]?.focus();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newIndex = Math.max(focusedIndex - 1, 0);
       if (newIndex !== focusedIndex) {
        setFocusedIndex(newIndex);
        courseButtonRefs.current[newIndex]?.focus();
      }
    }
  };
  
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      newCourseInputRef.current?.blur();
    }
  }

  return (
    <aside className="w-full flex-shrink-0 border-r bg-secondary/30 p-4 flex flex-col h-screen">
      <button onClick={onDeselectCourse} className="p-2 mb-4 text-left hover:bg-secondary rounded-lg transition-colors">
        <h1 className="text-4xl font-black text-primary font-headline">Naviya <span className="text-xl font-semibold text-muted-foreground">(H)</span></h1>
        <p className="text-muted-foreground font-semibold">Compass for Education</p>
      </button>
      <ScrollArea className="flex-grow mb-4">
        <div className="space-y-2 pr-4" onKeyDown={handleCoursesKeyDown}>
          <div className="px-2 flex justify-between items-center my-2">
            <h2 className="text-lg font-semibold tracking-tight">Courses</h2>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <ArrowUp className="w-3 h-3" />
              <ArrowDown className="w-3 h-3" />
            </span>
          </div>
          {courses.map((course, index) => (
            <Button
              key={course.id}
              ref={el => courseButtonRefs.current[index] = el}
              variant={selectedCourse?.id === course.id ? 'default' : 'ghost'}
              className="w-full justify-start text-left h-auto py-2 px-3 text-base"
              onClick={() => onSelectCourse(course)}
              onFocus={() => setFocusedIndex(index)}
            >
              {course.title}
            </Button>
          ))}
        </div>
      </ScrollArea>
      <div className="mt-auto pt-4 border-t">
        <Card>
          <CardHeader className="p-4 pb-2">
            <h3 className="font-semibold text-base">Generate New Course <span className="text-sm font-medium text-muted-foreground">(N)</span></h3>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <form onSubmit={handleAddCourse} className="flex flex-col gap-2">
              <Input
                ref={newCourseInputRef}
                placeholder="Enter a topic, e.g., 'Quantum Physics'"
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                onKeyDown={handleInputKeyDown}
                aria-label="New course title"
                disabled={isAddingCourse}
              />
              <Button type="submit" aria-label="Generate Course" disabled={isAddingCourse || !newCourseTitle.trim()}>
                {isAddingCourse ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                {isAddingCourse ? 'Generating...' : 'Generate Course'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}
