import { format, isToday, isYesterday } from "date-fns";
import { ATTENDANCE_SLOTS, getSlotById, type AttendanceSlot } from "./slots";

export function getDayName(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return format(date, "EEEE");
}

export function formatAttendanceDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEEE, dd MMMM yyyy");
}

export function formatAttendanceDateShort(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return format(date, "dd MMM yyyy");
}

export function getTodayString(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function getStatusColor(status: string): { text: string; bg: string; border: string } {
  switch (status) {
    case "present":
      return { text: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
    case "absent":
      return { text: "text-rose-500", bg: "bg-rose-500/10", border: "border-rose-500/20" };
    case "late":
      return { text: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20" };
    default:
      return { text: "text-muted-foreground", bg: "bg-muted/10", border: "border-border/20" };
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case "present": return "Present";
    case "absent": return "Absent";
    case "late": return "Late";
    default: return status;
  }
}

export function calculateAttendanceStats(records: { status: string }[]) {
  const total = records.length;
  const present = records.filter((r) => r.status === "present").length;
  const absent = records.filter((r) => r.status === "absent").length;
  const late = records.filter((r) => r.status === "late").length;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  return { total, present, absent, late, percentage };
}

export function getSlotDisplay(slotId: string): string {
  const slot = getSlotById(slotId);
  return slot?.display || slotId;
}

export function getDateRangePreset(preset: string): { start: string; end: string } {
  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");

  switch (preset) {
    case "today":
      return { start: todayStr, end: todayStr };
    case "yesterday": {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      const yStr = format(y, "yyyy-MM-dd");
      return { start: yStr, end: yStr };
    }
    case "this-week": {
      const start = new Date(today);
      start.setDate(today.getDate() - today.getDay() + 1);
      return { start: format(start, "yyyy-MM-dd"), end: todayStr };
    }
    case "last-week": {
      const end = new Date(today);
      end.setDate(today.getDate() - today.getDay());
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      return { start: format(start, "yyyy-MM-dd"), end: format(end, "yyyy-MM-dd") };
    }
    case "this-month": {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      return { start: format(start, "yyyy-MM-dd"), end: todayStr };
    }
    default:
      return { start: todayStr, end: todayStr };
  }
}
