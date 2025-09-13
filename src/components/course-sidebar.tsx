'use client';
import { useState } from 'react';
import type { Course } from '@/lib/course-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CourseSidebarProps {
  courses: Course[];
  selectedCourse: Course | null;
  onSelectCourse: (course: Course) => void;
  onAddCourse: (title: string) => void;
}

export default function CourseSidebar({ courses, selectedCourse, onSelectCourse, onAddCourse }: CourseSidebarProps) {
  const [newCourseTitle, setNewCourseTitle] = useState('');

  const handleAddClick = () => {
    if (newCourseTitle.trim()) {
      onAddCourse(newCourseTitle.trim());
      setNewCourseTitle('');
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleAddClick();
    }
  };

  return (
    <aside className="w-1/3 max-w-[380px] flex-shrink-0 border-r bg-secondary/30 p-4 flex flex-col h-screen">
      <div className="p-2 mb-4">
        <h1 className="text-4xl font-black text-primary font-headline">Naviya</h1>
        <p className="text-muted-foreground font-semibold">Compass for Education</p>
      </div>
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
            <h3 className="font-semibold text-base">Add New Course</h3>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex gap-2">
              <Input
                placeholder="Course title..."
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                onKeyDown={handleKeyPress}
              />
              <Button onClick={handleAddClick} size="icon" aria-label="Add Course">
                <PlusCircle className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}
