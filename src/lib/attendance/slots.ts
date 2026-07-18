export interface AttendanceSlot {
  id: string;
  start: string;
  end: string;
  display: string;
  order: number;
}

export const ATTENDANCE_SLOTS: AttendanceSlot[] = [
  { id: "slot_1", start: "09:35", end: "10:30", display: "09:35 AM - 10:30 AM", order: 1 },
  { id: "slot_2", start: "10:30", end: "11:30", display: "10:30 AM - 11:30 AM", order: 2 },
  { id: "slot_3", start: "12:15", end: "01:15", display: "12:15 PM - 01:15 PM", order: 3 },
  { id: "slot_4", start: "01:15", end: "02:15", display: "01:15 PM - 02:15 PM", order: 4 },
  { id: "slot_5", start: "02:30", end: "03:30", display: "02:30 PM - 03:30 PM", order: 5 },
  { id: "slot_6", start: "03:30", end: "04:25", display: "03:30 PM - 04:25 PM", order: 6 },
];

export function getSlotById(id: string): AttendanceSlot | undefined {
  return ATTENDANCE_SLOTS.find((s) => s.id === id);
}

export function getSlotByTime(time: string): AttendanceSlot | undefined {
  return ATTENDANCE_SLOTS.find((s) => s.start === time);
}

export function getCurrentSlot(): AttendanceSlot | undefined {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentMinutes = hours * 60 + minutes;

  for (const slot of ATTENDANCE_SLOTS) {
    const [startH, startM] = slot.start.split(":").map(Number);
    const [endH, endM] = slot.end.split(":").map(Number);
    const slotStart = startH * 60 + startM;
    const slotEnd = endH * 60 + endM;

    if (currentMinutes >= slotStart && currentMinutes <= slotEnd) {
      return slot;
    }
  }
  return undefined;
}

export function getSlotsSorted(): AttendanceSlot[] {
  return [...ATTENDANCE_SLOTS].sort((a, b) => a.order - b.order);
}
