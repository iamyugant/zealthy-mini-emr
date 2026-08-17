import { describe, expect, it } from "vitest";
import { appointmentOccurrences, prescriptionOccurrences } from "../lib/recurrence";
import type { Appointment, Prescription } from "../lib/types";

const appointment: Appointment = {
  id: 1,
  patientId: 1,
  provider: "Dr Kim West",
  startsAt: "2026-04-16T16:30:00.000Z",
  repeatSchedule: "weekly",
  endsAt: null,
  notes: "",
};

const prescription: Prescription = {
  id: 1,
  patientId: 1,
  medication: "Lexapro",
  dosage: "5mg",
  quantity: 2,
  refillOn: "2026-01-31",
  refillSchedule: "monthly",
  endsAt: null,
  instructions: "",
};

describe("recurring schedules", () => {
  it("expands a weekly appointment within the requested window", () => {
    const result = appointmentOccurrences(
      appointment,
      new Date("2026-05-01T00:00:00.000Z"),
      new Date("2026-05-15T23:59:59.000Z"),
    );
    expect(result.map((item) => item.occursAt.toISOString())).toEqual([
      "2026-05-07T16:30:00.000Z",
      "2026-05-14T16:30:00.000Z",
    ]);
  });

  it("does not produce occurrences after a series end date", () => {
    const result = appointmentOccurrences(
      { ...appointment, endsAt: "2026-05-08T00:00:00.000Z" },
      new Date("2026-05-01T00:00:00.000Z"),
      new Date("2026-06-01T00:00:00.000Z"),
    );
    expect(result).toHaveLength(1);
    expect(result[0].occursAt.toISOString()).toBe("2026-05-07T16:30:00.000Z");
  });

  it("keeps an end-of-month refill anchored to the original day", () => {
    const result = prescriptionOccurrences(
      prescription,
      new Date("2026-02-01T00:00:00.000Z"),
      new Date("2026-04-30T23:59:59.000Z"),
    );
    expect(result.map((item) => item.occursAt.getDate())).toEqual([28, 31, 30]);
  });
});
