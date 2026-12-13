// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const date = "2026-10-24";
const passwords = ["a", "b", "c", "d", "e"];
const results = Array(5).fill({ guess: 1, count: 1, score: 100, tier: "Uncrackable", note: "" });
const daily = { index: 4, done: true, results };
const SCORES = { counts: { "500": 8, "100": 4 }, averages: [90, 80, 12, 70, 60] };

// jsdom has no Web Animations API, so this records each animated element with its keyframes and options.
type Played = { el: Element; frames: Record<string, unknown>; duration: number; delay?: number };
let anims: Played[];
let reduced: boolean;
const on = (selector: string) => anims.filter((a) => a.el.matches(selector));

beforeEach(() => {
  // A fresh module is a fresh page load.
  vi.resetModules();
  anims = [];
  reduced = false;
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: reduced && q === "(prefers-reduced-motion: reduce)" }));
  Element.prototype.animate = vi.fn(function (this: Element, frames, o) {
    anims.push({ el: this, frames: frames as Record<string, unknown>, ...(o as { duration: number; delay?: number }) });
    return {} as Animation;
  });
  HTMLDialogElement.prototype.showModal = vi.fn();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  delete (Element.prototype as { animate?: unknown }).animate;
});

async function end(read: Promise<unknown>) {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: () => read })));
  const { End } = await import("./round");
  return render(<End date={date} sent number={1} passwords={passwords} results={results} />);
}

test("the breakdown rows enter with the end screen; the chart holds its space and grows once the counts arrive (T85)", async () => {
  let arrive: (scores: unknown) => void = () => {};
  const { container } = await end(new Promise((r) => (arrive = r)));
  expect(on("li").map((a) => a.delay)).toEqual([0, 40, 80, 120, 160]);
  expect(Math.max(...on("li").map((a) => a.delay! + a.duration))).toBeLessThan(400);
  expect(anims).toHaveLength(5);
  // Loading: an invisible chart and the two empty lines are already in the page.
  expect(container.querySelector("[data-crowd]")!.classList.contains("invisible")).toBe(true);
  expect(container.querySelector("[data-rank]")!.className).toContain("min-h-lh");
  expect(container.querySelector("[data-hardest]")!.className).toContain("min-h-[2lh]");

  arrive(structuredClone(SCORES));
  await screen.findByText(/^Better than/);
  expect(container.querySelector("[data-crowd]")!.classList.contains("invisible")).toBe(false);
  const bars = on("[data-bins] > *");
  expect(bars.map((a) => a.delay)).toEqual(Array.from({ length: 20 }, (_, i) => i * 30));
  expect(bars[0]).toMatchObject({ frames: { transform: ["scaleY(0)", "none"] }, duration: 400 });
  expect(on("[data-tier]")).toHaveLength(5);
  expect(on("[data-tier]")[0].frames).toEqual({ transform: ["scaleX(0)", "none"] });
  for (const line of ["[data-rank]", "[data-hardest]"]) expect(on(line)).toMatchObject([{ frames: { opacity: [0, 1] }, duration: 200 }]);
});

test("entrances never replay: not when the counts are read again, and not when the end screen comes back (T85)", async () => {
  const { unmount } = await end(Promise.resolve(SCORES));
  await screen.findByText(/^Better than/);
  const count = anims.length;
  document.dispatchEvent(new Event("visibilitychange"));
  await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  unmount();
  await end(Promise.resolve(SCORES));
  await screen.findByText(/^Better than/);
  expect(anims).toHaveLength(count);
});

test("the stats dialog's bars and rows enter on the first opening only (T85)", async () => {
  for (const d of ["2026-10-24", "2026-10-25", "2026-10-26", "2026-10-27"]) localStorage.setItem(`pwnedle:${d}`, JSON.stringify(daily));
  const { Stats } = await import("./stats");
  render(<Stats />);
  expect(anims).toHaveLength(0);
  fireEvent.click(screen.getByRole("button", { name: "stats" }));
  expect(on("[data-tier]")).toHaveLength(5);
  // Three best days, one worst day, the best guess and the worst miss.
  expect(on("[data-row]").map((a) => a.delay)).toEqual([0, 40, 80, 120, 160, 200]);
  const count = anims.length;
  fireEvent.click(screen.getByRole("button", { name: "stats" }));
  expect(anims).toHaveLength(count);
});

test("the share message fades in and out, and stays up with reduced motion, which plays nothing (T85)", async () => {
  vi.stubGlobal("navigator", { clipboard: { writeText: async () => {} } });
  await end(Promise.resolve(SCORES));
  fireEvent.click(screen.getByRole("button", { name: "Share result" }));
  expect((await screen.findByText("Copied to your clipboard.")).getAttribute("role")).toBe("status");
  expect(on("[role=status]")[0].frames.opacity).toEqual([0, 1, 1, 0]);

  cleanup();
  vi.resetModules();
  anims = [];
  reduced = true;
  await end(Promise.resolve(SCORES));
  await screen.findByText(/^Better than/);
  fireEvent.click(screen.getByRole("button", { name: "Share result" }));
  await screen.findByText("Copied to your clipboard.");
  expect(anims).toHaveLength(0);
});
