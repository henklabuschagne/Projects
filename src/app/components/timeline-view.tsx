import { useMemo } from "react";
import {
  Circle,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  Calendar,
  Flag,
  Diamond,
} from "lucide-react";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { Progress } from "./ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import type { WorkItem } from "../data/mock-work-items";

interface TimelineViewProps {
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

const STATUS_ICON_MAP: Record<string, "done" | "blocked" | "active"> = {
  Complete: "done",
  Done: "done",
  Won: "done",
  Released: "done",
  Resolved: "done",
  Approved: "done",
  Live: "done",
  Blocked: "blocked",
  Critical: "blocked",
};

function getStatusType(status: string): "done" | "blocked" | "active" {
  return STATUS_ICON_MAP[status] || "active";
}

function formatDateFull(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatMonthYear(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function TimelineView({ items, deptColor, terminology }: TimelineViewProps) {
  const taskLabel = terminology?.task || "Task";

  // Group items by month, sorted chronologically by start date
  const groupedByMonth = useMemo(() => {
    const sorted = [...items].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    const groups: { month: string; items: WorkItem[] }[] = [];
    let currentMonth = "";

    for (const item of sorted) {
      const month = formatMonthYear(item.startDate);
      if (month !== currentMonth) {
        groups.push({ month, items: [item] });
        currentMonth = month;
      } else {
        groups[groups.length - 1].items.push(item);
      }
    }

    return groups;
  }, [items]);

  // Today marker
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (items.length === 0) {
    return (
      <div className="border border-border rounded-lg bg-card p-12 text-center text-muted-foreground">
        <Clock className="w-8 h-8 mx-auto mb-3 opacity-40" />
        <p className="text-sm">No {taskLabel.toLowerCase()}s to display on the timeline</p>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="border border-border rounded-lg bg-card overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>
              {items.length} {taskLabel.toLowerCase()}
              {items.length !== 1 ? "s" : ""}
            </span>
            <span className="text-border">|</span>
            <span>{items.filter((i) => i.progress === 100).length} complete</span>
            <span className="text-border">|</span>
            <span>{items.filter((i) => i.milestone).length} milestones</span>
          </div>
        </div>

        {/* Timeline content */}
        <div className="p-4 md:p-6 max-h-[calc(100vh-360px)] overflow-y-auto">
          {groupedByMonth.map((group, gi) => (
            <div key={group.month} className={gi > 0 ? "mt-6" : ""}>
              {/* Month header */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="px-3 py-1 rounded-full text-xs text-white"
                  style={{ backgroundColor: deptColor }}
                >
                  {group.month}
                </div>
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">
                  {group.items.length} {taskLabel.toLowerCase()}
                  {group.items.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Items in this month */}
              <div className="relative ml-4 md:ml-6">
                {/* Vertical line */}
                <div
                  className="absolute left-3 top-0 bottom-0 w-0.5"
                  style={{ backgroundColor: deptColor + "25" }}
                />

                {group.items.map((item, ii) => {
                  const statusType = getStatusType(item.status);
                  const itemStart = new Date(item.startDate);
                  const itemEnd = new Date(item.endDate);
                  const isPast = itemEnd < today;
                  const isCurrent =
                    itemStart <= today && itemEnd >= today;
                  const durationDays = Math.ceil(
                    (itemEnd.getTime() - itemStart.getTime()) / 86400000
                  );

                  return (
                    <div
                      key={item.id}
                      className={`relative flex gap-4 ${
                        ii < group.items.length - 1 ? "pb-4" : ""
                      }`}
                    >
                      {/* Node */}
                      <div className="relative z-10 shrink-0 mt-3">
                        {item.milestone ? (
                          <Tooltip>
                            <TooltipTrigger>
                              <Diamond
                                className="w-6 h-6"
                                style={{ color: deptColor, fill: deptColor }}
                              />
                            </TooltipTrigger>
                            <TooltipContent>Milestone</TooltipContent>
                          </Tooltip>
                        ) : statusType === "done" ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        ) : statusType === "blocked" ? (
                          <AlertCircle className="w-6 h-6 text-red-500" />
                        ) : isCurrent ? (
                          <div
                            className="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                            style={{
                              borderColor: deptColor,
                              backgroundColor: deptColor + "20",
                            }}
                          >
                            <div
                              className="w-2 h-2 rounded-full animate-pulse"
                              style={{ backgroundColor: deptColor }}
                            />
                          </div>
                        ) : (
                          <Circle
                            className="w-6 h-6"
                            style={{
                              color: isPast
                                ? "#9CA3AF"
                                : deptColor + "80",
                            }}
                          />
                        )}
                      </div>

                      {/* Card */}
                      <Card
                        className={`flex-1 transition-shadow hover:shadow-sm cursor-pointer ${
                          isCurrent
                            ? "ring-1"
                            : ""
                        }`}
                        style={
                          isCurrent
                            ? {
                                ringColor: deptColor + "40",
                                borderColor: deptColor + "30",
                              }
                            : {}
                        }
                      >
                        <CardContent className="p-3 md:p-4">
                          <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                            {/* Main info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  className={`text-sm ${
                                    statusType === "done"
                                      ? "line-through text-muted-foreground"
                                      : ""
                                  }`}
                                >
                                  {item.title}
                                </span>
                                {item.milestone && (
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] px-1.5 py-0 shrink-0"
                                    style={{
                                      borderColor: deptColor,
                                      color: deptColor,
                                    }}
                                  >
                                    Milestone
                                  </Badge>
                                )}
                                {isCurrent && (
                                  <Badge
                                    className="text-[10px] px-1.5 py-0 shrink-0 text-white"
                                    style={{ backgroundColor: deptColor }}
                                  >
                                    Active
                                  </Badge>
                                )}
                              </div>

                              <p className="text-xs text-muted-foreground line-clamp-1 mb-2">
                                {item.description}
                              </p>

                              <div className="flex items-center gap-3 flex-wrap text-[11px] text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {formatDateFull(item.startDate)} &rarr;{" "}
                                  {formatDateFull(item.endDate)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {durationDays}d
                                </span>
                                <span className="flex items-center gap-1">
                                  <User className="w-3 h-3" />
                                  {item.assignee}
                                </span>
                                {item.estimatedHours && (
                                  <span>{item.estimatedHours}h est.</span>
                                )}
                              </div>

                              {/* Tags */}
                              {item.tags.length > 0 && (
                                <div className="flex gap-1 mt-2 flex-wrap">
                                  {item.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Right side: status & progress */}
                            <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                              <Badge variant="outline" className="text-[10px]">
                                {item.status}
                              </Badge>
                              <div className="flex items-center gap-1.5">
                                <Tooltip>
                                  <TooltipTrigger>
                                    <div
                                      className="w-2.5 h-2.5 rounded-full shrink-0"
                                      style={{
                                        backgroundColor:
                                          PRIORITY_COLORS[item.priority],
                                      }}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    {item.priority} priority
                                  </TooltipContent>
                                </Tooltip>
                                <span className="text-[10px] text-muted-foreground">
                                  {item.priority}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                                <Progress
                                  value={item.progress}
                                  className="h-1.5 w-16"
                                />
                                <span className="text-[10px] text-muted-foreground">
                                  {item.progress}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 px-4 py-2 border-t border-border bg-muted/20 text-[10px] text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded-full border-2"
              style={{ borderColor: deptColor, backgroundColor: deptColor + "20" }}
            />
            Active
          </span>
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-green-500" />
            Complete
          </span>
          <span className="flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-red-500" />
            Blocked
          </span>
          <span className="flex items-center gap-1">
            <Diamond className="w-3 h-3" style={{ color: deptColor, fill: deptColor }} />
            Milestone
          </span>
          <span className="flex items-center gap-1">
            <Circle className="w-3 h-3 text-muted-foreground/50" />
            Upcoming
          </span>
        </div>
      </div>
    </TooltipProvider>
  );
}
