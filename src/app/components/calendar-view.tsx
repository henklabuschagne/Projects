import { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Video,
  Rocket,
  AlertTriangle,
  Star,
  CalendarDays,
  User,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import type { CalendarEvent } from "../data/mock-work-items";

interface CalendarViewProps {
  events: CalendarEvent[];
  deptColor: string;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const EVENT_ICONS: Record<string, typeof Clock> = {
  meeting: Video,
  deadline: Flag,
  milestone: Star,
  review: CalendarDays,
  launch: Rocket,
  deployment: Rocket,
  event: CalendarDays,
  task: Clock,
};

const EVENT_TYPE_COLORS: Record<string, string> = {
  meeting: "#3B82F6",
  deadline: "#EF4444",
  milestone: "#F59E0B",
  review: "#8B5CF6",
  launch: "#10B981",
  deployment: "#06B6D4",
  event: "#EC4899",
  task: "#6B7280",
};

export function CalendarView({ events, deptColor }: CalendarViewProps) {
  const today = new Date(2026, 2, 10); // March 10, 2026
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startPad = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const days: { date: Date; dateStr: string; isCurrentMonth: boolean; isToday: boolean }[] = [];

    // Previous month padding
    for (let i = startPad - 1; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth, -i);
      days.push({
        date: d,
        dateStr: d.toISOString().split("T")[0],
        isCurrentMonth: false,
        isToday: false,
      });
    }

    // Current month
    for (let i = 1; i <= totalDays; i++) {
      const d = new Date(currentYear, currentMonth, i);
      const dateStr = d.toISOString().split("T")[0];
      days.push({
        date: d,
        dateStr,
        isCurrentMonth: true,
        isToday:
          d.getDate() === today.getDate() &&
          d.getMonth() === today.getMonth() &&
          d.getFullYear() === today.getFullYear(),
      });
    }

    // Next month padding (fill to 42 cells for consistent 6-row grid)
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(currentYear, currentMonth + 1, i);
      days.push({
        date: d,
        dateStr: d.toISOString().split("T")[0],
        isCurrentMonth: false,
        isToday: false,
      });
    }

    return days;
  }, [currentMonth, currentYear]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    events.forEach((e) => {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    return map;
  }, [events]);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const goToToday = () => {
    setCurrentMonth(today.getMonth());
    setCurrentYear(today.getFullYear());
  };

  // Count events by type for sidebar summary
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    events.forEach((e) => {
      counts[e.type] = (counts[e.type] || 0) + 1;
    });
    return counts;
  }, [events]);

  const selectedEvents = selectedDate ? eventsByDate[selectedDate] || [] : [];

  return (
    <div className="border border-border rounded-lg bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <h3>{MONTHS[currentMonth]} {currentYear}</h3>
          <Button variant="outline" size="sm" className="text-xs h-7" onClick={goToToday}>
            Today
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={prevMonth}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={nextMonth}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex">
        {/* Calendar Grid */}
        <div className="flex-1">
          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-border">
            {DAYS.map((day) => (
              <div
                key={day}
                className="text-center text-xs text-muted-foreground py-2 border-r border-border/50 last:border-r-0"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, i) => {
              const dayEvents = eventsByDate[day.dateStr] || [];
              const isSelected = selectedDate === day.dateStr;
              const hasEvents = dayEvents.length > 0;

              return (
                <div
                  key={i}
                  className={`min-h-[90px] lg:min-h-[110px] p-1 border-b border-r border-border/50 cursor-pointer transition-colors ${
                    !day.isCurrentMonth ? "bg-muted/20" : ""
                  } ${isSelected ? "bg-primary/5 ring-1 ring-primary/30" : "hover:bg-muted/30"} ${
                    day.isToday ? "bg-primary/5" : ""
                  }`}
                  onClick={() => setSelectedDate(day.dateStr)}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span
                      className={`text-xs w-6 h-6 flex items-center justify-center rounded-full ${
                        day.isToday
                          ? "bg-primary text-primary-foreground"
                          : !day.isCurrentMonth
                          ? "text-muted-foreground/50"
                          : "text-foreground"
                      }`}
                    >
                      {day.date.getDate()}
                    </span>
                    {dayEvents.length > 3 && (
                      <span className="text-[9px] text-muted-foreground">
                        +{dayEvents.length - 3}
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map((evt) => {
                      const typeColor = evt.color || EVENT_TYPE_COLORS[evt.type] || deptColor;
                      return (
                        <Popover key={evt.id}>
                          <PopoverTrigger asChild>
                            <div
                              className="text-[10px] px-1 py-0.5 rounded truncate cursor-pointer hover:opacity-80 transition-opacity"
                              style={{
                                backgroundColor: typeColor + "20",
                                color: typeColor,
                                borderLeft: `2px solid ${typeColor}`,
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {evt.time && <span className="opacity-70">{evt.time.split(" ")[0]} </span>}
                              {evt.title}
                            </div>
                          </PopoverTrigger>
                          <PopoverContent className="w-64 p-3" side="right">
                            <div className="space-y-2">
                              <div className="flex items-start gap-2">
                                <div
                                  className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                                  style={{ backgroundColor: typeColor }}
                                />
                                <div>
                                  <p className="text-sm">{evt.title}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                      {evt.type}
                                    </Badge>
                                    {evt.time && (
                                      <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                        <Clock className="w-2.5 h-2.5" /> {evt.time}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <User className="w-3 h-3" /> {evt.assignee}
                              </div>
                              {evt.description && (
                                <p className="text-xs text-muted-foreground">{evt.description}</p>
                              )}
                            </div>
                          </PopoverContent>
                        </Popover>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar: selected day detail or summary */}
        <div className="w-56 lg:w-64 border-l border-border hidden md:block">
          {selectedDate && selectedEvents.length > 0 ? (
            <div className="p-3">
              <p className="text-sm mb-3">
                {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <div className="space-y-2.5">
                {selectedEvents.map((evt) => {
                  const typeColor = evt.color || EVENT_TYPE_COLORS[evt.type] || deptColor;
                  const Icon = EVENT_ICONS[evt.type] || Clock;
                  return (
                    <div
                      key={evt.id}
                      className="p-2 rounded-lg border border-border/50"
                      style={{ borderLeftColor: typeColor, borderLeftWidth: 3 }}
                    >
                      <div className="flex items-start gap-2">
                        <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: typeColor }} />
                        <div className="min-w-0">
                          <p className="text-xs truncate">{evt.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {evt.time && (
                              <span className="text-[10px] text-muted-foreground">{evt.time}</span>
                            )}
                            <span className="text-[10px] text-muted-foreground">{evt.assignee}</span>
                          </div>
                          {evt.description && (
                            <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">
                              {evt.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : selectedDate ? (
            <div className="p-3">
              <p className="text-sm mb-2">
                {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="text-xs text-muted-foreground">No events scheduled</p>
            </div>
          ) : (
            <div className="p-3">
              <p className="text-sm mb-3">Event Summary</p>
              <div className="space-y-2">
                {Object.entries(typeCounts).map(([type, count]) => {
                  const typeColor = EVENT_TYPE_COLORS[type] || deptColor;
                  const Icon = EVENT_ICONS[type] || Clock;
                  return (
                    <div key={type} className="flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5" style={{ color: typeColor }} />
                      <span className="text-xs flex-1 capitalize">{type}s</span>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        {count}
                      </Badge>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-border">
                <p className="text-xs text-muted-foreground mb-2">Upcoming</p>
                <div className="space-y-1.5">
                  {events
                    .filter((e) => e.date >= today.toISOString().split("T")[0])
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .slice(0, 5)
                    .map((evt) => {
                      const typeColor = evt.color || EVENT_TYPE_COLORS[evt.type] || deptColor;
                      return (
                        <div
                          key={evt.id}
                          className="text-[10px] px-2 py-1 rounded-md cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedDate(evt.date)}
                        >
                          <div className="flex items-center gap-1.5">
                            <div
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: typeColor }}
                            />
                            <span className="truncate">{evt.title}</span>
                          </div>
                          <span className="text-muted-foreground ml-3">
                            {new Date(evt.date + "T12:00:00").toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                            {evt.time ? ` at ${evt.time}` : ""}
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
