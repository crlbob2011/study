import React from "react";
import { Course, CourseWork, CalendarEvent } from "../types";
import { Clock, BookOpen, Calendar as CalendarIcon, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { motion } from "motion/react";

interface DashboardProps {
  courses: Course[];
  coursework: CourseWork[];
  events: CalendarEvent[];
  loading: boolean;
}

export default function Dashboard({ courses, coursework, events, loading }: DashboardProps) {
  const upcomingAssignments = coursework
    .filter(cw => cw.dueDate)
    .sort((a, b) => {
      const dateA = new Date(a.dueDate!.year, a.dueDate!.month - 1, a.dueDate!.day);
      const dateB = new Date(b.dueDate!.year, b.dueDate!.month - 1, b.dueDate!.day);
      return dateA.getTime() - dateB.getTime();
    })
    .slice(0, 5);

  const upcomingEvents = events.slice(0, 5);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        <div className="md:col-span-2 h-64 bg-zinc-900 brutalist-border"></div>
        <div className="h-64 bg-zinc-900 brutalist-border"></div>
        <div className="h-64 bg-zinc-900 brutalist-border"></div>
        <div className="md:col-span-2 h-64 bg-zinc-900 brutalist-border"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 brutalist-card bg-[#00FF00] text-black flex flex-col justify-between p-8">
          <div>
            <h3 className="text-5xl font-black italic uppercase tracking-tighter leading-none">Stay in the<br/>Flow State.</h3>
            <p className="mt-4 font-bold text-lg max-w-md">You have {upcomingAssignments.length} assignments due this week. Let's get it.</p>
          </div>
          <div className="flex gap-4 mt-8">
            <div className="bg-black text-white px-4 py-2 font-black text-sm uppercase">Level 1 Scholar</div>
            <div className="bg-white text-black px-4 py-2 font-black text-sm uppercase border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">7 Day Streak</div>
          </div>
        </div>
        
        <div className="brutalist-card bg-[#FF00FF] text-black p-8 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <Clock size={48} strokeWidth={3} />
            <span className="text-6xl font-black">{coursework.length}</span>
          </div>
          <div>
            <p className="font-black text-xl uppercase leading-none">Total<br/>Tasks</p>
            <div className="w-full bg-black/20 h-2 mt-4">
              <div className="bg-black h-full w-1/3"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Assignments Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black italic flex items-center gap-2">
              <span className="bg-white text-black px-2">HOT</span> ASSIGNMENTS
            </h3>
          </div>
          <div className="space-y-3">
            {upcomingAssignments.length > 0 ? (
              upcomingAssignments.map(cw => (
                <motion.div 
                  whileHover={{ x: 4 }}
                  key={cw.id} 
                  className="brutalist-card group cursor-pointer bg-zinc-900/50 hover:bg-zinc-900"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] font-mono text-[#00FF00] uppercase truncate">{cw.courseName}</p>
                      <h4 className="font-bold text-base truncate">{cw.title}</h4>
                    </div>
                    <div className="ml-4 text-right shrink-0">
                      <p className="text-[10px] font-black bg-[#FF00FF] text-black px-2 py-0.5 uppercase">
                        DUE {cw.dueDate?.month}/{cw.dueDate?.day}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="brutalist-card border-dashed border-zinc-800 text-center py-12">
                <p className="text-zinc-500 font-mono italic">Inbox zero. You're a legend.</p>
              </div>
            )}
          </div>
        </section>

        {/* Calendar Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black italic flex items-center gap-2">
              <span className="bg-white text-black px-2">NEXT</span> UP
            </h3>
          </div>
          <div className="space-y-3">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map(event => (
                <motion.div 
                  whileHover={{ x: 4 }}
                  key={event.id} 
                  className="brutalist-card group cursor-pointer bg-zinc-900/50 hover:bg-zinc-900"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-base truncate">{event.summary}</h4>
                      <p className="text-[10px] text-zinc-500 font-mono uppercase mt-0.5">
                        {event.start.dateTime 
                          ? format(new Date(event.start.dateTime), "MMM d @ h:mm a")
                          : event.start.date}
                      </p>
                    </div>
                    <div className="ml-4 shrink-0">
                      <div className="w-8 h-8 bg-zinc-800 border border-white flex items-center justify-center">
                        <CalendarIcon size={14} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="brutalist-card border-dashed border-zinc-800 text-center py-12">
                <p className="text-zinc-500 font-mono italic">Schedule is clear. Main character energy.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
