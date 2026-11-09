import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressRing } from "./ProgressRing";

describe("ProgressRing", () => {
  it("renders an accessible label and two progress circles", () => {
    const { container } = render(<ProgressRing value={72} />);

    expect(screen.getByRole("img", { name: "72% complete" })).toBeInTheDocument();
    expect(screen.getByText("72%")).toBeInTheDocument();
    expect(container.querySelectorAll("circle")).toHaveLength(2);
  });

  it("uses a custom label for both text and accessible name", () => {
    render(<ProgressRing value={100} label="Quiz complete" />);

    const ring = screen.getByRole("img", { name: "Quiz complete" });
    expect(ring).toHaveTextContent("Quiz complete");
  });

  it("clamps values below zero", () => {
    render(<ProgressRing value={-20} />);

    expect(screen.getByRole("img", { name: "0% complete" })).toBeInTheDocument();
  });

  it("clamps values above one hundred", () => {
    render(<ProgressRing value={240} />);

    expect(screen.getByRole("img", { name: "100% complete" })).toBeInTheDocument();
  });
});
