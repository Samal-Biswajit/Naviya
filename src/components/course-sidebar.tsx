
'use client';
import { useState } from 'react';
import type { Course } from '@/lib/course-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Send } from 'lucide-react';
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

  const handleAddCourse = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newCourseTitle.trim() && !isAddingCourse) {
      await onAddCourse(newCourseTitle.trim());
      setNewCourseTitle('');
    }
  };

  return (
    <aside className="w-full flex-shrink-0 border-r bg-secondary/30 p-4 flex flex-col h-screen">
      <button onClick={onDeselectCourse} className="p-2 mb-4 text-left hover:bg-secondary rounded-lg transition-colors">
        <h1 className="text-4xl font-black text-primary font-headline">Naviya</h1>
        <p className="text-muted-foreground font-semibold">Compass for Education</p>
      </button>
      <ScrollArea className="flex-grow mb-4">
        <div className="space-y-2 pr-4">
          <h2 className="px-2 text-lg font-semibold tracking-tight my-2">Courses</h2>
          {courses.map((course) => (
            <Button
              key={course.id}
              variant={selectedCourse?.id === course.id ? 'default' : 'ghost'}
              className="w-full justify-start text-left h-auto py-2 px-3 text-base"
              onClick={() => onSelectCourse(course)}
            >
              {course.title}
            </Button>
          ))}
        </div>
      </ScrollArea>
      <div className="mt-auto pt-4 border-t">
        <Card>
          <CardHeader className="p-4 pb-2">
            <h3 className="font-semibold text-base">Generate New Course</h3>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <form onSubmit={handleAddCourse} className="flex flex-col gap-2">
              <Input
                placeholder="Enter a topic, e.g., 'Quantum Physics'"
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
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
