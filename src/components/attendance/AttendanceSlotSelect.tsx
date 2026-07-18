"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ATTENDANCE_SLOTS, type AttendanceSlot } from "@/lib/attendance/slots";
import { cn } from "@/lib/utils";

interface AttendanceSlotSelectProps {
  value: string;
  onChange: (slotId: string) => void;
  disabled?: boolean;
  className?: string;
  showCurrentIndicator?: boolean;
}

export function AttendanceSlotSelect({
  value,
  onChange,
  disabled,
  className,
  showCurrentIndicator,
}: AttendanceSlotSelectProps) {
  const currentSlotId = (() => {
    if (!showCurrentIndicator) return null;
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentMinutes = hours * 60 + minutes;

    for (const slot of ATTENDANCE_SLOTS) {
      const [startH, startM] = slot.start.split(":").map(Number);
      const [endH, endM] = slot.end.split(":").map(Number);
      if (currentMinutes >= startH * 60 + startM && currentMinutes <= endH * 60 + endM) {
        return slot.id;
      }
    }
    return null;
  })();

  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)} disabled={disabled}>
      <SelectTrigger className={cn("h-10 text-sm", className)}>
        <SelectValue placeholder="Select Time Slot" />
      </SelectTrigger>
      <SelectContent>
        {ATTENDANCE_SLOTS.sort((a, b) => a.order - b.order).map((slot) => (
          <SelectItem key={slot.id} value={slot.id} className="text-sm">
            <span className="flex items-center gap-2">
              <span>{slot.display}</span>
              {showCurrentIndicator && currentSlotId === slot.id && (
                <span className="text-[9px] font-bold text-violet-500 bg-violet-500/10 px-1.5 py-0.5 rounded-full">
                  NOW
                </span>
              )}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
