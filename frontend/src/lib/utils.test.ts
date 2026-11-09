import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clamp,
  cn,
  difficultyLabel,
  formatDate,
  initialsOf,
  relativeDate,
  subjectIconName,
} from "./utils";

afterEach(() => {
  vi.useRealTimers();
});

describe("cn", () => {
  it("joins truthy class names and drops empty values", () => {
    expect(cn("card", false, null, undefined, "p-4")).toBe("card p-4");
  });
});

describe("formatDate", () => {
  it("formats a valid ISO timestamp", () => {
    expect(formatDate("2026-03-14T12:00:00Z")).toMatch(/2026/);
  });

  it("returns an empty string for invalid input", () => {
    expect(formatDate("not-a-date")).toBe("");
  });
});

describe("relativeDate", () => {
  const now = new Date("2026-01-10T12:00:00Z");

  it("describes very recent activity", () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    expect(relativeDate("2026-01-10T11:59:40Z")).toBe("just now");
  });

  it("describes minutes, hours, and days", () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    expect(relativeDate("2026-01-10T11:30:00Z")).toBe("30m ago");
    expect(relativeDate("2026-01-10T09:00:00Z")).toBe("3h ago");
    expect(relativeDate("2026-01-07T12:00:00Z")).toBe("3d ago");
  });

  it("falls back to an absolute date after a week", () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    expect(relativeDate("2025-12-01T12:00:00Z")).toMatch(/2025/);
  });
});

describe("difficultyLabel", () => {
  it("capitalizes the first letter", () => {
    expect(difficultyLabel("intermediate")).toBe("Intermediate");
  });
});

describe("subjectIconName", () => {
  it("maps subject slugs to icon names", () => {
    expect(subjectIconName("mathematics")).toBe("sigma");
    expect(subjectIconName("physics")).toBe("atom");
    expect(subjectIconName("computer-science")).toBe("cpu");
  });
});

describe("clamp", () => {
  it("bounds values to the supplied range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
  });
});

describe("initialsOf", () => {
  it("derives initials from one or more names", () => {
    expect(initialsOf("Ayesha Khan")).toBe("AK");
    expect(initialsOf("Plato")).toBe("PL");
    expect(initialsOf("  ")).toBe("CV");
  });
});
