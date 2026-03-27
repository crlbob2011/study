import React from "react";
import { Course, CourseWork } from "../types";
import { ExternalLink, BookOpen, CheckCircle2 } from "lucide-react";

interface ClassroomProps {
  courses: Course[];
  coursework: CourseWork[];
  loading: boolean;
}

export default function Classroom({ courses, coursework, loading }: ClassroomProps) {
  if (loading) {
    return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-zinc-900 brutalist-border"></div>)}
    </div>;
  }

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map(course => {
          const courseTasks = coursework.filter(cw => cw.courseId === course.id);
          return (
            <div key={course.id} className="brutalist-card flex flex-col h-full">
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-white text-black flex items-center justify-center brutalist-border">
                    <BookOpen size={24} />
                  </div>
                  <span className="text-[10px] font-mono px-2 py-1 bg-zinc-800 border border-zinc-700">
                    {course.section || "NO SECTION"}
                  </span>
                </div>
                <h3 className="text-xl font-black mb-2 line-clamp-2">{course.name}</h3>
                <p className="text-sm text-zinc-400 mb-6 line-clamp-2">{course.descriptionHeading || "No description provided."}</p>
                
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase text-zinc-500">Recent Assignments</p>
                  {courseTasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 size={14} className="text-[#00FF00]" />
                      <span className="truncate">{task.title}</span>
                    </div>
                  ))}
                  {courseTasks.length === 0 && (
                    <p className="text-xs italic text-zinc-600">No assignments found.</p>
                  )}
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-zinc-800 flex justify-between items-center">
                <span className="text-xs font-bold">{courseTasks.length} TASKS</span>
                <a 
                  href={`https://classroom.google.com/c/${course.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-bold hover:text-[#00FF00] transition-colors"
                >
                  OPEN CLASSROOM <ExternalLink size={14} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
