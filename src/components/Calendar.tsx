import React from "react";
import { CalendarEvent } from "../types";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from "date-fns";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";

interface CalendarProps {
  events: CalendarEvent[];
  loading: boolean;
}

export default function Calendar({ events, loading }: CalendarProps) {
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));

  if (loading) {
    return <div className="h-[600px] bg-zinc-900 brutalist-border animate-pulse"></div>;
  }

  return (
    <div className="brutalist-card bg-zinc-950 p-0 overflow-hidden">
      <div className="p-6 border-b-2 border-white flex items-center justify-between bg-white text-black">
        <h3 className="text-2xl font-black italic uppercase">
          {format(currentDate, "MMMM yyyy")}
        </h3>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 border-2 border-black hover:bg-zinc-200">
            <ChevronLeft size={20} />
          </button>
          <button onClick={nextMonth} className="p-2 border-2 border-black hover:bg-zinc-200">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b-2 border-white bg-zinc-900">
        {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(day => (
          <div key={day} className="p-4 text-center text-xs font-black border-r-2 border-white last:border-r-0">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 auto-rows-[120px]">
        {/* Empty cells for padding */}
        {Array.from({ length: monthStart.getDay() }).map((_, i) => (
          <div key={`empty-${i}`} className="border-r-2 border-b-2 border-white last:border-r-0 bg-zinc-900/50"></div>
        ))}

        {days.map(day => {
          const dayEvents = events.filter(event => {
            const eventDate = event.start.dateTime ? new Date(event.start.dateTime) : (event.start.date ? new Date(event.start.date) : null);
            return eventDate && isSameDay(eventDate, day);
          });

          return (
            <div 
              key={day.toString()} 
              className={`p-2 border-r-2 border-b-2 border-white last:border-r-0 relative group ${isToday(day) ? 'bg-zinc-800' : ''}`}
            >
              <span className={`text-sm font-bold ${isToday(day) ? 'bg-[#00FF00] text-black px-1' : ''}`}>
                {format(day, "d")}
              </span>
              
              <div className="mt-1 space-y-1 overflow-y-auto max-h-[80px]">
                {dayEvents.map(event => (
                  <a
                    key={event.id}
                    href={event.htmlLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-[10px] p-1 bg-white text-black font-bold truncate hover:bg-[#FFFF00] transition-colors"
                  >
                    {event.summary}
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
