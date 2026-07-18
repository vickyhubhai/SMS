"use client";

import { useState, useRef, useEffect } from "react";
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, isToday, isYesterday } from "date-fns";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AttendanceDatePickerProps {
  value: string;
  onChange: (date: string) => void;
  maxDate?: string;
  className?: string;
}

export function AttendanceDatePicker({ value, onChange, maxDate, className }: AttendanceDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(value ? new Date(value + "T00:00:00") : new Date());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const today = new Date();
  const max = maxDate ? new Date(maxDate + "T00:00:00") : today;

  const displayLabel = (() => {
    if (!value) return "Select date";
    const d = new Date(value + "T00:00:00");
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return format(d, "EEEE, dd MMMM yyyy");
  })();

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  const days = [];
  for (let i = 0; i < startOffset; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const isDateDisabled = (day: number) => {
    const d = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    return d > max;
  };

  const quickSelect = (label: string, date: string) => {
    onChange(date);
    setIsOpen(false);
  };

  const todayStr = format(today, "yyyy-MM-dd");

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border/40 bg-background/50 hover:border-violet-500/50 transition-colors text-sm font-medium w-full"
      >
        <Calendar className="h-4 w-4 text-violet-500 shrink-0" />
        <span className="truncate">{displayLabel}</span>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-[320px] rounded-2xl border border-border/20 bg-background shadow-2xl shadow-black/10 p-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1))}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold">
              {format(viewDate, "MMMM yyyy")}
            </span>
            <button
              type="button"
              onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1))}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex gap-1 mb-2">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
              <div key={d} className="flex-1 text-center text-[10px] font-bold text-muted-foreground uppercase">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, i) => {
              if (day === null) return <div key={`empty-${i}`} />;
              const dateStr = format(
                new Date(viewDate.getFullYear(), viewDate.getMonth(), day),
                "yyyy-MM-dd"
              );
              const isSelected = dateStr === value;
              const isTodayDate = dateStr === todayStr;
              const disabled = isDateDisabled(day);

              return (
                <button
                  key={day}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(dateStr);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "h-8 w-full rounded-lg text-xs font-medium transition-all",
                    isSelected && "bg-violet-600 text-white shadow-lg shadow-violet-500/25",
                    !isSelected && isTodayDate && "bg-violet-500/10 text-violet-500 font-bold ring-1 ring-violet-500/30",
                    !isSelected && !isTodayDate && "hover:bg-muted text-foreground",
                    disabled && "opacity-30 cursor-not-allowed"
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-border/10 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickSelect("Today", todayStr)}
              className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-violet-500/10 text-violet-500 hover:bg-violet-500/20 transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                const y = subDays(today, 1);
                quickSelect("Yesterday", format(y, "yyyy-MM-dd"));
              }}
              className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-muted/50 hover:bg-muted transition-colors"
            >
              Yesterday
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
