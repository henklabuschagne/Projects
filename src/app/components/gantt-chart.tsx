import { useState, useMemo, useRef } from "react";
import {
  ChevronDown,
  ChevronRight,
  Diamond,
  Clock,
  User,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import type { WorkItem } from "../data/mock-work-items";

interface GanttChartProps {
  items: WorkItem[];
  deptColor: string;
  terminology?: Record<string, string>;
}

const PRIORITY_COLORS: Record<string, string> = {
  Critical: "#EF4444",
  High: "#F97316",
  Medium: "#EAB308",
  Low: "#22C55E",
};

const STATUS_BG: Record<string, string> = {
  "Complete": "#22C55E",
  "Done": "#22C55E",
  "Won": "#22C55E",
  "Released": "#22C55E",
  "Resolved": "#22C55E",
  "Approved": "#22C55E",
  "Live": "#22C55E",
  "Blocked": "#EF4444",
  "Critical": "#EF4444",
  "Waiting": "#EAB308",
  "On Hold": "#EAB308",
};

type ZoomLevel = "day" | "week" | "month";

export function GanttChart({ items, deptColor, terminology }: GanttChartProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [zoom, setZoom] = useState<ZoomLevel>("week");
  const scrollRef = useRef<HTMLDivElement>(null);

  const taskLabel = terminology?.task || "Task";

  // Calculate date range
  const { startDate, endDate, totalDays, dayColumns } = useMemo(() => {
    if (items.length === 0) {
      const now = new Date();
      return {
        startDate: now,
        endDate: new Date(now.getTime() + 30 * 86400000),
        totalDays: 30,
        dayColumns: [] as { date: Date; label: string; isWeekend: boolean; isToday: boolean }[],
      };
    }

    const dates = items.flatMap((i) => [new Date(i.startDate), new Date(i.endDate)]);
    const minDate = new Date(Math.min(...dates.map((d) => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map((d) => d.getTime())));

    // Add padding
    const pad = zoom === "day" ? 3 : zoom === "week" ? 7 : 14;
    const start = new Date(minDate);
    start.setDate(start.getDate() - pad);
    const end = new Date(maxDate);
    end.setDate(end.getDate() + pad);

    const total = Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const cols: { date: Date; label: string; isWeekend: boolean; isToday: boolean }[] = [];
    for (let i = 0; i < total; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const dow = d.getDay();
      cols.push({
        date: d,
        label: d.getDate().toString(),
        isWeekend: dow === 0 || dow === 6,
        isToday: d.getTime() === today.getTime(),
      });
    }

    return { startDate: start, endDate: end, totalDays: total, dayColumns: cols };
  }, [items, zoom]);

  // Group by weeks/months for header
  const headerGroups = useMemo(() => {
    const groups: { label: string; span: number }[] = [];
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    if (zoom === "month") {
      let currentLabel = "";
      let count = 0;
      dayColumns.forEach((col) => {
        const label = `${months[col.date.getMonth()]} ${col.date.getFullYear()}`;
        if (label !== currentLabel) {
          if (currentLabel) groups.push({ label: currentLabel, span: count });
          currentLabel = label;
          count = 1;
        } else {
          count++;
        }
      });
      if (currentLabel) groups.push({ label: currentLabel, span: count });
    } else {
      let currentLabel = "";
      let count = 0;
      dayColumns.forEach((col) => {
        const weekStart = new Date(col.date);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const label = `${months[weekStart.getMonth()]} ${weekStart.getDate()}`;
        if (label !== currentLabel) {
          if (currentLabel) groups.push({ label: currentLabel, span: count });
          currentLabel = label;
          count = 1;
        } else {
          count++;
        }
      });
      if (currentLabel) groups.push({ label: currentLabel, span: count });
    }

    return groups;
  }, [dayColumns, zoom]);

  const colWidth = zoom === "day" ? 36 : zoom === "week" ? 28 : 12;
  const timelineWidth = totalDays * colWidth;

  // Calculate bar position for an item
  const getBarStyle = (item: WorkItem) => {
    const itemStart = new Date(item.startDate);
    const itemEnd = new Date(item.endDate);
    const offsetDays = Math.max(0, (itemStart.getTime() - startDate.getTime()) / 86400000);
    const durationDays = Math.max(1, (itemEnd.getTime() - itemStart.getTime()) / 86400000);
    const left = offsetDays * colWidth;
    const width = durationDays * colWidth;
    return { left, width };
  };

  // Today line position
  const todayOffset = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return ((today.getTime() - startDate.getTime()) / 86400000) * colWidth;
  }, [startDate, colWidth]);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [items]);

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <TooltipProvider>
      <div className="border border-border rounded-lg bg-card overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{sortedItems.length} {taskLabel.toLowerCase()}s</span>
            <span className="text-border">|</span>
            <span>{sortedItems.filter((i) => i.progress === 100).length} complete</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => setZoom("day")}
              data-active={zoom === "day" ? "" : undefined}
              style={zoom === "day" ? { backgroundColor: deptColor + "20", color: deptColor } : {}}
            >
              Day
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => setZoom("week")}
              style={zoom === "week" ? { backgroundColor: deptColor + "20", color: deptColor } : {}}
            >
              Week
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => setZoom("month")}
              style={zoom === "month" ? { backgroundColor: deptColor + "20", color: deptColor } : {}}
            >
              Month
            </Button>
          </div>
        </div>

        <div className="flex overflow-hidden">
          {/* Left panel: task list */}
          <div className="w-72 lg:w-80 shrink-0 border-r border-border">
            {/* Header */}
            <div className="grid grid-cols-[1fr_60px_60px] h-[52px] border-b border-border bg-muted/20 items-center text-xs text-muted-foreground px-3">
              <span>{taskLabel}</span>
              <span className="text-center">Progress</span>
              <span className="text-center">Priority</span>
            </div>

            {/* Rows */}
            <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 380px)" }}>
              {sortedItems.map((item) => (
                <div
                  key={item.id}
                  className={`grid grid-cols-[1fr_60px_60px] h-10 items-center px-3 border-b border-border/50 cursor-pointer transition-colors ${
                    hoveredItem === item.id ? "bg-muted/50" : "hover:bg-muted/30"
                  }`}
                  onMouseEnter={() => setHoveredItem(item.id)}
                  onMouseLeave={() => setHoveredItem(null)}
                  onClick={() => toggleExpand(item.id)}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {item.dependencies.length > 0 ? (
                      expandedItems.has(item.id) ? (
                        <ChevronDown className="w-3 h-3 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-3 h-3 shrink-0 text-muted-foreground" />
                      )
                    ) : (
                      <span className="w-3" />
                    )}
                    {item.milestone && <Diamond className="w-3 h-3 shrink-0" style={{ color: deptColor }} />}
                    <span className="text-xs truncate">{item.title}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-xs text-muted-foreground">{item.progress}%</span>
                  </div>
                  <div className="flex justify-center">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: PRIORITY_COLORS[item.priority] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right panel: timeline */}
          <div className="flex-1 overflow-x-auto" ref={scrollRef}>
            <div style={{ width: timelineWidth, minWidth: "100%" }}>
              {/* Header row 1: week/month groups */}
              <div className="flex h-[26px] border-b border-border bg-muted/20">
                {headerGroups.map((g, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-center text-[10px] text-muted-foreground border-r border-border/50"
                    style={{ width: g.span * colWidth }}
                  >
                    {g.label}
                  </div>
                ))}
              </div>

              {/* Header row 2: day numbers */}
              <div className="flex h-[26px] border-b border-border bg-muted/20">
                {dayColumns.map((col, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-center text-[10px] border-r border-border/30 ${
                      col.isToday
                        ? "bg-primary/10 text-primary"
                        : col.isWeekend
                        ? "text-muted-foreground/50 bg-muted/30"
                        : "text-muted-foreground"
                    }`}
                    style={{ width: colWidth }}
                  >
                    {zoom !== "month" ? col.label : (parseInt(col.label) % 5 === 0 || parseInt(col.label) === 1 ? col.label : "")}
                  </div>
                ))}
              </div>

              {/* Rows with bars */}
              <div className="relative overflow-y-auto" style={{ maxHeight: "calc(100vh - 380px)" }}>
                {/* Grid lines */}
                <div className="absolute inset-0 flex pointer-events-none">
                  {dayColumns.map((col, i) => (
                    <div
                      key={i}
                      className={`h-full border-r ${
                        col.isWeekend ? "border-border/20 bg-muted/10" : "border-border/10"
                      }`}
                      style={{ width: colWidth }}
                    />
                  ))}
                </div>

                {/* Today line */}
                {todayOffset > 0 && todayOffset < timelineWidth && (
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-primary z-10"
                    style={{ left: todayOffset + colWidth / 2 }}
                  >
                    <div className="absolute -top-0 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[9px] px-1 rounded-b">
                      Today
                    </div>
                  </div>
                )}

                {/* Task bars */}
                {sortedItems.map((item) => {
                  const { left, width } = getBarStyle(item);
                  const barColor = STATUS_BG[item.status] || deptColor;
                  const isHovered = hoveredItem === item.id;

                  return (
                    <div
                      key={item.id}
                      className="relative h-10 flex items-center"
                      onMouseEnter={() => setHoveredItem(item.id)}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      {item.milestone ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className="absolute flex items-center justify-center cursor-pointer z-[5]"
                              style={{ left: left + width - 8 }}
                            >
                              <Diamond
                                className="w-5 h-5"
                                style={{ color: barColor, fill: barColor }}
                              />
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs">
                            <p className="text-xs">{item.title}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {formatDate(item.endDate)} &middot; {item.assignee}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={`absolute h-6 rounded-md cursor-pointer transition-all z-[5] ${
                                isHovered ? "ring-2 ring-offset-1 ring-primary/40 shadow-md" : ""
                              }`}
                              style={{
                                left,
                                width: Math.max(width, 8),
                                backgroundColor: barColor + "30",
                                border: `1px solid ${barColor}60`,
                              }}
                            >
                              {/* Progress fill */}
                              <div
                                className="h-full rounded-md transition-all"
                                style={{
                                  width: `${item.progress}%`,
                                  backgroundColor: barColor + "70",
                                }}
                              />
                              {/* Label on bar if wide enough */}
                              {width > 80 && (
                                <span
                                  className="absolute inset-0 flex items-center px-2 text-[10px] truncate"
                                  style={{ color: item.progress > 50 ? "#fff" : "inherit" }}
                                >
                                  {item.title}
                                </span>
                              )}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs">
                            <div className="space-y-1">
                              <p className="text-xs">{item.title}</p>
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                <span className="flex items-center gap-0.5">
                                  <Clock className="w-3 h-3" />
                                  {formatDate(item.startDate)} → {formatDate(item.endDate)}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                <span className="flex items-center gap-0.5">
                                  <User className="w-3 h-3" />
                                  {item.assignee}
                                </span>
                                <span>&middot;</span>
                                <span>{item.progress}% complete</span>
                              </div>
                              <p className="text-[10px] text-muted-foreground">{item.description}</p>
                              {item.tags.length > 0 && (
                                <div className="flex gap-1 flex-wrap">
                                  {item.tags.map((t) => (
                                    <span key={t} className="text-[9px] px-1 py-0 rounded bg-muted">
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      )}

                      {/* Dependency lines */}
                      {item.dependencies.map((depId) => {
                        const depItem = sortedItems.find((i) => i.id === depId);
                        if (!depItem) return null;
                        const depBar = getBarStyle(depItem);
                        const depEnd = depBar.left + depBar.width;
                        return (
                          <svg
                            key={depId}
                            className="absolute top-0 left-0 w-full h-full pointer-events-none z-[1]"
                            style={{ overflow: "visible" }}
                          >
                            <line
                              x1={depEnd}
                              y1={-5}
                              x2={left}
                              y2={20}
                              stroke={deptColor}
                              strokeWidth={1}
                              strokeDasharray="4,3"
                              opacity={0.4}
                            />
                          </svg>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 px-4 py-2 border-t border-border bg-muted/20 text-[10px] text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1">
            <div className="w-6 h-2 rounded-sm" style={{ backgroundColor: deptColor + "50" }} />
            In Progress
          </span>
          <span className="flex items-center gap-1">
            <div className="w-6 h-2 rounded-sm bg-green-500/50" />
            Complete
          </span>
          <span className="flex items-center gap-1">
            <div className="w-6 h-2 rounded-sm bg-red-500/50" />
            Blocked
          </span>
          <span className="flex items-center gap-1">
            <div className="w-6 h-2 rounded-sm bg-yellow-500/50" />
            Waiting
          </span>
          <span className="flex items-center gap-1">
            <Diamond className="w-3 h-3" style={{ color: deptColor }} />
            Milestone
          </span>
          <span className="flex items-center gap-1">
            <div className="w-0.5 h-3 bg-primary" />
            Today
          </span>
        </div>
      </div>
    </TooltipProvider>
  );
}
