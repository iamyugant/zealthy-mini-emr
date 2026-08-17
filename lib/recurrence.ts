import type {
  Appointment,
  Prescription,
  ScheduledOccurrence,
} from "./types";

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function addMonthsClamped(date: Date, months: number, anchorDay = date.getDate()) {
  const next = new Date(date);
  next.setDate(1);
  next.setMonth(next.getMonth() + months);
  const lastDay = new Date(
    next.getFullYear(),
    next.getMonth() + 1,
    0,
  ).getDate();
  next.setDate(Math.min(anchorDay, lastDay));
  return next;
}

function inRange(date: Date, from: Date, to: Date, seriesEnd?: Date | null) {
  return date >= from && date <= to && (!seriesEnd || date <= seriesEnd);
}

export function appointmentOccurrences(
  appointment: Appointment,
  from: Date,
  to: Date,
): ScheduledOccurrence<Appointment>[] {
  const output: ScheduledOccurrence<Appointment>[] = [];
  const end = appointment.endsAt ? new Date(appointment.endsAt) : null;
  let cursor = new Date(appointment.startsAt);
  const anchorDay = cursor.getDate();

  if (appointment.repeatSchedule === "none") {
    return inRange(cursor, from, to, end)
      ? [{ item: appointment, occursAt: cursor }]
      : [];
  }

  let guard = 0;
  while (cursor < from && guard < 1000) {
    cursor =
      appointment.repeatSchedule === "weekly"
        ? addDays(cursor, 7)
        : appointment.repeatSchedule === "biweekly"
          ? addDays(cursor, 14)
          : addMonthsClamped(cursor, 1, anchorDay);
    guard += 1;
  }

  while (cursor <= to && (!end || cursor <= end) && guard < 1100) {
    output.push({ item: appointment, occursAt: new Date(cursor) });
    cursor =
      appointment.repeatSchedule === "weekly"
        ? addDays(cursor, 7)
        : appointment.repeatSchedule === "biweekly"
          ? addDays(cursor, 14)
          : addMonthsClamped(cursor, 1, anchorDay);
    guard += 1;
  }

  return output;
}

export function prescriptionOccurrences(
  prescription: Prescription,
  from: Date,
  to: Date,
): ScheduledOccurrence<Prescription>[] {
  const output: ScheduledOccurrence<Prescription>[] = [];
  const end = prescription.endsAt ? new Date(`${prescription.endsAt}T23:59:59`) : null;
  let cursor = new Date(`${prescription.refillOn}T12:00:00`);
  const anchorDay = cursor.getDate();

  if (prescription.refillSchedule === "none") {
    return inRange(cursor, from, to, end)
      ? [{ item: prescription, occursAt: cursor }]
      : [];
  }

  let guard = 0;
  while (cursor < from && guard < 1000) {
    cursor = addMonthsClamped(cursor, prescription.refillSchedule === "quarterly" ? 3 : 1, anchorDay);
    guard += 1;
  }

  while (cursor <= to && (!end || cursor <= end) && guard < 1100) {
    output.push({ item: prescription, occursAt: new Date(cursor) });
    cursor = addMonthsClamped(cursor, prescription.refillSchedule === "quarterly" ? 3 : 1, anchorDay);
    guard += 1;
  }

  return output;
}

export function addMonths(date: Date, months: number) {
  return addMonthsClamped(date, months);
}

export function endOfDayAfter(date: Date, days: number) {
  const result = addDays(date, days);
  result.setHours(23, 59, 59, 999);
  return result;
}
