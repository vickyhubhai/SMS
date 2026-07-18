"use client";

import { useState } from "react";
import { Search, Filter, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ATTENDANCE_SLOTS } from "@/lib/attendance/slots";
import { cn } from "@/lib/utils";

interface FilterOption {
  value: string;
  label: string;
}

interface AttendanceFilterBarProps {
  subjects: FilterOption[];
  sections: FilterOption[];
  batches: FilterOption[];
  filters: {
    search: string;
    datePreset: string;
    subjectId: string;
    section: string;
    batch: string;
    slotId: string;
    sort: string;
  };
  onFilterChange: (key: string, value: string) => void;
  onReset: () => void;
}

const DATE_PRESETS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this-week", label: "This Week" },
  { value: "last-week", label: "Last Week" },
  { value: "this-month", label: "This Month" },
  { value: "custom", label: "Custom Range" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
];

export function AttendanceFilterBar({
  subjects,
  sections,
  batches,
  filters,
  onFilterChange,
  onReset,
}: AttendanceFilterBarProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters =
    filters.search ||
    filters.datePreset !== "this-week" ||
    filters.subjectId !== "ALL" ||
    filters.section !== "ALL" ||
    filters.batch !== "ALL" ||
    filters.slotId !== "ALL";

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by subject, date..."
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            className="pl-9 h-10 text-sm"
          />
        </div>

        <Select value={filters.datePreset} onValueChange={(v) => v && onFilterChange("datePreset", v)}>
          <SelectTrigger className="w-[160px] h-10 text-sm">
            <SelectValue placeholder="Date Range" />
          </SelectTrigger>
          <SelectContent>
            {DATE_PRESETS.map((p) => (
              <SelectItem key={p.value} value={p.value} className="text-sm">
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.sort} onValueChange={(v) => v && onFilterChange("sort", v)}>
          <SelectTrigger className="w-[150px] h-10 text-sm">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value} className="text-sm">
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={cn(
            "h-10 gap-2",
            showAdvanced && "border-violet-500/50 bg-violet-500/5"
          )}
        >
          <Filter className="h-4 w-4" />
          Filters
        </Button>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset} className="h-10 gap-2 text-muted-foreground">
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        )}
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-xl border border-border/10 bg-muted/5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Subject
            </label>
            <Select value={filters.subjectId} onValueChange={(v) => v && onFilterChange("subjectId", v)}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-sm">All Subjects</SelectItem>
                {subjects.map((s) => (
                  <SelectItem key={s.value} value={s.value} className="text-sm">
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Section
            </label>
            <Select value={filters.section} onValueChange={(v) => v && onFilterChange("section", v)}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All Sections" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-sm">All Sections</SelectItem>
                {sections.map((s) => (
                  <SelectItem key={s.value} value={s.value} className="text-sm">
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Batch
            </label>
            <Select value={filters.batch} onValueChange={(v) => v && onFilterChange("batch", v)}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All Batches" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-sm">All Batches</SelectItem>
                {batches.map((b) => (
                  <SelectItem key={b.value} value={b.value} className="text-sm">
                    {b.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              Time Slot
            </label>
            <Select value={filters.slotId} onValueChange={(v) => v && onFilterChange("slotId", v)}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="All Slots" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-sm">All Slots</SelectItem>
                {ATTENDANCE_SLOTS.sort((a, b) => a.order - b.order).map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-sm">
                    {s.display}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
}
